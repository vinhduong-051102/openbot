import assert from "node:assert/strict";
import { mkdirSync, writeFileSync } from "node:fs";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { createServer, type IncomingMessage, type Server } from "node:http";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import type { AgentSummary } from "@openbot/contracts/ipc";
import { type DynamicRecord, isDynamicRecord } from "@openbot/contracts/runtime-values";
import { sourceText } from "@openbot/i18n/source";
import { Effect } from "effect";
import type { ToolApprovalDecision } from "../src/backend/agent/attention-registry";
import { handleCustomProviderTool } from "../src/backend/agent/custom-provider-tools";
import { openBotToolFailure } from "../src/backend/agent/routine-tools";
import { runCauseEffect } from "../src/backend/effect-boundary";
import { createCustomProviderChanges } from "../src/main/custom-provider-changes";
import { type CustomProviderCipher, CustomProviderStore } from "../src/main/custom-provider-store";
import { createCustomProviderToolHooks } from "../src/main/custom-provider-tool-hooks";
import { probeModels } from "../src/main/model-server-probe";
import { createProviderDetection } from "../src/main/provider-detection";
import { ProviderDetectionSettingsStore } from "../src/main/provider-detection-settings-store";

/**
 * Runs the five custom provider chat tools (list, create, update, delete, test) against the real provider store, the
 * real change service, the real model probe and a fake OpenAI-style server. The router's Vault lookup and the
 * owner/admin and external-chat gates sit above handleCustomProviderTool, so they are not part of this check.
 */
const OUT = resolve(import.meta.dirname, "../.openbot-build/custom-provider-agent-tools-e2e");
const KEY = "sk-e2e-provider-key-7f3a91";
const OTHER_KEY = "sk-e2e-other-server-key-52c8d0";
const VAULT = new Map([
  ["LLAMA_API_KEY", KEY],
  ["OTHER_API_KEY", OTHER_KEY],
]);

interface Seen {
  method: string;
  path: string;
  authorization: string | null;
}

interface FakeServer {
  origin: string;
  seen: Seen[];
  close: () => Promise<void>;
}

/** An OpenAI-style server: /v1/models answers with the models when the bearer key is right; everything else is 404. */
async function fakeServer(models: string[], expectedKey: string): Promise<FakeServer> {
  const seen: Seen[] = [];
  const server: Server = createServer((request: IncomingMessage, response) => {
    const path = (request.url ?? "").split("?")[0] ?? "";
    seen.push({ method: request.method ?? "", path, authorization: request.headers.authorization ?? null });
    if (request.method === "GET" && path === "/v1/models") {
      if (request.headers.authorization !== `Bearer ${expectedKey}`) {
        response.writeHead(401, { "content-type": "application/json" }).end('{"error":"bad key"}');
        return;
      }
      response.writeHead(200, { "content-type": "application/json" });
      response.end(JSON.stringify({ object: "list", data: models.map((id) => ({ id, object: "model" })) }));
      return;
    }
    response.writeHead(404, { "content-type": "text/plain" }).end("not found");
  });
  await new Promise<void>((done) => server.listen(0, "127.0.0.1", done));
  const address = server.address();
  assert.ok(address && typeof address === "object", "The fake server listens on a port.");
  return {
    origin: `http://127.0.0.1:${address.port}`,
    seen,
    close: () => new Promise((done) => server.close(() => done())),
  };
}

interface Step {
  name: string;
  passed: boolean;
  detail?: unknown;
  error?: string;
}

const report: { passed: boolean; level: string; steps: Step[] } = {
  passed: false,
  level:
    "handleCustomProviderTool + real store, changes, model probe and hooks, with a fake OpenAI-style server. Router gates (owner/admin, external chat, Vault read) are not covered.",
  steps: [],
};

async function step<T>(name: string, run: () => Promise<T>): Promise<T> {
  process.stdout.write(`- ${name}\n`);
  try {
    const value = await run();
    report.steps.push({ name, passed: true, detail: value });
    return value;
  } catch (error) {
    report.steps.push({ name, passed: false, error: error instanceof Error ? error.message : String(error) });
    throw error;
  }
}

