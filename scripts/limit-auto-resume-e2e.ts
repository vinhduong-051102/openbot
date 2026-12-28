import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { EventEmitter } from "node:events";
import { mkdirSync, writeFileSync } from "node:fs";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import {
  AGENT_PROVIDERS,
  type AgentBackupModels,
  type AgentEvent,
  type AgentModelId,
  type ModelProfileEntryInput,
} from "@openbot/contracts/ipc";
import { type DynamicRecord, isDynamicRecord } from "@openbot/contracts/runtime-values";
import { Effect } from "effect";
import type { AgentBrowserHost } from "../src/backend/agent/turn-lifecycle";
import type { AgentClient, DiagnosticOrigin } from "../src/backend/agent-client";
import type { AppServerNotification, AppServerRequest, RequestId, ResponseDecoder } from "../src/backend/protocol";
import { providerSync } from "../src/backend/provider-client-effects";
import type { ReadProviderHistory } from "../src/backend/provider-history";

// Checks that work goes on by itself after a usage limit or a provider error: with a model profile, with old-style
// backup models, in a chat and in a channel. Both providers are stand-ins in this process, so no real quota is used.
// Runs all cases, also after a failure. The first argument is a part of the case names to run, the second
// one is a share of them, such as 2/4, for runs at the same time.

const OUT = resolve(import.meta.dirname, "../.openbot-build/limit-auto-resume-e2e");
const root = await mkdtemp(join(tmpdir(), "openbot-limit-resume-"));
const home = join(root, "home");
const windows = process.platform === "win32";
const CODEX: AgentModelId = "gpt-6-luna";
const CLAUDE: AgentModelId = "claude-sonnet-5-5";

process.env.HOME = home;
process.env.CODEX_HOME = join(home, ".codex");
process.env.CLAUDE_CONFIG_DIR = join(home, ".claude");
mkdirSync(home, { recursive: true });
for (const [provider, version] of [
  ["codex", "codex-cli 0.160.1"],
  ["claude", "2.1.270 (Claude Code)"],
] as const) {
  const file = join(root, windows ? `${provider}.cmd` : provider);
  await writeFile(file, windows ? `@echo ${version}\r\n` : `#!/bin/sh\necho "${version}"\n`, { mode: 0o755 });
  process.env[`OPENBOT_${provider.toUpperCase()}_PATH`] = file;
}

const { AgentService } = await import("../src/backend/agent-service");
const { AgentStore } = await import("../src/backend/agent-store");
const { runCauseEffect } = await import("../src/backend/effect-boundary");
const { MailboxStore } = await import("../src/backend/mailbox-store");
const { OpenBotDatabase } = await import("../src/backend/openbot-database");
const { ModelProfileStore } = await import("../src/backend/agent/model-profile-store");
const { SidebarLayoutStore } = await import("../src/backend/sidebar-layout-store");

type Provider = "codex" | "claude";
type Failure = "limit" | "credits" | "rate" | "overload" | "other";

const FAILURES: Record<Failure, DynamicRecord> = {
  limit: { message: "You've hit your usage limit. Try again later.", codexErrorInfo: "usageLimitExceeded" },
  credits: {
    message: "Your workspace is out of credits. Add credits to continue.",
    codexErrorInfo: "usageLimitExceeded",
  },
  rate: { message: "exceeded retry limit, last status: 429 Too Many Requests" },
  overload: {
    message: "Selected model is at capacity. Please try a different model.",
    codexErrorInfo: "serverOverloaded",
  },
  other: { message: "The tool schema of this request is invalid.", codexErrorInfo: "badRequest" },
};

interface Turn {
  model: string;
  input: string;
  routing: boolean;
  failure: Failure | null;
  threadId: string;
  turnId: string;
  finish(status: string): void;
  answer(text: string): void;
  fail(kind: Failure): void;
}

// What the stand-in providers do. `fails` holds until a case changes it; `held` keeps a turn open for the case.
const NO_SESSION = "The stand-in provider did not open the session.";
const world: {
  fails: Map<string, Failure>;
  used: Record<Provider, number>;
  resetsAt: number;
  held: ((turn: Turn) => boolean) | null;
  routing: ((turn: Turn) => boolean) | null;
  refuseThreads: Record<Provider, number>;
  refusal: string;
  refusedStarts: number;
  steer: (() => Promise<"accepted" | "refused">) | null;
  turns: Turn[];
  steps: string[];
} = {
  fails: new Map(),
  used: { codex: 10, claude: 10 },
  resetsAt: 0,
  held: null,
  routing: null,
  refuseThreads: { codex: 0, claude: 0 },
  refusal: NO_SESSION,
  refusedStarts: 0,
  steer: null,
  turns: [],
  steps: [],
};

