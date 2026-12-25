import assert from "node:assert/strict";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { AGENT_PROVIDERS } from "@openbot/contracts/ipc";
import { Effect } from "effect";
import type { AgentBrowserHost } from "../src/backend/agent/turn-lifecycle";
import { completeLines } from "./complete-lines";

// Checks that a model profile chosen for one agent or for a sidebar folder moves an idle agent to the profile's
// model at once (no message needed), and that the next turn runs on that model.

const OUT = resolve(import.meta.dirname, "../.openbot-build/model-profile-switch-e2e");
const root = await mkdtemp(join(tmpdir(), "openbot-profile-switch-"));
const userData = join(root, "user-data");
const home = join(root, "home");
const windows = process.platform === "win32";
const fakeCodex = join(root, windows ? "codex.cmd" : "codex");
const modelLog = join(root, "models.jsonl");

process.env.HOME = home;
process.env.CODEX_HOME = join(home, ".codex");
process.env.OPENBOT_CODEX_PATH = fakeCodex;
mkdirSync(home, { recursive: true });

const { AgentService } = await import("../src/backend/agent-service");
const { AgentStore } = await import("../src/backend/agent-store");
const { runCauseEffect } = await import("../src/backend/effect-boundary");
const { MailboxStore } = await import("../src/backend/mailbox-store");
const { OpenBotDatabase } = await import("../src/backend/openbot-database");
const { ModelProfileStore } = await import("../src/backend/agent/model-profile-store");
const { SidebarLayoutStore } = await import("../src/backend/sidebar-layout-store");

const FAKE_CODEX = `#!/usr/bin/env node
const { appendFileSync } = require("node:fs");
if (process.argv.includes("--version")) {
  process.stdout.write("codex-cli 0.160.1\\n");
  process.exit(0);
}
const config = { config: { mcp_servers: {} }, layers: [{ name: { type: "user", file: "/fake/.codex/config.toml", profile: null }, version: "1", config: { mcp_servers: {} } }] };
let buffer = "";
let threads = 0;
let turns = 0;
const resetsAt = Math.floor(Date.now() / 1000) + 3600;
process.stdout.on("error", (error) => {
  if (error.code === "EPIPE") process.exit(0);
  throw error;
});
const write = (message) => process.stdout.write(JSON.stringify(message) + "\\n");
const answer = (message) => {
  const params = message.params || {};
  switch (message.method) {
    case "initialize": return write({ id: message.id, result: {} });
    case "account/read": return write({ id: message.id, result: { account: { type: "chatgpt", email: "codex@example.com" } } });
    case "account/rateLimits/read": return write({ id: message.id, result: { rateLimits: { limitId: "codex", primary: { usedPercent: 10, windowDurationMins: 300, resetsAt }, secondary: null }, rateLimitsByLimitId: null } });
    case "model/list": return write({ id: message.id, result: { data: [{ model: "gpt-6-luna", displayName: "GPT-6 Luna" }, { model: "gpt-6-terra", displayName: "GPT-6 Terra" }] } });
    case "plugin/list": return write({ id: message.id, result: { marketplaces: [] } });
    case "config/read": return write({ id: message.id, result: config });
    case "config/batchWrite": return write({ id: message.id, result: {} });
    case "thread/start": return write({ id: message.id, result: { thread: { id: "thread-" + (++threads), turns: [] } } });
    case "thread/resume": return write({ id: message.id, result: { thread: { id: params.threadId, turns: [] } } });
    case "thread/unsubscribe": return write({ id: message.id, result: { status: "Unsubscribed" } });
    case "thread/turns/list":
    case "thread/items/list": return write({ id: message.id, result: { data: [], nextCursor: null } });
    case "thread/read": return write({ id: message.id, result: { thread: { id: params.threadId, turns: [] } } });
    case "turn/start": {
      const turnId = "turn-" + process.pid + "-" + (++turns);
      appendFileSync(${JSON.stringify(modelLog)}, JSON.stringify(params.model) + "\\n");
      write({ id: message.id, result: { turn: { id: turnId, status: "inProgress", items: [] } } });
      write({ method: "turn/started", params: { threadId: params.threadId, turn: { id: turnId } } });
      setTimeout(() => {
        const item = { type: "agentMessage", id: "message-" + turnId, text: "Done.", phase: "final_answer" };
        write({ method: "item/completed", params: { threadId: params.threadId, turnId, item } });
        write({ method: "turn/completed", params: { threadId: params.threadId, turn: { id: turnId, status: "completed" } } });
      }, 50);
      return;
    }
    case "turn/interrupt": {
      write({ id: message.id, result: {} });
      return write({ method: "turn/completed", params: { threadId: params.threadId, turn: { id: params.turnId, status: "interrupted" } } });
    }
    default:
      return write({ id: message.id, error: { code: -32601, message: "Method not found: " + message.method } });
  }
};
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => {
  buffer += chunk;
  let newline = buffer.indexOf("\\n");
  while (newline >= 0) {
    const line = buffer.slice(0, newline);
    buffer = buffer.slice(newline + 1);
    if (line) {
      const message = JSON.parse(line);
      if (message.method && message.id !== undefined) answer(message);
    }
    newline = buffer.indexOf("\\n");
  }
});
`;

interface CaseReport {
  name: string;
  details: unknown;
  passed: boolean;
}

const report: { cases: CaseReport[]; passed: boolean; error?: string } = { cases: [], passed: false };