const cipher: CustomProviderCipher = {
  canPersist: () => true,
  encrypt: (value) => Buffer.from(Buffer.from(value, "utf8").map((byte) => byte ^ 0x5a)),
  decrypt: (value) => Buffer.from(value.map((byte) => byte ^ 0x5a)).toString("utf8"),
};

const root = await mkdtemp(join(tmpdir(), "openbot-custom-provider-tools-e2e-"));
const servers: FakeServer[] = [];
const detections: Effect.Success<ReturnType<typeof createProviderDetection>>[] = [];

try {
  const primary = await fakeServer(["qwen4-35b-a3b", "llama-3.1-8b"], KEY);
  const other = await fakeServer(["other-model"], OTHER_KEY);
  servers.push(primary, other);

  const settings = new ProviderDetectionSettingsStore(join(root, "openbot-provider-detection-v1.json"));
  await runCauseEffect(settings.load());
  const storePath = join(root, "custom-providers.json");
  const store = new CustomProviderStore({ path: storePath, cipher });
  await runCauseEffect(store.load());
  const detection = await Effect.runPromise(
    createProviderDetection({
      settings,
      customProviders: store,
      customAgents: { configs: () => [] },
      probe: probeModels,
    }),
  );
  detections.push(detection);

  const harnessEvents: string[] = [];
  const changes = createCustomProviderChanges({
    service: {
      saveCustomProvider: (_id, _harness, persist) => persist(),
      updateCustomProvider: (_id, harness, _removed, persist) => {
        harnessEvents.push(`update:${harness}`);
        return persist();
      },
      removeCustomProvider: (_id, persist) => persist(),
      reloadCustomProviderConfig: () => Effect.succeed("not-running"),
      startHarnessForMovedAgents: () => Effect.void,
    },
    customProviders: store,
    providerRuntimes: { startCustomProviderHarness: () => Effect.void },
  });
  let notified = 0;
  const hooks = createCustomProviderToolHooks({
    changes,
    store,
    detection,
    changed: () => {
      notified += 1;
    },
  });

  const cards: string[] = [];
  let answer: ToolApprovalDecision = "accept";
  let agents: Pick<AgentSummary, "id" | "name" | "provider" | "model" | "backupModels">[] = [];
  const secrets = [KEY, OTHER_KEY];

  const call = async (
    tool: string,
    args: unknown,
  ): Promise<{ success: boolean; value: DynamicRecord; raw: string }> => {
    const response = await Effect.runPromise(
      handleCustomProviderTool(
        { threadId: "t", turnId: "turn", callId: "c", namespace: "openbot", tool, arguments: args },
        {
          providers: hooks,
          listAgents: () => agents,
          apiKey: (name) => Effect.succeed(VAULT.get(name) ?? null),
          approve: (reason) =>
            Effect.sync(() => {
              cards.push(reason);
              return answer;
            }),
        },
      ).pipe(Effect.catch((failure) => Effect.succeed(openBotToolFailure(String(failure.cause))))),
    );
    const item = response.contentItems[0];
    assert.ok(item && item.type === "inputText", "The answer is text.");
    for (const secret of secrets) assert.ok(!item.text.includes(secret), `${tool} never returns a key value.`);
    const parsed = JSON.parse(item.text);
    return { success: response.success, value: isDynamicRecord(parsed) ? parsed : { text: item.text }, raw: item.text };
  };
  const chatPosts = () => servers.flatMap((server) => server.seen).filter((seen) => seen.method !== "GET");

  let providerId = "";

  await step("list on an empty store returns no providers and no card", async () => {
    const { success, value } = await call("list_custom_providers", {});
    assert.equal(success, true);
    assert.deepEqual(value.providers, []);
    assert.equal(cards.length, 0);
    return value;
  });

  await step("test without a key shows no card and sends no Authorization header", async () => {
    const before = cards.length;
    const seenBefore = primary.seen.length;
    const { success, value } = await call("test_custom_provider", { baseUrl: `${primary.origin}/v1` });
    assert.equal(cards.length, before, "No card is shown.");
    assert.equal(value.status === "ok" || value.status === "failed", true);
    const sent = primary.seen.slice(seenBefore);
    assert.ok(sent.length > 0, "The server was asked.");
    for (const request of sent) assert.equal(request.authorization, null, "No Authorization header is sent.");
    assert.equal(chatPosts().length, 0);
    return { success, value };
  });

  await step("test with a key, declined: one card, declined, nothing sent", async () => {
    answer = "decline";
    const cardsBefore = cards.length;
    const seenBefore = primary.seen.length;
    const { value } = await call("test_custom_provider", {
      baseUrl: `${primary.origin}/v1`,
      apiKeyName: "LLAMA_API_KEY",
    });
    assert.equal(value.status, "declined");
    assert.match(String(value.next), /Do not do it another way/);
    assert.equal(cards.length, cardsBefore + 1, "Exactly one card.");
    assert.equal(primary.seen.length, seenBefore, "No request reaches the server.");
    answer = "accept";
    return value;
  });

  await step("test with a key, nobody answers: cancelled, nothing sent", async () => {
    answer = "cancel";
    const cardsBefore = cards.length;
    const seenBefore = primary.seen.length;
    const { value } = await call("test_custom_provider", {
      baseUrl: `${primary.origin}/v1`,
      apiKeyName: "LLAMA_API_KEY",
    });
    assert.equal(value.status, "cancelled");
    assert.equal(cards.length, cardsBefore + 1, "Exactly one card.");
    assert.equal(primary.seen.length, seenBefore, "No request reaches the server.");
    answer = "accept";
    return value;
  });

  await step("test with baseUrl + key name: one card with target and key NAME, then reads /v1/models", async () => {
    answer = "accept";
    const cardsBefore = cards.length;
    const { success, value } = await call("test_custom_provider", {
      baseUrl: `${primary.origin}/v1`,
      apiKeyName: "LLAMA_API_KEY",
    });
    assert.equal(success, true);
    assert.equal(value.status, "ok");
    assert.deepEqual(value.models, ["qwen4-35b-a3b", "llama-3.1-8b"]);
    assert.equal(cards.length, cardsBefore + 1, "Exactly one card.");
    const card = cards.at(-1) ?? "";
    assert.equal(
      card,
      sourceText("status.agent.testCustomProvider", { apiKey: "LLAMA_API_KEY", baseUrl: `${primary.origin}/v1` }),
    );
    for (const secret of secrets) assert.ok(!card.includes(secret), "The card never carries a key value.");
    const last = primary.seen.at(-1);
    assert.deepEqual([last?.method, last?.path, last?.authorization], ["GET", "/v1/models", `Bearer ${KEY}`]);
    assert.equal(chatPosts().length, 0);
    return value;
  });

  await step("test with a wrong key reports a failure, still without a key value", async () => {
    const { value } = await call("test_custom_provider", {
      baseUrl: `${primary.origin}/v1`,
      apiKeyName: "OTHER_API_KEY",
    });
    assert.equal(value.status, "failed");
    return value;
  });

  await step("test 404 without /v1 suggests /v1 and does not change the address", async () => {
    const { value } = await call("test_custom_provider", { baseUrl: primary.origin, apiKeyName: "LLAMA_API_KEY" });
    assert.equal(value.status, "failed");
    assert.equal(value.baseUrl, primary.origin, "The address is not rewritten.");
    assert.match(String(value.hint), /\/v1/);
    assert.match(String(value.hint), new RegExp(`${primary.origin.replace(/\./g, "\\.")}/v1`));
    assert.match(String(value.hint), /did not change the address/);
    return value;
  });

  await step("test 404 on an address that already ends in /v1 says wrong address or server down", async () => {
    const { value } = await call("test_custom_provider", {
      baseUrl: `${primary.origin}/api/v1`,
      apiKeyName: "LLAMA_API_KEY",
    });
    assert.equal(value.status, "failed");
    assert.match(String(value.hint), /wrong|down/);
    assert.ok(!/suggest .*\/v1\/v1/.test(String(value.hint)), "It does not suggest /v1/v1.");
    return value;
  });

  await step("test with neither providerId nor baseUrl is a correctable argument error", async () => {
    const { success } = await call("test_custom_provider", {});
    assert.equal(success, false);
  });

  await step("create with a key name missing from the Vault fails BEFORE a card", async () => {
    const before = cards.length;
    const { success, value } = await call("create_custom_provider", {
      name: "Colab Qwen",
      baseUrl: `${primary.origin}/v1`,
      apiKeyName: "NO_SUCH_KEY",
      models: [{ id: "qwen4-35b-a3b" }],
    });
    assert.equal(success, false);
    assert.match(
      value.text !== undefined ? String(value.text) : JSON.stringify(value),
      /list_api_keys|request_api_key/,
    );
    assert.equal(cards.length, before, "No card is shown.");
    assert.equal(store.list().length, 0);
    assert.equal(notified, 0);
    return value;
  });

  await step("create with invalid input fails BEFORE a card (bad address, no models)", async () => {
    const before = cards.length;
    const badUrl = await call("create_custom_provider", {
      name: "Bad",
      baseUrl: "not a url",
      apiKeyName: "LLAMA_API_KEY",
      models: [{ id: "m" }],
    });
    assert.equal(badUrl.success, false);
    const noModels = await call("create_custom_provider", {
      name: "Bad",
      baseUrl: `${primary.origin}/v1`,
      apiKeyName: "LLAMA_API_KEY",
      models: [],
    });
    assert.equal(noModels.success, false);
    assert.equal(cards.length, before, "No card is shown.");
    assert.equal(store.list().length, 0);
    return { badUrl: badUrl.value, noModels: noModels.value };
  });

  await step("create, declined: no provider, agent told not to retry, no notify", async () => {
    answer = "decline";
    const before = cards.length;
    const { value } = await call("create_custom_provider", {
      name: "Colab Qwen",
      baseUrl: `${primary.origin}/v1`,
      apiKeyName: "LLAMA_API_KEY",
      models: [{ id: "qwen4-35b-a3b" }],
    });
    assert.equal(value.status, "declined");
    assert.match(String(value.next), /Do not do it another way/);
    assert.match(String(value.next), /do not ask again/);
    assert.equal(cards.length, before + 1);
    assert.equal(store.list().length, 0);
    assert.equal(notified, 0, "A refusal does not notify.");
    return value;
  });

  await step("create, nobody answers (cancel): provider stays absent, no notify", async () => {
    answer = "cancel";
    const { value } = await call("create_custom_provider", {
      name: "Colab Qwen",
      baseUrl: `${primary.origin}/v1`,
      apiKeyName: "LLAMA_API_KEY",
      models: [{ id: "qwen4-35b-a3b" }],
    });
    assert.equal(value.status, "cancelled");
    assert.equal(store.list().length, 0);
    assert.equal(notified, 0);
    return value;
  });

  await step("create, accepted: saved, card names the key (never its value), notify once", async () => {
    answer = "accept";
    const { success, value } = await call("create_custom_provider", {
      name: "Colab Qwen",
      baseUrl: `${primary.origin}/v1`,
      apiKeyName: "LLAMA_API_KEY",
      models: [{ id: "qwen4-35b-a3b", name: "Qwen 4 35B" }],
    });
    assert.equal(success, true);
    assert.equal(value.status, "created");
    const card = cards.at(-1) ?? "";
    assert.equal(
      card,
      sourceText("status.agent.createCustomProvider", {
        name: "Colab Qwen",
        baseUrl: `${primary.origin}/v1`,
        apiKey: "LLAMA_API_KEY",
        models: "qwen4-35b-a3b",
      }),
    );
    assert.ok(!card.includes(KEY), "The card never carries the key value.");
    assert.equal(notified, 1);
    const stored = store.list();
    assert.equal(stored.length, 1);
    providerId = stored[0]?.id ?? "";
    assert.equal(providerId, "colab-qwen");
    assert.equal(stored[0]?.hasApiKey, true);
    // The key is stored encrypted, not as plain text.
    const file = await readFile(storePath, "utf8");
    assert.ok(!file.includes(KEY), "The key is not on disk in plain text.");
    return value;
  });

  await step("list returns id, name, baseUrl, hasApiKey, models and never a key value", async () => {
    const { success, value, raw } = await call("list_custom_providers", {});
    assert.equal(success, true);
    const providers = value.providers;
    assert.ok(Array.isArray(providers) && providers.length === 1);
    const [row] = providers;
    assert.ok(isDynamicRecord(row));
    assert.equal(row.id, providerId);
    assert.equal(row.name, "Colab Qwen");
    assert.equal(row.baseUrl, `${primary.origin}/v1`);
    assert.equal(row.hasApiKey, true);
    assert.deepEqual(row.models, [{ id: "qwen4-35b-a3b", name: "Qwen 4 35B" }]);
    assert.ok(!/apiKey"|secret/i.test(raw.replace(/hasApiKey/g, "")), "No key field is listed.");
    return value;
  });

  await step("test by providerId uses the saved key", async () => {
    const { value } = await call("test_custom_provider", { providerId });
    assert.equal(value.status, "ok");
    assert.equal(primary.seen.at(-1)?.authorization, `Bearer ${KEY}`);
    assert.equal(chatPosts().length, 0, "Still no chat request.");
    return value;
  });

  await step("update with no field is a correctable argument error, no card", async () => {
    const before = cards.length;
    const { success } = await call("update_custom_provider", { providerId });
    assert.equal(success, false);
    assert.equal(cards.length, before);
  });

  await step("update the models without apiKeyName keeps the saved key", async () => {
    const notifiedBefore = notified;
    const { success, value } = await call("update_custom_provider", {
      providerId,
      models: [{ id: "qwen4-35b-a3b" }, { id: "llama-3.1-8b" }],
    });
    assert.equal(success, true);
    assert.equal(value.status, "updated");
    assert.equal(cards.at(-1)?.includes("LLAMA_API_KEY"), false);
    assert.equal(
      cards.at(-1),
      sourceText("status.agent.updateCustomProvider", {
        name: "Colab Qwen",
        baseUrl: `${primary.origin}/v1`,
        apiKey: sourceText("status.agent.customProviderKeptKey"),
        models: "qwen4-35b-a3b, llama-3.1-8b",
      }),
    );
    const row = store.list()[0];
    assert.equal(row?.hasApiKey, true);
    assert.equal(row?.models.length, 2);
    assert.equal(row?.models[0]?.name, "Qwen 4 35B", "The saved display name is kept.");
    assert.equal(notified, notifiedBefore + 1);
    const tested = await call("test_custom_provider", { providerId });
    assert.equal(tested.value.status, "ok", "The kept key still works.");
    return value;
  });

  await step("update the name only works and reports a model removal when models shrink", async () => {
    const { value } = await call("update_custom_provider", {
      providerId,
      name: "Colab Qwen 4",
      models: [{ id: "qwen4-35b-a3b" }],
    });
    assert.equal(value.status, "updated");
    assert.deepEqual(value.removedModels, ["llama-3.1-8b"]);
    assert.equal(store.list()[0]?.name, "Colab Qwen 4");
    return value;
  });

  await step("update baseUrl to another server without apiKeyName fails, asks to pass it, no card", async () => {
    const before = cards.length;
    const notifiedBefore = notified;
    const { success, value } = await call("update_custom_provider", { providerId, baseUrl: `${other.origin}/v1` });
    assert.equal(success, false);
    assert.match(JSON.stringify(value), /apiKeyName/);
    assert.equal(cards.length, before, "No card is shown.");
    assert.equal(store.list()[0]?.baseUrl, `${primary.origin}/v1`, "The address is unchanged.");
    assert.equal(notified, notifiedBefore);
    assert.equal(
      other.seen.some((seen) => seen.authorization === `Bearer ${KEY}`),
      false,
      "The saved key never reached the other server.",
    );
    return value;
  });

  await step("update baseUrl to another server WITH apiKeyName works", async () => {
    const { success, value } = await call("update_custom_provider", {
      providerId,
      baseUrl: `${other.origin}/v1`,
      apiKeyName: "OTHER_API_KEY",
      models: [{ id: "other-model" }],
    });
    assert.equal(success, true);
    assert.equal(value.status, "updated");
    assert.equal(store.list()[0]?.baseUrl, `${other.origin}/v1`);
    const tested = await call("test_custom_provider", { providerId });
    assert.equal(tested.value.status, "ok");
    assert.equal(other.seen.at(-1)?.authorization, `Bearer ${OTHER_KEY}`);
    return value;
  });

  await step("update with a key name missing from the Vault fails before a card and keeps the provider", async () => {
    const before = cards.length;
    const notifiedBefore = notified;
    const { success } = await call("update_custom_provider", { providerId, apiKeyName: "NO_SUCH_KEY" });
    assert.equal(success, false);
    assert.equal(cards.length, before);
    assert.equal(notified, notifiedBefore);
  });

  await step("update, declined: provider unchanged, no notify", async () => {
    answer = "decline";
    const notifiedBefore = notified;
    const { value } = await call("update_custom_provider", { providerId, name: "Should Not Apply" });
    assert.equal(value.status, "declined");
    assert.match(String(value.next), /Do not do it another way/);
    assert.equal(store.list()[0]?.name, "Colab Qwen 4");
    assert.equal(notified, notifiedBefore);
    answer = "accept";
    return value;
  });

  await step(
    "test providerId + baseUrl of another origin, no key name: saved key never leaves its own origin",
    async () => {
      // The saved provider now points at `other` and holds OTHER_KEY; the test is aimed at `primary`.
      const primaryBefore = primary.seen.length;
      const otherBefore = other.seen.length;
      const { value } = await call("test_custom_provider", { providerId, baseUrl: `${primary.origin}/v1` });
      assert.ok(value.status === "ok" || value.status === "failed", "The test ends with a result.");
      const sentToPrimary = primary.seen.slice(primaryBefore);
      for (const request of sentToPrimary) {
        assert.ok(request.authorization === null, "The saved key is not sent to another origin.");
      }
      assert.equal(other.seen.length, otherBefore, "Nothing reaches the saved provider's own server.");
      assert.equal(chatPosts().length, 0);
      return value;
    },
  );

  await step("test providerId + baseUrl of another origin + key name, declined: one card, nothing sent", async () => {
    answer = "decline";
    const cardsBefore = cards.length;
    const primaryBefore = primary.seen.length;
    const otherBefore = other.seen.length;
    const { value } = await call("test_custom_provider", {
      providerId,
      baseUrl: `${primary.origin}/v1`,
      apiKeyName: "LLAMA_API_KEY",
    });
    assert.equal(value.status, "declined");
    assert.equal(cards.length, cardsBefore + 1, "Exactly one card.");
    assert.equal(
      cards.at(-1),
      sourceText("status.agent.testCustomProvider", { apiKey: "LLAMA_API_KEY", baseUrl: `${primary.origin}/v1` }),
      "The card names the target address and the key NAME.",
    );
    assert.equal(primary.seen.length, primaryBefore, "No request reaches the target.");
    assert.equal(other.seen.length, otherBefore, "No request reaches the saved server.");
    answer = "accept";
    return value;
  });

  await step("test providerId + key name, declined and cancelled: a card each, nothing sent", async () => {
    const cardsBefore = cards.length;
    const primaryBefore = primary.seen.length;
    const otherBefore = other.seen.length;
    answer = "decline";
    const declined = await call("test_custom_provider", { providerId, apiKeyName: "LLAMA_API_KEY" });
    assert.equal(declined.value.status, "declined");
    answer = "cancel";
    const cancelled = await call("test_custom_provider", { providerId, apiKeyName: "LLAMA_API_KEY" });
    assert.equal(cancelled.value.status, "cancelled");
    answer = "accept";
    assert.equal(cards.length, cardsBefore + 2, "One card per call.");
    assert.equal(
      cards.at(-1),
      sourceText("status.agent.testCustomProvider", { apiKey: "LLAMA_API_KEY", baseUrl: `${other.origin}/v1` }),
    );
    assert.equal(primary.seen.length, primaryBefore);
    assert.equal(other.seen.length, otherBefore);
  });

  await step("test providerId + key name, accepted: card shown, then only GET /v1/models with that key", async () => {
    answer = "accept";
    const cardsBefore = cards.length;
    const otherBefore = other.seen.length;
    const { value } = await call("test_custom_provider", { providerId, apiKeyName: "OTHER_API_KEY" });
    assert.equal(value.status, "ok");
    assert.equal(cards.length, cardsBefore + 1, "Exactly one card.");
    for (const secret of secrets) assert.ok(!(cards.at(-1) ?? "").includes(secret), "No key value on the card.");
    const sent = other.seen.slice(otherBefore);
    assert.ok(sent.length > 0 && sent.every((request) => request.method === "GET" && request.path === "/v1/models"));
    assert.equal(sent.at(-1)?.authorization, `Bearer ${OTHER_KEY}`);
    assert.equal(chatPosts().length, 0);
    return value;
  });

  await step("update or delete of an unknown id fails before a card", async () => {
    const before = cards.length;
    const update = await call("update_custom_provider", { providerId: "missing", name: "X" });
    const remove = await call("delete_custom_provider", { providerId: "missing" });
    const test = await call("test_custom_provider", { providerId: "missing" });
    assert.equal(update.success, false);
    assert.equal(remove.success, false);
    assert.equal(test.success, false);
    assert.equal(cards.length, before);
  });

  await step("delete card lists agents using it as main model and as backup model; declined keeps it", async () => {
    agents = [
      { id: "a1", name: "Writer", provider: "opencode", model: `${providerId}/other-model` },
      {
        id: "a2",
        name: "Reviewer",
        provider: "codex",
        model: "gpt-x",
        backupModels: { automatic: false, order: [{ provider: "opencode", model: `${providerId}/other-model` }] },
      },
      { id: "a3", name: "Unrelated", provider: "opencode", model: "some-other/model" },
    ];
    answer = "decline";
    const notifiedBefore = notified;
    const { value } = await call("delete_custom_provider", { providerId });
    assert.equal(value.status, "declined");
    assert.match(String(value.next), /Do not do it another way/);
    assert.equal(
      cards.at(-1),
      sourceText("status.agent.deleteCustomProvider", {
        name: "Colab Qwen 4",
        baseUrl: `${other.origin}/v1`,
        agents: "Writer, Reviewer",
      }),
    );
    assert.equal(store.list().length, 1, "A refusal keeps the provider.");
    assert.equal(notified, notifiedBefore);
    return value;
  });

  await step("delete, nobody answers: provider stays", async () => {
    answer = "cancel";
    const { value } = await call("delete_custom_provider", { providerId });
    assert.equal(value.status, "cancelled");
    assert.equal(store.list().length, 1);
  });

  await step(
    "delete, accepted with no agent using it: card shows modelProfileNone, provider gone, notify",
    async () => {
      agents = [{ id: "a3", name: "Unrelated", provider: "opencode", model: "some-other/model" }];
      answer = "accept";
      const notifiedBefore = notified;
      const { success, value } = await call("delete_custom_provider", { providerId });
      assert.equal(success, true);
      assert.equal(value.status, "deleted");
      assert.equal(
        cards.at(-1),
        sourceText("status.agent.deleteCustomProvider", {
          name: "Colab Qwen 4",
          baseUrl: `${other.origin}/v1`,
          agents: sourceText("status.agent.modelProfileNone"),
        }),
      );
      assert.equal(store.list().length, 0);
      assert.equal(notified, notifiedBefore + 1);
      const listed = await call("list_custom_providers", {});
      assert.deepEqual(listed.value.providers, []);
      return value;
    },
  );

  await step("no chat request was ever sent to either fake server", async () => {
    assert.equal(chatPosts().length, 0);
    const paths = new Set(servers.flatMap((server) => server.seen).map((seen) => seen.path));
    return { paths: [...paths] };
  });

  report.passed = true;
} catch (error) {
  process.exitCode = 1;
  if (!report.steps.some((entry) => !entry.passed))
    report.steps.push({ name: "setup", passed: false, error: error instanceof Error ? error.message : String(error) });
} finally {
  for (const detection of detections) await Effect.runPromise(detection.close()).catch(() => undefined);
  for (const server of servers) await server.close().catch(() => undefined);
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, "report.json"), `${JSON.stringify(report, null, 2)}\n`);
  await rm(root, { recursive: true, force: true });
  process.stdout.write(`${JSON.stringify({ passed: report.passed, steps: report.steps.length })}\n`);
}