const realNow = Date.now.bind(Date);
const realSetTimeout = globalThis.setTimeout;
const realClearTimeout = globalThis.clearTimeout;
type Timer = ReturnType<typeof setTimeout>;
const parked = new Map<Timer, { due: number; run: () => void }>();
let clockOffset = 0;
const PARKED_FROM_MS = 4_000;
Object.assign(globalThis, {
  setTimeout: (handler: (...args: unknown[]) => void, delay = 0, ...args: unknown[]) => {
    const timer = realSetTimeout(handler, delay, ...args);
    if (delay >= PARKED_FROM_MS) parked.set(timer, { due: Date.now() + delay, run: () => handler(...args) });
    return timer;
  },
  clearTimeout: (timer: Timer | undefined) => {
    if (timer === undefined) return;
    parked.delete(timer);
    realClearTimeout(timer);
  },
});
Date.now = () => realNow() + clockOffset;

const pause = (ms: number) => new Promise<void>((done) => realSetTimeout(done, ms));

async function passTime(ms: number) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    await pause(60);
    const next = Math.min(end, ...[...parked.values()].map((timer) => timer.due));
    clockOffset += Math.max(0, next - Date.now());
    for (const [handle, timer] of [...parked].sort(([, a], [, b]) => a.due - b.due)) {
      if (timer.due > Date.now() || !parked.has(handle)) continue;
      parked.delete(handle);
      realClearTimeout(handle);
      timer.run();
    }
  }
  await pause(100);
}

async function waitFor<T>(label: string, read: () => T | null | undefined | false, timeoutMs = 6_000): Promise<T> {
  const deadline = realNow() + timeoutMs;
  for (;;) {
    const value = read();
    if (value) return value;
    if (realNow() > deadline) throw new Error(`Timed out waiting for ${label}.`);
    await pause(20);
  }
}

/** Moves the clock in small steps until `read` gives a value, for work that waits for a limit to end. */
async function waitInTime<T>(label: string, read: () => T | null | undefined | false, limitMs: number): Promise<T> {
  const end = Date.now() + limitMs;
  for (;;) {
    await pause(150);
    const value = read();
    if (value) return value;
    if (Date.now() >= end) throw new Error(`Timed out waiting for ${label} after ${limitMs / 60_000} clock minutes.`);
    await passTime(30_000);
  }
}

interface ClientEvents {
  notification: [notification: AppServerNotification];
  request: [request: AppServerRequest];
  exit: [error: Error];
  diagnostic: [message: string, origin?: DiagnosticOrigin];
}

const EFFORTS = { defaultReasoningEffort: "medium", supportedReasoningEfforts: [{ reasoningEffort: "medium" }] };
const USER_FILE = { type: "user", file: "/fake/.codex/config.toml", profile: null };

class StandInProvider extends EventEmitter<ClientEvents> implements AgentClient {
  running = false;
  readonly #threads = new Map<string, { id: string; turns: DynamicRecord[]; routing: boolean }>();
  readonly #open = new Map<string, Turn>();
  readonly contextCompaction: AgentClient["contextCompaction"];

  constructor(readonly provider: Provider) {
    super();
    this.contextCompaction = provider === "claude" ? "native" : "events";
  }

  start(): void {
    this.running = true;
  }

  stop() {
    return Effect.sync(() => {
      this.running = false;
    });
  }