const unused = () => Effect.die(new Error("Not used by this check."));
const browser: AgentBrowserHost = {
  listTabs: () => [],
  toolCanUseTab: () => false,
  beginTakeover: unused,
  endTakeover: () => {},
  resolveUploadTarget: unused,
  handleDynamicTool: unused,
  userControlTabFor: () => null,
  awaitUserControlRelease: unused,
  onChanged: () => () => {},
  onControlChanged: () => () => {},
  onDocumentChanged: () => () => {},
  clearControls: () => {},
  endControl: () => {},
  close: () => Effect.void,
  clearAgentSession: () => Effect.void,
  shareTab: () => undefined,
  unshareThread: () => undefined,
  agentTab: () => null,
};

async function waitFor<T>(label: string, read: () => T | null | undefined | false, timeoutMs = 20_000): Promise<T> {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const value = read();
    if (value) return value;
    if (Date.now() > deadline) throw new Error(`Timed out waiting for ${label}.`);
    await new Promise((done) => setTimeout(done, 25));
  }
}

function turnModels(): string[] {
  try {
    return completeLines(readFileSync(modelLog, "utf8"))
      .filter(Boolean)
      .map((line) => JSON.parse(line));
  } catch {
    return [];
  }
}

if (windows) {
  await writeFile(join(root, "codex.js"), FAKE_CODEX);
  await writeFile(fakeCodex, '@node "%~dp0codex.js" %*\r\n');
} else {
  await writeFile(fakeCodex, FAKE_CODEX, { mode: 0o755 });
}
const database = new OpenBotDatabase(userData);
const store = new AgentStore(userData, home, database);
const mailbox = new MailboxStore(userData, store.sharedRoot, store.database);
const profiles = new ModelProfileStore(join(userData, "openbot-model-profiles-v1.json"));
const sidebar = new SidebarLayoutStore(join(userData, "sidebar.json"));
const agents = new AgentService({
  store,
  mailbox,
  browser,
  preferredProvider: "codex",
  offProviders: AGENT_PROVIDERS.filter((provider) => provider !== "codex"),
  modelProfiles: profiles,
  sidebarLayout: sidebar,
});
sidebar.on("changed", (layout) => agents.modelProfileSidebarChanged(layout));

try {
  await runCauseEffect(profiles.load());
  await runCauseEffect(sidebar.initialize());
  await runCauseEffect(agents.initialize());
  const terra = await runCauseEffect(
    profiles.create({ name: "Terra", entries: [{ provider: "codex", model: "gpt-6-terra" }] }),
  );
  const luna = await runCauseEffect(
    profiles.create({ name: "Luna", entries: [{ provider: "codex", model: "gpt-6-luna" }] }),
  );
  const modelOf = (agentId: string) => agents.listAgents().find((agent) => agent.id === agentId)?.model;
  const create = (name: string) =>
    runCauseEffect(
      store.createAgent({
        name,
        description: "Checks model profile switching.",
        avatarSeed: name.toLowerCase(),
        avatarHue: null,
        provider: "codex",
        model: "gpt-6-luna",
      }),
    );

  // 1. One agent: choosing a profile moves the idle agent at once.
  const solo = await create("Solo");
  assert.notEqual(modelOf(solo.id), "gpt-6-terra", "The agent starts on another model.");
  const applied = await runCauseEffect(
    agents.applyModelProfile({ profileId: terra.id, target: { agentIds: [solo.id] } }),
  );
  assert.deepEqual(
    applied.updated.map((entry) => entry.agentId),
    [solo.id],
  );
  await waitFor("the idle agent to take the profile's model", () => modelOf(solo.id) === "gpt-6-terra", 5_000);
  report.cases.push({ name: "an idle agent switches when its own profile changes", details: {}, passed: true });

  // 2. The next turn runs on the new model.
  await runCauseEffect(agents.sendMessage({ agentId: solo.id, text: "Hello." }));
  await waitFor("the next turn to run", () => turnModels().length >= 1);
  assert.equal(turnModels().at(-1), "gpt-6-terra");
  report.cases.push({ name: "the next turn runs on the profile's model", details: turnModels(), passed: true });

  // 3. Folder: choosing a profile, then another one, moves agents that follow the folder at once.
  const ids = () => new Set(store.list().map((agent) => agent.id));
  const before = new Set(sidebar.getSnapshot().sections.map((section) => section.id));
  await runCauseEffect(sidebar.mutate({ type: "create", name: "Team" }, ids()));
  const folder = sidebar.getSnapshot().sections.find((section) => !before.has(section.id));
  assert.ok(folder, "The folder exists.");
  const member = await create("Member");
  await runCauseEffect(sidebar.mutate({ type: "assign", agentId: member.id, sectionId: folder.id }, ids()));
  await runCauseEffect(agents.applyModelProfile({ profileId: terra.id, target: { sectionId: folder.id } }));
  await waitFor("the folder agent to take Terra", () => modelOf(member.id) === "gpt-6-terra", 5_000);
  const switched = await runCauseEffect(
    agents.applyModelProfile({ profileId: luna.id, target: { sectionId: folder.id } }),
  );
  assert.deepEqual(
    switched.updated.map((entry) => entry.agentId),
    [member.id],
    "An agent on the folder's old profile follows the folder.",
  );
  await waitFor("the folder agent to take Luna", () => modelOf(member.id) === "gpt-6-luna", 5_000);
  report.cases.push({ name: "a folder profile change moves its idle agents at once", details: {}, passed: true });
  report.passed = true;
} catch (error) {
  report.error = error instanceof Error ? (error.stack ?? error.message) : String(error);
  process.exitCode = 1;
} finally {
  await runCauseEffect(agents.stop()).catch(() => {});
  database.close();
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, "report.json"), `${JSON.stringify(report, null, 2)}\n`);
  await rm(root, { recursive: true, force: true }).catch(() => undefined);
  process.stdout.write(`${report.passed ? "PASS" : "FAIL"} ${join(OUT, "report.json")}\n`);
  if (report.error) process.stdout.write(`${report.error}\n`);
}