  notify(): void {}
  respond(_id: RequestId, _result: unknown): void {}
  respondError(): void {}
  holdsBackgroundWork = () => Effect.succeed(false);
  wakesAfterBackgroundWork = () => Effect.succeed(false);
  // The newest turn comes first, as from the real providers.
  readHistory: ReadProviderHistory = Effect.fn("StandInProvider.readHistory")(
    { self: this },
    function* (this: StandInProvider, request, consume) {
      for (const turn of [...(this.#threads.get(request.threadId)?.turns ?? [])].reverse()) {
        const more = yield* consume({
          turnId: String(turn.id),
          status: String(turn.status),
          items: request.items === "full" && Array.isArray(turn.items) ? turn.items : [],
          complete: true,
        });
        if (!more) return;
      }
    },
  );
  runsTurn = (_threadId: string, turnId: string) => this.#open.has(turnId);

  request<T>(method: string, params: unknown, decoder: ResponseDecoder<T>) {
    if (method === "turn/steer" && world.steer) {
      const steer = world.steer;
      return Effect.tryPromise({
        try: steer,
        catch: (cause) => cause,
      }).pipe(
        Effect.orDie,
        Effect.andThen((outcome) =>
          providerSync(() => {
            if (outcome === "refused") throw new Error("no active turn to steer");
            return decoder({ turnId: isDynamicRecord(params) ? params.expectedTurnId : "" });
          }),
        ),
      );
    }
    return providerSync(() => decoder(this.#answer(method, isDynamicRecord(params) ? params : {})));
  }

  #answer(method: string, params: DynamicRecord): unknown {
    const threadId = typeof params.threadId === "string" ? params.threadId : "";
    switch (method) {
      case "initialize":
      case "config/batchWrite":
      case "thread/name/set":
        return {};
      case "account/read":
        return {
          account:
            this.provider === "codex"
              ? { type: "chatgpt", email: "codex@example.com" }
              : { type: "claude", email: "claude@example.com" },
          requiresOpenaiAuth: false,
        };
      case "account/rateLimits/read": {
        const resetsAt = world.resetsAt || Math.floor(Date.now() / 1_000) + 3_600;
        const usedPercent = Date.now() / 1_000 >= resetsAt ? 0 : world.used[this.provider];
        return {
          rateLimits: {
            limitId: this.provider,
            primary: { usedPercent, windowDurationMins: 300, resetsAt },
            secondary: null,
          },
          rateLimitsByLimitId: null,
        };
      }
      case "model/list": {
        const model = this.provider === "codex" ? CODEX : CLAUDE;
        return { data: [{ model, displayName: model, ...EFFORTS }] };
      }
      case "plugin/list":
        return { marketplaces: [] };
      case "config/read": {
        const config = { mcp_servers: {} };
        return { config, layers: [{ name: USER_FILE, version: "1", config }] };
      }
      case "thread/start": {
        if (world.refuseThreads[this.provider] > 0) {
          world.refuseThreads[this.provider] -= 1;
          world.refusedStarts += 1;
          throw new Error(world.refusal);
        }
        const thread = { id: randomUUID(), turns: [], routing: params.profileGeneration === true };
        this.#threads.set(thread.id, thread);
        return { thread };
      }
      case "thread/resume":
      case "thread/read":
        return { thread: this.#threads.get(threadId) ?? { id: threadId, turns: [] } };
      case "thread/unsubscribe":
        return { status: "Unsubscribed" };
      case "thread/turns/list":
        return { data: [...(this.#threads.get(threadId)?.turns ?? [])].reverse(), nextCursor: null };
      case "thread/items/list": {
        const turn = this.#threads.get(threadId)?.turns.find((entry) => entry.id === params.turnId);
        const items = turn && Array.isArray(turn.items) ? turn.items : [];
        return { data: items.map((item) => ({ item, turnId: params.turnId })), nextCursor: null };
      }
      case "turn/start":
        return this.#start(threadId, params);
      case "turn/interrupt": {
        const turn = typeof params.turnId === "string" ? this.#open.get(params.turnId) : undefined;
        realSetTimeout(() => turn?.finish("interrupted"), 0);
        return {};
      }
      default:
        throw new Error(`Method not found: ${method}`);
    }
  }

  #start(threadId: string, params: DynamicRecord) {
    const thread = this.#threads.get(threadId) ?? { id: threadId, turns: [], routing: false };
    this.#threads.set(threadId, thread);
    const turnId = randomUUID();
    const model = this.provider === "codex" ? CODEX : CLAUDE;
    const input = JSON.stringify(params.input);
    const items: DynamicRecord[] = [];
    const record: { id: string; status: string; items: DynamicRecord[]; error?: DynamicRecord } = {
      id: turnId,
      status: "inProgress",
      items,
    };
    thread.turns.push(record);
    const notify = (method: string, fields: DynamicRecord) =>
      this.emit("notification", { method, params: { threadId, ...fields } });
    const item = (value: DynamicRecord) => {
      items.push(value);
      notify("item/completed", { turnId, item: value });
    };
    const turn: Turn = {
      model,
      input,
      routing: thread.routing,
      failure: null,
      threadId,
      turnId,
      finish: (status) => {
        if (!this.#open.delete(turnId)) return;
        record.status = status;
        notify("turn/completed", { turn: record });
      },
      answer: (text) => {
        item({ type: "agentMessage", id: randomUUID(), text, phase: "final_answer" });
        turn.finish("completed");
      },
      fail: (kind) => {
        turn.failure = kind;
        record.error = FAILURES[kind];
        notify("error", { turnId, willRetry: false, error: FAILURES[kind] });
        turn.finish("failed");
      },
    };
    this.#open.set(turnId, turn);
    world.turns.push(turn);
    realSetTimeout(() => {
      notify("turn/started", { turn: { id: turnId } });
      this.#run(turn, item);
    }, 5);
    return { turn: record };
  }

  // A `case:<name>` message has two steps. The first one runs before the failure, so a repeat of it shows lost work.
  #run(turn: Turn, item: (value: DynamicRecord) => void) {
    const failure = world.fails.get(turn.model) ?? null;
    if (turn.routing) {
      if (failure) return turn.fail(failure);
      if (world.routing?.(turn)) return;
      return turn.answer('{"idle":true}');
    }
    const name = /case:([a-z-]+)/u.exec(turn.input)?.[1];
    const done = name !== undefined && turn.input.includes(`first-step-of-${name}`);
    if (name && !done) {
      world.steps.push(`${name}:first`);
      item({
        type: "commandExecution",
        id: randomUUID(),
        command: `save first step ${name}`,
        cwd: root,
        aggregatedOutput: `first-step-of-${name}`,
        exitCode: 0,
        status: "completed",
      });
    }
    if (failure) return turn.fail(failure);
    if (world.held?.(turn)) return;
    if (name) world.steps.push(`${name}:last`);
    turn.answer("Done.");
  }
}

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

function openService(database: InstanceType<typeof OpenBotDatabase>, userData: string) {
  const store = new AgentStore(userData, home, database);
  const mailbox = new MailboxStore(userData, store.sharedRoot, store.database);
  const profiles = new ModelProfileStore(join(userData, "openbot-model-profiles-v1.json"));
  const sidebar = new SidebarLayoutStore(join(userData, "sidebar.json"));
  const events: AgentEvent[] = [];
  const service = new AgentService({
    store,
    mailbox,
    browser,
    preferredProvider: "codex",
    offProviders: AGENT_PROVIDERS.filter((provider) => provider !== "codex" && provider !== "claude"),
    modelProfiles: profiles,
    sidebarLayout: sidebar,
    clientFactory: (provider) => {
      assert.ok(provider === "codex" || provider === "claude", `No stand-in for ${provider}.`);
      return new StandInProvider(provider);
    },
  });
  sidebar.on("changed", (layout) => service.modelProfileSidebarChanged(layout));
  service.on("event", (event) => events.push(event));
  return { store, mailbox, profiles, sidebar, service, events };
}

const CODEX_FIRST: ModelProfileEntryInput[] = [
  { provider: "codex", model: CODEX },
  { provider: "claude", model: CLAUDE },
];
const ON_CODEX: { provider: Provider; model: AgentModelId } = { provider: "codex", model: CODEX };
const ON_CLAUDE: typeof ON_CODEX = { provider: "claude", model: CLAUDE };
const OLD_BACKUPS: AgentBackupModels = {
  automatic: true,
  order: [{ provider: "claude", model: CLAUDE }],
};
const AUTHOR = { id: "local", name: "Alex" };

class World {
  readonly #userData = join(root, randomUUID());
  readonly #database = new OpenBotDatabase(this.#userData);
  app = openService(this.#database, this.#userData);
  since = 0;

  async open() {
    await runCauseEffect(this.app.profiles.load());
    await runCauseEffect(this.app.sidebar.initialize());
    await runCauseEffect(this.app.service.initialize());
    await runCauseEffect(this.app.service.refreshProviders({ automatic: false })).catch(() => {});
    await waitFor("both stand-in providers to be ready", () => {
      const rows = this.app.service.getStatus().providers ?? [];
      return ["codex", "claude"].every((id) => rows.some((row) => row.id === id && row.state === "available"));
    });
  }

  async restart() {
    await runCauseEffect(this.app.service.stop());
    this.app = openService(this.#database, this.#userData);
    await this.open();
  }

  async close() {
    await runCauseEffect(this.app.service.stop()).catch(() => {});
    this.#database.close();
  }

  async agent(name: string, models: "profile" | "backups" | "alone" = "profile", choice = ON_CODEX) {
    const { store, profiles, service } = this.app;
    const agent = await runCauseEffect(
      store.createAgent({
        name,
        description: "Checks that work goes on.",
        avatarSeed: name.toLowerCase(),
        avatarHue: null,
        ...choice,
      }),
    );
    await runCauseEffect(service.updateAgent({ agentId: agent.id, ...choice }));
    if (models === "profile") {
      const profile =
        profiles.list()[0] ?? (await runCauseEffect(profiles.create({ name: "Team", entries: CODEX_FIRST })));
      await runCauseEffect(service.applyModelProfile({ profileId: profile.id, target: { agentIds: [agent.id] } }));
    } else if (models === "backups")
      await runCauseEffect(service.updateAgent({ agentId: agent.id, backupModels: OLD_BACKUPS }));
    await pause(50);
    return agent.id;
  }

  async send(agentId: string, text: string) {
    const { deliveries } = await runCauseEffect(this.app.service.sendMessage({ agentId, text }));
    const id = deliveries[0]?.id;
    assert.ok(id, "The service accepted the message.");
    return id;
  }

  status(deliveryId: string) {
    return this.app.mailbox.getDelivery(deliveryId)?.delivery.status;
  }

  async channel(lead: string, members: string[], text: string, recipient: string | null) {
    const channelId = randomUUID();
    const operation = () => ({ channelId, operationId: randomUUID() });
    const draft = {
      name: `Room ${channelId.slice(0, 4)}`,
      title: "",
      instructions: "Do the work.",
      leadAgentId: lead,
      members: members.map((agentId) => ({ agentId })),
    };
    const { channels } = this.app.service;
    await runCauseEffect(channels.command({ ...operation(), type: "save", draft }, AUTHOR));
    await this.say(channelId, text, recipient);
    return channelId;
  }

  async say(channelId: string, text: string, recipient: string | null) {
    await runCauseEffect(
      this.app.service.channels.command(
        {
          channelId,
          operationId: randomUUID(),
          type: "send",
          text,
          recipientAgentId: recipient,
          replyToMessageId: null,
          attachmentDraftIds: [],
        },
        AUTHOR,
      ),
    );
  }

  tasks(channelId: string) {
    return this.app.service.channels.store.tasks(channelId);
  }

  states(channelId: string) {
    return this.tasks(channelId).map((task) => `${task.state}${task.error ? ` (${task.error})` : ""}`);
  }

  errors(code: string) {
    return this.app.events.filter((event) => event.type === "error" && event.code === code);
  }

  completed(channelId: string) {
    const tasks = this.tasks(channelId);
    const stopped = tasks.find((task) => ["failed", "paused", "cancelled"].includes(task.state));
    if (stopped) throw new Error(`The work stopped: ${this.states(channelId).join(", ")}`);
    return tasks.length > 0 && tasks.every((task) => task.state === "completed");
  }
}

const workModels = () => world.turns.filter((turn) => !turn.routing).map((turn) => turn.model);

const report: { cases: { name: string; passed: boolean; detail?: unknown; error?: string }[]; passed: boolean } = {
  cases: [],
  passed: false,
};
const [wanted = "", part] = process.argv.slice(2).map((value) => value.toLowerCase());
const [partIndex = 1, partCount = 1] = (part ?? "1/1").split("/").map(Number);
let caseIndex = 0;

async function check(name: string, run: (app: World) => Promise<unknown>) {
  if (!name.toLowerCase().includes(wanted) || caseIndex++ % partCount !== partIndex - 1) return;
  world.fails.clear();
  world.used = { codex: 10, claude: 10 };
  world.resetsAt = 0;
  world.held = null;
  world.routing = null;
  world.refuseThreads = { codex: 0, claude: 0 };
  world.refusal = NO_SESSION;
  world.refusedStarts = 0;
  world.steer = null;
  world.turns = [];
  world.steps = [];
  const app = new World();
  try {
    await app.open();
    const detail = await run(app);
    report.cases.push({ name, passed: true, detail });
  } catch (error) {
    report.cases.push({
      name,
      passed: false,
      detail: { models: workModels(), steps: world.steps },
      error: error instanceof Error ? error.message : String(error),
    });
  } finally {
    await app.close();
    parked.clear();
  }
}

const inHours = (hours: number) => Math.floor(Date.now() / 1_000) + hours * 3_600;

// Case 1 and the cause that the logs of a real installation show: the profile moves before the limit is hit.
for (const place of ["chat", "channel"] as const)
  await check(`profile: quota below the threshold moves a waiting ${place} request before it starts`, async (app) => {
    const agent = await app.agent("Early");
    world.used.codex = 95;
    world.resetsAt = inHours(2);
    world.fails.set(CODEX, "credits");
    await runCauseEffect(app.app.service.refreshProviders({ automatic: false }));
    await pause(200);
    if (place === "chat") {
      const id = await app.send(agent, "case:early");
      await waitFor("the message to be done", () => app.status(id) === "completed");
    } else {
      const channel = await app.channel(agent, [agent], "case:early", agent);
      await waitFor("the channel work to be done", () => app.completed(channel));
    }
    assert.deepEqual(app.errors("usage_limit_switch_failed"), [], "The move to the next model works.");
    assert.deepEqual(workModels(), [CLAUDE], "The nearly spent model gets no turn.");
    assert.deepEqual(world.steps, ["early:first", "early:last"]);
  });

for (const models of ["profile", "backups"] as const)
  for (const failure of ["limit", "credits", "rate", "overload"] as const)
    for (const place of ["chat", "channel"] as const)
      await check(`${models}: ${failure} in the middle of ${place} work goes on with the next model`, async (app) => {
        const agent = await app.agent("Middle", models);
        world.fails.set(CODEX, failure);
        if (place === "chat") {
          const id = await app.send(agent, "case:middle");
          await waitFor("the message to be done", () => {
            assert.notEqual(app.status(id), "failed", "The message is not failed.");
            return app.status(id) === "completed";
          });
        } else {
          const channel = await app.channel(agent, [agent], "case:middle", agent);
          await waitFor("the channel work to be done", () => app.completed(channel));
          assert.equal(app.tasks(channel).length, 1);
        }
        assert.deepEqual(workModels(), [CODEX, CLAUDE]);
        assert.deepEqual(world.steps, ["middle:first", "middle:last"], "The first step is not done again.");
      });

for (const models of ["profile", "backups"] as const)
  for (const failure of ["limit", "credits", "rate", "overload"] as const)
    await check(`${models}: ${failure} on all models waits, then channel work goes on`, async (app) => {
      const agent = await app.agent("Waits", models);
      world.fails.set(CODEX, failure);
      world.fails.set(CLAUDE, failure);
      if (failure === "limit") {
        world.used = { codex: 100, claude: 100 };
        world.resetsAt = inHours(1);
      }
      const channel = await app.channel(agent, [agent], "case:waits", agent);
      await waitFor("the first model to fail", () => world.turns.length >= 1);
      await pause(1_500);
      assert.ok(
        app.tasks(channel).every((task) => ["queued", "running", "waiting"].includes(task.state)),
        `The work waits: ${app.states(channel).join(", ")}`,
      );
      await passTime(5 * 60_000);
      const tries = world.turns.length;
      assert.ok(tries <= 8, `The tries have a limit: ${tries} turns in five minutes.`);
      world.fails.clear();
      world.used = { codex: 10, claude: 10 };
      await waitInTime("the work to go on", () => app.completed(channel), 3 * 60 * 60_000);
      assert.equal(world.steps.filter((step) => step === "waits:last").length, 1);
      return { tries, models: workModels(), steps: world.steps };
    });

for (const failure of ["limit", "credits", "rate", "overload"] as const)
  await check(`one model alone: ${failure} in channel work waits, then goes on`, async (app) => {
    const agent = await app.agent("Alone", "alone");
    world.fails.set(CODEX, failure);
    if (failure === "limit") {
      world.used.codex = 100;
      world.resetsAt = inHours(1);
    }
    const channel = await app.channel(agent, [agent], "case:alone", agent);
    await waitFor("the model to fail", () => world.turns.length >= 1);
    await pause(800);
    const states = app.states(channel);
    world.fails.clear();
    world.used.codex = 10;
    await waitInTime("the work to go on", () => app.completed(channel), 3 * 60 * 60_000);
    return { states, steps: world.steps };
  });

for (const models of ["profile", "backups", "alone"] as const)
  for (const failure of ["limit", "credits", "rate", "overload"] as const)
    await check(`${models}: ${failure} while the lead assigns work does not stop the request`, async (app) => {
      const lead = await app.agent("Lead", models);
      const helper = await app.agent("Helper", "alone", ON_CLAUDE);
      world.routing = (turn) => {
        turn.answer(JSON.stringify({ agentIds: [helper] }));
        return true;
      };
      world.fails.set(CODEX, failure);
      if (failure === "limit") {
        world.used.codex = 100;
        world.resetsAt = inHours(1);
      }
      const channel = await app.channel(lead, [lead, helper], "case:assign", null);
      await waitFor("the first routing turn to fail", () => world.turns.some((turn) => turn.routing));
      await pause(800);
      const states = app.states(channel);
      if (models === "alone") {
        world.fails.clear();
        world.used.codex = 10;
      }
      await waitInTime("the request to be done", () => app.completed(channel), 3 * 60 * 60_000);
      const routed = world.turns.filter((turn) => turn.routing).length;
      assert.ok(routed <= 6, `Routing has a limit of tries: ${routed}.`);
      assert.deepEqual(world.steps, ["assign:first", "assign:last"]);
      return { states, routed: world.turns.filter((turn) => turn.routing).map((turn) => turn.model) };
    });

for (const failure of ["limit", "credits"] as const)
  for (const steer of ["accepted", "refused", "never"] as const)
    await check(
      `new instruction (${steer}) at the moment of a stop by ${failure} is kept and the work goes on`,
      async (app) => {
        const agent = await app.agent("Steered");
        let first: Turn | null = null;
        world.held = (turn) => {
          if (first) return false;
          first = turn;
          return true;
        };
        const channel = await app.channel(agent, [agent], "case:steer", agent);
        const turn = await waitFor<Turn>("the first turn", () => first);
        world.steer = async () => {
          world.fails.set(CODEX, failure);
          turn.fail(failure);
          await pause(300);
          if (steer === "never") throw new Error("The request timed out.");
          return steer;
        };
        await app.say(channel, "Also add the word pineapple.", agent).catch((error) => {
          if (steer !== "never") throw error;
        });
        await waitInTime("the work to be done", () => app.completed(channel), 30 * 60_000);
        const last = world.turns.at(-1);
        assert.ok(last?.input.includes("pineapple"), "The last turn has the new instruction.");
        assert.equal(last?.model, CLAUDE);
        assert.equal(new Set(world.steps).size, world.steps.length, `No step is done again: ${world.steps.join(", ")}`);
        return { models: workModels(), steps: world.steps };
      },
    );

// Makes the save of a move to the next model fail, as in a full or locked database.
function refuseMoves(app: World, count: number) {
  const { store } = app.app;
  const update = store.updateAgent.bind(store);
  const seen = { refused: 0 };
  Object.defineProperty(store, "updateAgent", {
    configurable: true,
    value: (...[input, ...rest]: Parameters<typeof update>) => {
      if (input.provider !== "claude" || seen.refused >= count) return update(input, ...rest);
      seen.refused += 1;
      return Effect.die(new Error("The move was not saved."));
    },
  });
  return seen;
}

for (const failure of ["limit", "credits"] as const)
  await check(`a failed model move after ${failure} is tried again`, async (app) => {
    const agent = await app.agent("Retry");
    world.fails.set(CODEX, failure);
    const moves = refuseMoves(app, 2);
    const channel = await app.channel(agent, [agent], "case:retry", agent);
    await waitInTime("the work to be done", () => app.completed(channel), 30 * 60_000);
    assert.equal(moves.refused, 2);
    assert.deepEqual(app.errors("usage_limit_switch_failed"), [], "The user gets no error for a move that worked.");
    assert.deepEqual(world.steps, ["retry:first", "retry:last"]);
    return { models: workModels() };
  });

for (const failure of ["limit", "credits"] as const)
  await check(`a model move after ${failure} that always fails has a limit of tries`, async (app) => {
    const agent = await app.agent("Retry");
    world.fails.set(CODEX, failure);
    if (failure === "limit") {
      world.used.codex = 100;
      world.resetsAt = inHours(24);
    }
    const moves = refuseMoves(app, 10_000);
    const channel = await app.channel(agent, [agent], "case:retry", agent);
    await waitFor("the model to fail", () => world.turns.length >= 1);
    await passTime(3 * 60 * 60_000);
    assert.ok(moves.refused >= 3 && moves.refused <= 45, `The moves have a limit: ${moves.refused} in three hours.`);
    assert.ok(app.tasks(channel).every((task) => ["queued", "running", "waiting"].includes(task.state)));
    // Three hours have at most six waits. Each wait gives the spent model two turns: one before the move, one after it failed.
    assert.ok(world.turns.length <= 12, `The spent model gets few turns: ${world.turns.length}.`);
    world.fails.clear();
    world.used.codex = 10;
    await waitInTime("the work to go on", () => app.completed(channel), 3 * 60 * 60_000);
    assert.deepEqual(world.steps, ["retry:first", "retry:last"]);
    return { moves: moves.refused, turns: world.turns.length };
  });

await check("a failed session start after a model move is tried again", async (app) => {
  const agent = await app.agent("Retry");
  world.fails.set(CODEX, "credits");
  world.refuseThreads.claude = 1;
  const channel = await app.channel(agent, [agent], "case:retry", agent);
  await waitInTime("the work to be done", () => app.completed(channel), 30 * 60_000);
  assert.deepEqual(world.steps, ["retry:first", "retry:last"]);
  return { models: workModels() };
});

await check("a session start that always fails after a model move has a limit of tries", async (app) => {
  const agent = await app.agent("Retry");
  world.fails.set(CODEX, "credits");
  world.refuseThreads.claude = 10_000;
  const channel = await app.channel(agent, [agent], "case:retry", agent);
  await waitInTime("the error", () => app.tasks(channel).some((task) => task.state === "failed"), 60 * 60_000);
  assert.ok(world.refusedStarts <= 5, `The starts have a limit: ${world.refusedStarts}.`);
  return { starts: world.refusedStarts, states: app.states(channel) };
});

for (const [failure, refusal] of [
  ["credits", "402 Payment required: insufficient credits."],
  ["overload", "503 Service unavailable. The model is overloaded."],
] as const)
  await check(`one model alone: ${failure} at the start of channel work waits, then goes on`, async (app) => {
    const agent = await app.agent("Start", "alone");
    world.refusal = refusal;
    world.refuseThreads.codex = 2;
    const channel = await app.channel(agent, [agent], "case:start", agent);
    await waitInTime("the work to go on", () => app.completed(channel), 3 * 60 * 60_000);
    assert.equal(world.refusedStarts, 2);
    assert.deepEqual(world.steps, ["start:first", "start:last"]);
  });

for (const models of ["profile", "backups"] as const)
  for (const failure of ["limit", "credits"] as const)
    await check(`${models}: work that waits after ${failure} goes on after a restart`, async (app) => {
      const agent = await app.agent("Restart", models);
      world.fails.set(CODEX, failure);
      world.fails.set(CLAUDE, failure);
      world.used = { codex: 100, claude: 100 };
      world.resetsAt = inHours(1);
      const channel = await app.channel(agent, [agent], "case:restart", agent);
      await waitFor("a model to fail", () => world.turns.length >= 1);
      await pause(1_000);
      await app.restart();
      await pause(1_000);
      assert.ok(
        app.tasks(channel).every((task) => ["queued", "running", "waiting"].includes(task.state)),
        `The work waits after the restart: ${app.states(channel).join(", ")}`,
      );
      world.fails.clear();
      world.used = { codex: 10, claude: 10 };
      await waitInTime("the work to go on", () => app.completed(channel), 3 * 60 * 60_000);
      assert.equal(world.steps.filter((step) => step === "restart:last").length, 1);
      return { models: workModels(), steps: world.steps };
    });

await check("a request that the user stops while it waits does not start again", async (app) => {
  const agent = await app.agent("Stopped");
  world.fails.set(CODEX, "limit");
  world.fails.set(CLAUDE, "limit");
  world.used = { codex: 100, claude: 100 };
  world.resetsAt = inHours(1);
  const channel = await app.channel(agent, [agent], "case:stopped", agent);
  await waitFor("a model to fail", () => world.turns.length >= 1);
  await pause(1_000);
  await runCauseEffect(
    app.app.service.channels.command(
      {
        channelId: channel,
        operationId: randomUUID(),
        type: "stop",
        taskId: app.tasks(channel)[0]?.id ?? "",
        recipientAgentId: null,
      },
      AUTHOR,
    ),
  );
  const turns = world.turns.length;
  world.fails.clear();
  world.used = { codex: 10, claude: 10 };
  await passTime(2 * 60 * 60_000);
  assert.equal(world.turns.length, turns, "No turn starts after the stop.");
  assert.ok(app.tasks(channel).every((task) => ["cancelled", "paused"].includes(task.state)));
  return { states: app.states(channel) };
});

await check("an error that is not a limit still stops channel work", async (app) => {
  const agent = await app.agent("Other", "alone");
  world.fails.set(CODEX, "other");
  const channel = await app.channel(agent, [agent], "case:other", agent);
  await waitFor("the work to stop", () => app.tasks(channel).some((task) => task.state === "failed"));
  await passTime(30 * 60_000);
  assert.equal(world.turns.length, 1, "The work is not tried again.");
  return { states: app.states(channel) };
});

report.passed = report.cases.length > 0 && report.cases.every((entry) => entry.passed);
mkdirSync(OUT, { recursive: true });
const reportFile = join(OUT, partCount > 1 ? `report-${partIndex}.json` : "report.json");
writeFileSync(reportFile, `${JSON.stringify(report, null, 2)}\n`);
// A provider file can stay open for a moment on Windows. The run must end also then.
await Promise.race([rm(root, { recursive: true, force: true }).catch(() => undefined), pause(5_000)]);
for (const entry of report.cases)
  process.stdout.write(
    `${entry.passed ? "ok  " : "FAIL"} ${entry.name}${entry.error ? `\n       ${entry.error}` : ""}\n`,
  );
process.stdout.write(
  `${report.passed ? "PASS" : "FAIL"} ${report.cases.filter((entry) => entry.passed).length}/${report.cases.length} ${reportFile}\n`,
);
process.exit(report.passed ? 0 : 1);
