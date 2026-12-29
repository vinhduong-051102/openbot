import assert from "node:assert/strict";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { NO_GOOGLE_APP_CALLS } from "@openbot/contracts/google-apps-usage";
import {
  AGENT_PROVIDERS,
  type AgentDefaults,
  type AgentEvent,
  type AgentMemoryLimit,
  type AgentSkillLimit,
  type AgentSummary,
  type BusyMessageMode,
  type ContextCompactionSize,
  DEFAULT_AGENT_DEFAULTS,
  DEFAULT_MACHINE_ALERT_SETTINGS,
  DEFAULT_MEDIA_APPROVAL_CREDITS_SETTING,
  type HostTurnLimitsInput,
  type MachineAlertSettings,
  type MediaApprovalCreditsSetting,
  type MemoryReviewInterval,
  type PromptCacheTtl,
  type ResponseStyle,
  type ServerNotificationLevel,
  type SkillLearningMode,
  type ThreadModelChoice,
  type UpdateHostIdentityInput,
  WORKFLOW_UNLINKED_CONNECTION,
} from "@openbot/contracts/ipc";
import { isAgentTaskListed } from "@openbot/team-client/agent-tasks";
import { copiedTransferUpload } from "@openbot/team-client/team-api-requests";
import { Effect } from "effect";
import { strToU8, unzipSync, zipSync } from "fflate";
import type { GoogleAppsState } from "../src/main/google-apps-allowance";
import { readJsonLines } from "./complete-lines";
import { fakeCodexProgram } from "./provider-fakes/codex-app-server";
import { idleAgentBrowser } from "./provider-fakes/host";
import { waitFor } from "./wait-for";

const OUT = resolve(import.meta.dirname, "../.openbot-build/instance-transfer-everything-e2e");
const root = await mkdtemp(join(tmpdir(), "openbot-transfer-everything-"));
const fakeCodexScript = join(root, "codex");
// Windows cannot start a script with a shebang line, so a launcher runs it there.
const fakeCodex = process.platform === "win32" ? `${fakeCodexScript}.cmd` : fakeCodexScript;
const fakeLog = join(root, "codex.jsonl");
const signedOutFlag = join(root, "codex-signed-out");
const heldAccountFlag = join(root, "codex-holds-account");
const waitingModelFlag = join(root, "codex-lists-waiting-model");
const home = join(root, "home");

process.env.HOME = home;
process.env.CODEX_HOME = join(home, ".codex");
process.env.OPENBOT_CODEX_PATH = fakeCodex;
mkdirSync(home, { recursive: true });

const { sessionGitHubFixture } = await import("./session-github-fixture");
const { SessionConnection } = await import("../src/main/session-connection");
const { SessionSync, sessionBoot } = await import("../src/main/session-sync");
const { ModelProfileStore } = await import("../src/backend/agent/model-profile-store");
const { AgentService } = await import("../src/backend/agent-service");
const { AgentStore } = await import("../src/backend/agent-store");
const { runCauseEffect } = await import("../src/backend/effect-boundary");
const { MailboxStore } = await import("../src/backend/mailbox-store");
const { OpenBotDatabase } = await import("../src/backend/openbot-database");
const { HISTORY_IMPORTED_EVENT } = await import("../src/backend/agent-history-transfer");
const { InstanceTransferService } = await import("../src/main/instance-transfer-service");
const { FREE_SPACE_MARGIN_BYTES } = await import("../src/main/instance-transfer-chunks");
type MemberPreferences<Id> = import("../src/main/instance-transfer-service").MemberPreferences<Id>;
const { INSTANCE_TRANSFER_MANIFEST } = await import("../src/main/instance-transfer-manifest");
const { LocalSkillLibrary } = await import("../src/main/local-skill-library");
const { WorkflowStore } = await import("../src/backend/workflows/workflow-store");
const { workflowScheduleDueAt } = await import("../src/backend/workflows/workflow-triggers");
const { telegramTriggerMatches } = await import("../src/backend/workflows/telegram-matching");
const { HostEventsService } = await import("../src/main/host-events-service");
const { SidebarLayoutStore } = await import("../src/backend/sidebar-layout-store");

const HISTORY_MARK = "the blue notebook is on the second shelf";
const SIDE_THREAD_MODEL: ThreadModelChoice = { provider: "codex", model: "gpt-6-luna", reasoningEffort: "low" };

const WAITING_MODEL = "gpt-6.2-sol";

const FAKE_CODEX = fakeCodexProgram({
  logPath: fakeLog,
  cases: `
    case "account/read":
      if (require("node:fs").existsSync(${JSON.stringify(heldAccountFlag)})) return setTimeout(() => answer(message), 25);
      return reply(message, require("node:fs").existsSync(${JSON.stringify(signedOutFlag)}) ? { account: null, requiresOpenaiAuth: true } : { account: { type: "chatgpt", email: "codex@example.com" } });
    case "model/list": return reply(message, { data: ["gpt-6-luna", ...(require("node:fs").existsSync(${JSON.stringify(waitingModelFlag)}) ? ["${WAITING_MODEL}"] : [])].map((model) => ({ model, displayName: model, supportedReasoningEfforts: ["low", "medium"].map((reasoningEffort) => ({ reasoningEffort })) })) });
    case "thread/start":
      log({ method: "thread/start", params });
      return reply(message, { thread: { id: "thread-" + process.pid + "-" + (++threads), turns: [] } });
    case "turn/start": {
      log({ method: "turn/start", params });
      const turnId = startTurn(message, "turn-" + process.pid + "-" + (++turns));
      return setTimeout(() => finish(params.threadId, turnId), 20);
    }`,
});

const report: {
  checks: { name: string; passed: boolean; detail?: string }[];
  exportWarnings?: string[];
  importWarnings?: string[];
  archiveEntries?: number;
  passed: boolean;
  error?: string;
} = { checks: [], passed: false };

function pass(name: string, condition: boolean, detail?: string) {
  report.checks.push({ name, passed: condition, ...(detail ? { detail } : {}) });
  assert.ok(condition, detail ? `${name}: ${detail}` : name);
}

const codexLog = () => readJsonLines<{ method: string; params: unknown }>(fakeLog);

function profile(name: string, disk?: { freeBytes: number; dataBytes?: number }) {
  const userData = join(root, name, "user-data");
  const profileHome = join(root, name, "home");
  mkdirSync(profileHome, { recursive: true });
  const database = new OpenBotDatabase(userData);
  const store = new AgentStore(userData, profileHome, database);
  const mailbox = new MailboxStore(userData, store.sharedRoot, store.database);
  const profiles = new ModelProfileStore(join(userData, "model-profiles.json"));
  const agents = new AgentService({
    modelProfiles: profiles,
    store,
    mailbox,
    browser: idleAgentBrowser,
    preferredProvider: "codex",
    offProviders: AGENT_PROVIDERS.filter((provider) => provider !== "codex"),
    timezone: () => "UTC",
  });
  const library = new LocalSkillLibrary(join(userData, "local-skills"), () => agents.listAgents());
  const workflows = new WorkflowStore({ database, nextDueAt: workflowScheduleDueAt(() => "UTC") });
  const events = new HostEventsService({
    routines: agents.routineRecords,
    cipher: {
      encrypt: (value) => Buffer.from(`sealed:${Buffer.from(value).toString("base64")}`),
      decrypt: (value) => Buffer.from(value.toString().slice("sealed:".length), "base64").toString(),
    },
    relay: {
      connected: () => true,
      setEnabled: () => {},
      setAccountActive: () => {},
      refresh: () => {},
      ensureHost: () => Effect.void,
      removed: () => false,
      connectAgain: () => Effect.void,
      registerRoute: (routeId) => Effect.succeed(`https://signal.example.test/v1/webhooks/${routeId}`),
      revokeRoute: () => Effect.void,
    },
    accountPrincipal: () => "account-1",
  });
  const sidebar = new SidebarLayoutStore(join(userData, "sidebar-layout.json"));
  const positions = new Map<string, { nodeKey: string; x: number; y: number }[]>();
  const pins = new Set<string>();
  const folderPins = new Set<string>();
  const levels = new Map<string, "all" | "needs-me" | "nothing">();
  const approvals = new Map<string, boolean>();
  const serverPreferences: {
    timezone: string | null;
    personality: { responseStyle: ResponseStyle };
    sharedInstructions: { enabled: boolean; aboutUser: string; rules: string };
    busyMessageMode: { mode: BusyMessageMode };
    agentDefaults: AgentDefaults;
    memoryLimit: { limit: AgentMemoryLimit };
    skillLimit: { limit: AgentSkillLimit };
    memoryReview: { interval: MemoryReviewInterval };
    skillLearning: { mode: SkillLearningMode };
    promptCacheTtl: PromptCacheTtl;
    ownerNotificationLevel: ServerNotificationLevel | null;
    browsingMemory: { enabled: boolean };
    claudeUserSetup: boolean;
    cacheExpiryCompaction: boolean;
    backgroundCompaction: boolean;
    appStudio: boolean;
    promptSuggestions: boolean;
    mediaApprovalCredits: MediaApprovalCreditsSetting;
    claudeCompactWindow: number | null;
    contextCompactionSizes: ContextCompactionSize[];
    machineAlerts: MachineAlertSettings;
    modelVisibility: { provider: string; hidden: string[] }[];
    turnLimits: HostTurnLimitsInput;
    googleAppsUsage: GoogleAppsState;
  } = {
    timezone: null,
    personality: { responseStyle: "natural" },
    sharedInstructions: { enabled: false, aboutUser: "", rules: "" },
    busyMessageMode: { mode: "queue" },
    agentDefaults: DEFAULT_AGENT_DEFAULTS,
    memoryLimit: { limit: 128 },
    skillLimit: { limit: 128 },
    memoryReview: { interval: 0 },
    skillLearning: { mode: "automatic" },
    promptCacheTtl: "5m",
    ownerNotificationLevel: null,
    browsingMemory: { enabled: true },
    claudeUserSetup: false,
    cacheExpiryCompaction: true,
    backgroundCompaction: false,
    appStudio: true,
    promptSuggestions: true,
    mediaApprovalCredits: DEFAULT_MEDIA_APPROVAL_CREDITS_SETTING,
    claudeCompactWindow: null,
    contextCompactionSizes: [],
    machineAlerts: DEFAULT_MACHINE_ALERT_SETTINGS,
    modelVisibility: [],
    turnLimits: { turnLimit: null, agentTaskLimit: null },
    googleAppsUsage: { month: "2026-12", calls: NO_GOOGLE_APP_CALLS, paidCredits: 0, limitCredits: 500 },
  };
  const identity: {
    name: string;
    logo: { path: string; mimeType: "image/png" } | null;
    saved: UpdateHostIdentityInput[];
  } = {
    name: `Newsroom ${name}`,
    logo: null,
    saved: [],
  };
  const members = new Map<string, MemberPreferences<string>>();
  const preference = <K extends keyof typeof serverPreferences>(key: K) => ({
    get: () => serverPreferences[key],
    set: (value: (typeof serverPreferences)[K]) =>
      Effect.sync(() => {
        serverPreferences[key] = value;
      }),
  });
  const transfer = new InstanceTransferService({
    profiles,
    agents,
    userDataPath: userData,
    uploadDirectory: join(userData, "instance-transfer-uploads"),
    ...(disk
      ? {
          importDisk: (path: string) =>
            Effect.succeed(
              path === userData && disk.dataBytes !== undefined
                ? { device: 1, freeBytes: disk.dataBytes }
                : { device: 0, freeBytes: disk.freeBytes },
            ),
        }
      : {}),
    skills: { library: () => library, installLocal: () => Effect.void, restoreCatalogSkill: () => Effect.void },
    sharedSkills: {
      list: () =>
        library.listWithUnreadable().pipe(
          Effect.map(({ skills, unreadable }) => ({
            skills: skills.map(({ id, slug, name, version }) => ({ id, slug, name, version })),
            unreadable: unreadable.map(({ skillId }) => skillId),
          })),
        ),
      assigned: () => Effect.succeed(new Set<string>()),
      bundle: (id, version) => library.bundle(id, version),
      add: (bytes) => library.createFromBundle(bytes),
    },
    sharedRoot: store.sharedRoot,
    channelActor: () => ({ id: "local", name: "You" }),
    webhookRoutines: {
      list: (owner) => events.listRoutines({ owner }),
      save: (input) => events.saveRoutine(input),
    },
    preferences: {
      notificationLevel: (agentId) => levels.get(agentId) ?? null,
      setNotificationLevel: (agentId, level) => Effect.sync(() => levels.set(agentId, level)),
      pinned: (agentId) => pins.has(agentId),
      pin: (agentId) => Effect.sync(() => pins.add(agentId)),
      folderPinned: (agentId) => folderPins.has(agentId),
      folderPin: (agentId) => Effect.sync(() => folderPins.add(agentId)),
      autoApproves: (agentId) => approvals.get(agentId) ?? true,
      setAutoApprove: (agentId, value) => Effect.sync(() => approvals.set(agentId, value)),
      apiKeyNames: () => Effect.succeed(["WEATHER_API_KEY"]),
    },
    serverPreferences: {
      timezone: preference("timezone"),
      personality: preference("personality"),
      sharedInstructions: preference("sharedInstructions"),
      busyMessageMode: preference("busyMessageMode"),
      agentDefaults: preference("agentDefaults"),
      memoryLimit: preference("memoryLimit"),
      skillLimit: preference("skillLimit"),
      memoryReview: preference("memoryReview"),
      skillLearning: preference("skillLearning"),
      promptCacheTtl: preference("promptCacheTtl"),
      ownerNotificationLevel: preference("ownerNotificationLevel"),
      browsingMemory: preference("browsingMemory"),
      claudeUserSetup: preference("claudeUserSetup"),
      cacheExpiryCompaction: preference("cacheExpiryCompaction"),
      backgroundCompaction: preference("backgroundCompaction"),
      appStudio: preference("appStudio"),
      promptSuggestions: preference("promptSuggestions"),
      mediaApprovalCredits: preference("mediaApprovalCredits"),
      claudeCompactWindow: preference("claudeCompactWindow"),
      contextCompactionSizes: preference("contextCompactionSizes"),
      machineAlerts: preference("machineAlerts"),
      modelVisibility: preference("modelVisibility"),
      turnLimits: preference("turnLimits"),
      googleAppsUsage: preference("googleAppsUsage"),
    },
    memberPreferences: {
      read: () => [...members.values()],
      apply: (preferences) =>
        Effect.sync(() => {
          const member = members.get(preferences.accountId);
          if (!member) return false;
          members.set(preferences.accountId, {
            ...member,
            server: preferences.server,
            agents: [...member.agents, ...preferences.agents],
            pins: [...member.pins, ...preferences.pins],
            folderPins: [...member.folderPins, ...preferences.folderPins],
          });
          return true;
        }),
    },
    serverIdentity: {
      read: () => ({ name: identity.name, logo: identity.logo }),
      save: (input) =>
        Effect.sync(() => {
          identity.saved.push(input);
          if (input.serverName) identity.name = input.serverName;
        }),
    },
    appVersion: "e2e",
    timezone: () => "UTC",
    settings: {
      mcpServers: () => [],
      saveMcpServer: () => Effect.void,
      customProviders: () => [],
      saveCustomProvider: () => Effect.void,
      customAgents: () => Effect.succeed([]),
      providersOff: () => AGENT_PROVIDERS.filter((provider) => provider !== "codex"),
      sidebar: () => sidebar.getSnapshot(),
      mutateSidebar: (action) => sidebar.mutate(action, agents.sidebarChatIds()),
      routineFlowLinks: () => Effect.succeed([]),
      connectRoutineFlow: () => Effect.die("The check has no routine flows."),
      routineFlowPositions: (agentId) => Effect.succeed(positions.get(agentId) ?? []),
      saveRoutineFlowPosition: (input) =>
        Effect.sync(() =>
          positions.set(input.agentId, [
            ...(positions.get(input.agentId) ?? []),
            { nodeKey: input.nodeKey, x: input.x, y: input.y },
          ]),
        ),
      workflows: {
        workflows: () =>
          Effect.sync(() =>
            workflows.listWithGraphs().map(({ summary, graph, needsNewerApp }) => ({
              title: summary.title,
              graph,
              ...(needsNewerApp ? { needsNewerApp } : {}),
            })),
          ),
        createWorkflow: (input) => Effect.try(() => workflows.create(input, new Date(), "saved")),
      },
      signedInProviders: () => [],
    },
  });
  return {
    profiles,
    database,
    store,
    mailbox,
    agents,
    transfer,
    pins,
    folderPins,
    levels,
    approvals,
    workflows,
    events,
    positions,
    serverPreferences,
    identity,
    library,
    members,
    sidebar,
  };
}

function idle(agents: InstanceType<typeof AgentService>, agentId: string) {
  return waitFor("the turn to end", () =>
    agents
      .listQueue(agentId)
      .deliveries.every((delivery) => !["queued", "starting", "running"].includes(delivery.status)),
  );
}

type FolderView = { color?: string; icon?: string; parent?: string };

// Folders by lower-case name, with the look and the parent name of each.
function folderViews(owner: ReturnType<typeof profile>): Record<string, FolderView> {
  const { sections } = owner.sidebar.getSnapshot();
  return Object.fromEntries(
    sections
      .map(({ name, color, icon, parentId }) => {
        const parent = sections.find((candidate) => candidate.id === parentId)?.name.toLowerCase();
        return [name.toLowerCase(), { color, icon, parent }] as const;
      })
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([name, view]) => [name, JSON.parse(JSON.stringify(view))]),
  );
}

type FileSection = { name: string; color?: unknown; icon?: unknown; parent?: string };

// The look of folders travels in the export file and fills only blanks on import.
async function checkFolderStyles(origin: ReturnType<typeof profile>, agentIds: string[]) {
  const { unzipSync, zipSync } = await import("fflate");
  const [nightAgent, reviewAgent, plainAgent] = agentIds;
  assert.ok(nightAgent && reviewAgent && plainAgent, "The folder check needs three agents.");
  await runCauseEffect(origin.sidebar.initialize());
  const mutate = (owner: ReturnType<typeof profile>, action: Parameters<typeof owner.sidebar.mutate>[0]) =>
    runCauseEffect(owner.sidebar.mutate(action, owner.agents.sidebarChatIds()));
  const folder = async (owner: ReturnType<typeof profile>, name: string, parent?: string) => {
    const parentId = owner.sidebar.getSnapshot().sections.find((section) => section.name === parent)?.id;
    const layout = await mutate(owner, { type: "create", name, ...(parentId ? { parentId } : {}) });
    const made = layout.sections.find((section) => section.name === name);
    assert.ok(made, `The folder ${name} was not made.`);
    return made.id;
  };
  const newsroom = await folder(origin, "Newsroom");
  const desk = await folder(origin, "Desk", "Newsroom");
  const night = await folder(origin, "Night", "Desk");
  const reviews = await folder(origin, "Reviews");
  const plain = await folder(origin, "Plain");
  await mutate(origin, { type: "set-style", sectionId: newsroom, color: "blue", icon: "briefcase" });
  await mutate(origin, { type: "set-style", sectionId: desk, color: "pink", icon: "code" });
  await mutate(origin, { type: "set-style", sectionId: night, color: "teal", icon: "zap" });
  await mutate(origin, { type: "set-style", sectionId: reviews, color: "red", icon: "bug" });
  await mutate(origin, { type: "assign", agentId: nightAgent, sectionId: night });
  await mutate(origin, { type: "assign", agentId: reviewAgent, sectionId: reviews });
  await mutate(origin, { type: "assign", agentId: plainAgent, sectionId: plain });
  const expected = folderViews(origin);

  const styledFile = join(root, "styles.zip");
  await runCauseEffect(origin.transfer.exportTo(styledFile, { agentIds, includeFiles: false, includeSettings: true }));
  const styled = unzipSync(new Uint8Array(await readFile(styledFile)));
  const readManifest = (): { settings: { sidebarSections: FileSection[] } } =>
    JSON.parse(new TextDecoder().decode(styled[INSTANCE_TRANSFER_MANIFEST]));
  const fileSections = readManifest().settings.sidebarSections;
  const inFile = (name: string) => fileSections.find((section) => section.name === name);
  pass(
    "folder styles: the file has the color and icon of each folder, nested ones too",
    inFile("Newsroom")?.color === "blue" &&
      inFile("Desk")?.icon === "code" &&
      inFile("Night")?.color === "teal" &&
      inFile("Night")?.parent === "Desk" &&
      inFile("Reviews")?.icon === "bug",
    JSON.stringify(fileSections),
  );
  const plainInFile = inFile("Plain");
  pass(
    "folder styles: a folder without a look has no color or icon field in the file",
    plainInFile !== undefined && !("color" in plainInFile) && !("icon" in plainInFile),
    JSON.stringify(plainInFile),
  );
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(OUT, "styled-manifest.json"), `${new TextDecoder().decode(styled[INSTANCE_TRANSFER_MANIFEST])}\n`);

  // A copy of the styled file with its folder entries changed.
  const variant = async (name: string, change: (section: FileSection) => void) => {
    const manifest = readManifest();
    manifest.settings.sidebarSections.forEach(change);
    const path = join(root, `${name}.zip`);
    await writeFile(
      path,
      zipSync({ ...styled, [INSTANCE_TRANSFER_MANIFEST]: new TextEncoder().encode(JSON.stringify(manifest)) }),
    );
    return path;
  };
  const load = async (owner: ReturnType<typeof profile>, path: string) => {
    const preview = await runCauseEffect(owner.transfer.stage(path));
    return runCauseEffect(
      owner.transfer.apply({
        token: preview.token,
        keys: preview.agents.map((agent) => agent.key),
        includeSettings: true,
      }),
    );
  };
  const fresh = async (name: string) => {
    const owner = profile(name);
    await runCauseEffect(owner.agents.initialize());
    await runCauseEffect(owner.sidebar.initialize());
    return owner;
  };
  const skippedFolder = (warnings: readonly string[]) =>
    warnings.filter((warning) => /Newsroom|Desk|Night|Reviews|Plain/.test(warning));

  const imported = await fresh("styles-new");
  const importedResult = await load(imported, styledFile);
  pass(
    "folder styles: an import keeps each color, icon and parent",
    JSON.stringify(folderViews(imported)) === JSON.stringify(expected) &&
      skippedFolder(importedResult.warnings).length === 0,
    JSON.stringify({ folders: folderViews(imported), warnings: importedResult.warnings }),
  );
  const reread = new SidebarLayoutStore(join(root, "styles-new", "user-data", "sidebar-layout.json"));
  await runCauseEffect(reread.initialize());
  pass(
    "folder styles: the imported look is saved on disk",
    JSON.stringify(reread.getSnapshot().sections) === JSON.stringify(imported.sidebar.getSnapshot().sections),
  );

  const old = await fresh("styles-old");
  const oldResult = await load(
    old,
    await variant("styles-old-file", (section) => {
      delete section.color;
      delete section.icon;
    }),
  );
  const unstyled = Object.fromEntries(
    Object.entries(expected).map(([name, view]) => [name, view.parent ? { parent: view.parent } : {}]),
  );
  pass(
    "folder styles: a file from an older app imports the folders without a look and without a warning",
    JSON.stringify(folderViews(old)) === JSON.stringify(unstyled) && skippedFolder(oldResult.warnings).length === 0,
    JSON.stringify({ folders: folderViews(old), warnings: oldResult.warnings }),
  );

  const merged = await fresh("styles-merge");
  const keptColor = await folder(merged, "newsroom");
  const keptBoth = await folder(merged, "Reviews");
  await mutate(merged, { type: "set-style", sectionId: keptColor, color: "green" });
  await mutate(merged, { type: "set-style", sectionId: keptBoth, color: "amber", icon: "star" });
  const mergedResult = await load(merged, styledFile);
  const after = folderViews(merged);
  pass(
    "folder styles: a folder with the same name keeps its own color and gets only the missing icon",
    after.newsroom?.color === "green" && after.newsroom.icon === "briefcase",
    JSON.stringify(after.newsroom),
  );
  pass(
    "folder styles: a folder with the same name and a full look keeps it",
    after.reviews?.color === "amber" && after.reviews.icon === "star",
    JSON.stringify(after.reviews),
  );
  pass(
    "folder styles: a same name makes no second folder, keeps its spelling and takes new children",
    merged.sidebar.getSnapshot().sections.length === 5 &&
      merged.sidebar.getSnapshot().sections.some((section) => section.name === "newsroom") &&
      after.desk?.parent === "newsroom" &&
      after.night?.color === "teal" &&
      skippedFolder(mergedResult.warnings).length === 0,
    JSON.stringify(after),
  );

  const bad: Record<string, { color?: unknown; icon?: unknown }> = {
    Newsroom: { color: "chartreuse", icon: "rocket" },
    Desk: { color: 42, icon: ["code"] },
    Night: { color: null, icon: { name: "zap" } },
    Reviews: { color: "red", icon: "folder" },
    Plain: { color: "", icon: "BUG" },
  };
  const invalid = await fresh("styles-invalid");
  const invalidResult = await load(
    invalid,
    await variant("styles-invalid-file", (section) => Object.assign(section, bad[section.name])),
  );
  pass(
    "folder styles: values that this app does not know are dropped and the folders still import",
    JSON.stringify(folderViews(invalid)) === JSON.stringify({ ...unstyled, reviews: { color: "red" } }) &&
      skippedFolder(invalidResult.warnings).length === 0 &&
      invalid.agents.listAgents().length === agentIds.length,
    JSON.stringify({ folders: folderViews(invalid), warnings: invalidResult.warnings }),
  );

  const againFile = join(root, "styles-again.zip");
  await runCauseEffect(
    imported.transfer.exportTo(againFile, {
      agentIds: imported.agents.listAgents().map((agent) => agent.id),
      includeFiles: false,
      includeSettings: true,
    }),
  );
  const third = await fresh("styles-third");
  await load(third, againFile);
  pass(
    "folder styles: a second export and import keeps the same look",
    JSON.stringify(folderViews(third)) === JSON.stringify(expected),
    JSON.stringify(folderViews(third)),
  );
}

const sha = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex");

async function checkModelOfUnreadyProvider(archive: Record<string, Uint8Array>) {
  const { zipSync } = await import("fflate");
  const manifest: { agents: { name: string; provider: string; model: string; reasoningEffort: string }[] } = JSON.parse(
    new TextDecoder().decode(archive[INSTANCE_TRANSFER_MANIFEST]),
  );
  for (const agent of manifest.agents)
    Object.assign(agent, { provider: "codex", model: WAITING_MODEL, reasoningEffort: "low" });
  const file = join(root, "waiting-model.zip");
  await writeFile(
    file,
    zipSync({ ...archive, [INSTANCE_TRANSFER_MANIFEST]: new TextEncoder().encode(JSON.stringify(manifest)) }),
  );
  const providerState = (host: ReturnType<typeof profile>) =>
    host.agents.getStatus().providers?.find((provider) => provider.id === "codex")?.state;
  const imported = async (name: string, beforeImport?: (host: ReturnType<typeof profile>) => Promise<void>) => {
    const host = profile(name);
    await runCauseEffect(host.agents.initialize());
    await beforeImport?.(host);
    const preview = await runCauseEffect(host.transfer.stage(file));
    const result = await runCauseEffect(
      host.transfer.apply({
        token: preview.token,
        keys: preview.agents.filter((agent) => agent.name === "Writer").map((agent) => agent.key),
        includeSettings: false,
      }),
    );
    return { host, warnings: result.warnings.filter((warning) => warning.includes(WAITING_MODEL)) };
  };
  const choice = (host: ReturnType<typeof profile>) => {
    const writer = host.agents.listAgents().find((agent) => agent.name === "Writer");
    return writer && [writer.provider, writer.model, writer.reasoningEffort].join(" ");
  };
  const kept = `codex ${WAITING_MODEL} low`;

  const ready = await imported("model-not-offered");
  pass(
    "an agent whose ready provider does not offer the model starts on the default model with a warning",
    choice(ready.host)?.startsWith("codex gpt-6-luna") === true && ready.warnings.length === 1,
    JSON.stringify([choice(ready.host), ready.warnings]),
  );
  await runCauseEffect(ready.host.agents.stop());

  let check: Promise<unknown> = Promise.resolve();
  const checking = await imported("model-not-offered-during-check", async (host) => {
    writeFileSync(heldAccountFlag, "");
    check = runCauseEffect(host.agents.refreshProviders({ automatic: false }));
    await waitFor("the provider check", () => providerState(host) === "checking");
  });
  pass(
    "a check of a connected provider does not keep a model that the provider does not offer",
    providerState(checking.host) === "checking" &&
      choice(checking.host)?.startsWith("codex gpt-6-luna") === true &&
      checking.warnings.length === 1 &&
      checking.warnings[0]?.includes("Connect ChatGPT") === false,
    JSON.stringify([providerState(checking.host), choice(checking.host), checking.warnings]),
  );
  await rm(heldAccountFlag);
  await check;
  await runCauseEffect(checking.host.agents.stop());

  for (const offered of [true, false]) {
    const name = `model-waits-${offered ? "offered" : "not-offered"}`;
    writeFileSync(signedOutFlag, "");
    const { host, warnings } = await imported(name);
    pass(
      `${name}: an agent keeps its model and effort while its provider is signed out`,
      providerState(host) === "sign-in-required" &&
        choice(host) === kept &&
        warnings.length === 1 &&
        warnings[0]?.includes("Connect ChatGPT") === true,
      JSON.stringify([providerState(host), choice(host), warnings]),
    );
    await rm(signedOutFlag);
    if (offered) writeFileSync(waitingModelFlag, "");
    await runCauseEffect(host.agents.refreshProvider("codex"));
    await waitFor(`${name}: the sign-in`, () => providerState(host) === "available");
    await waitFor(`${name}: the model list`, () =>
      host.agents.listModels().some((model) => model.id === (offered ? WAITING_MODEL : "gpt-6-luna")),
    );
    if (!offered) await waitFor(`${name}: the move`, () => choice(host) !== kept);
    pass(
      `${name}: after the sign-in the agent ${offered ? "still has its model" : "moves to a model of the account"}`,
      offered ? choice(host) === kept : choice(host)?.startsWith("codex gpt-6-luna") === true,
      choice(host),
    );
    if (offered) {
      const writer = host.agents.listAgents().find((agent) => agent.name === "Writer");
      assert.ok(writer);
      const before = codexLog().length;
      await runCauseEffect(host.agents.sendMessage({ agentId: writer.id, text: "Where is the notebook?" }));
      await idle(host.agents, writer.id);
      pass(
        `${name}: the next turn runs on the kept model`,
        choice(host) === kept &&
          JSON.stringify(
            codexLog()
              .slice(before)
              .map(({ params }) => params),
          ).includes(`"model":"${WAITING_MODEL}"`),
      );
    }
    await runCauseEffect(host.agents.stop());
    await rm(waitingModelFlag, { force: true });
  }
}

async function checkIncompleteTransfer(file: string, archive: Record<string, Uint8Array>) {
  const entries = Object.entries(archive);
  const manifest = archive[INSTANCE_TRANSFER_MANIFEST];
  assert.ok(manifest);
  const expanded = entries.reduce((sum, [, bytes]) => sum + bytes.length, 0);
  const historyBytes = entries
    .filter(([name]) => /\/(?:history\/chat-|messages-)\d/u.test(name))
    .reduce((sum, [, bytes]) => sum + bytes.length, 0);
  const dataBytes = entries
    .filter(([name]) => !name.startsWith("shared/") && !/\/(?:files|workspace|skills)\//u.test(name))
    .reduce((sum, [, bytes]) => sum + bytes.length, 0);
  assert.ok(historyBytes > 0);
  const disk: { freeBytes: number; dataBytes?: number } = { freeBytes: FREE_SPACE_MARGIN_BYTES };
  const host = profile("limited", disk);
  await runCauseEffect(host.agents.initialize());
  const original = host.agents.listAgents().map((agent) => agent.id);
  const apply = async (path: string) => {
    const preview = await runCauseEffect(host.transfer.stage(path));
    return runCauseEffect(
      host.transfer.apply({
        token: preview.token,
        keys: preview.agents.map((agent) => agent.key),
        includeSettings: true,
        includeServerPreferences: true,
      }),
    );
  };
  const onlyManifest = join(root, "manifest-only.zip");
  await writeFile(onlyManifest, zipSync({ [INSTANCE_TRANSFER_MANIFEST]: manifest }));
  await assert.rejects(apply(onlyManifest), /not enough free disk space/);
  pass("the host checks space for agent records even without files", host.identity.saved.length === 0);
  disk.freeBytes += expanded + historyBytes;
  await assert.rejects(apply(file), /not enough free disk space/);
  disk.freeBytes = Number.MAX_SAFE_INTEGER;
  disk.dataBytes = FREE_SPACE_MARGIN_BYTES + dataBytes;
  await assert.rejects(apply(file), /not enough free disk space/);
  pass("the database disk must hold the event and the message", host.identity.saved.length === 0);
  assert.deepEqual(
    host.agents.listAgents().map((agent) => agent.id),
    original,
  );
  pass(
    "the host checks temporary space before it creates agents or changes settings",
    host.identity.saved.length === 0,
  );

  delete disk.dataBytes;
  disk.freeBytes = FREE_SPACE_MARGIN_BYTES + expanded * 2;
  const incomplete = join(root, "missing-files.zip");
  const kept = Object.entries(archive).filter(
    ([name]) => !name.includes("/history/files/") && !(name.startsWith("channels/") && name.includes("/files/")),
  );
  const largeFile = new Uint8Array(expanded * 2);
  await writeFile(
    incomplete,
    zipSync({
      ...Object.fromEntries(kept),
      "shared/keep-local.txt": largeFile,
      "shared/Transfers/old.txt": largeFile,
    }),
  );
  await assert.rejects(apply(incomplete), /not enough free disk space/);
  const localFile = join(host.store.sharedRoot, "keep-local.txt");
  mkdirSync(host.store.sharedRoot, { recursive: true });
  await writeFile(localFile, "local");
  const result = await apply(incomplete);
  pass(
    "the host excludes existing shared files and old transfer folders",
    (await readFile(localFile, "utf8")) === "local",
  );
  const writer = result.agents.find((agent) => agent.name === "Writer");
  const newsroom = host.agents.channels.store.list("local").find((channel) => channel.name === "Newsroom");
  assert.ok(writer && newsroom);
  const note = host.agents
    .readTransferHistory(writer.id)
    .flatMap((thread) => thread.messages)
    .find((message) => message.text === `Remember: ${HISTORY_MARK}.`);
  const layout = host.agents.channels.store
    .messages(newsroom.id)
    .find((entry) => entry.message.text === "Plan the front page.");
  pass(
    "the chat keeps the text and reports the missing file",
    Boolean(note && !note.attachments?.length) && result.warnings.some((warning) => warning.includes("shelf-note.txt")),
  );
  pass(
    "the channel keeps the text and reports the missing file",
    Boolean(layout && !layout.message.attachments?.length) &&
      result.warnings.some((warning) => warning.includes("front-page-layout.txt")),
  );
}

async function checkRoutineThreads() {
  const reader = "local";
  const source = profile("routine-source");
  await runCauseEffect(source.agents.initialize());
  const agent = await runCauseEffect(
    source.agents.createAgentProfile({
      name: "Reporter",
      description: "Reporter agent.",
      avatarSeed: "reporter",
      avatarHue: null,
    }),
  );
  const threadOf = async (name: string) => {
    const routine = source.agents.createRoutine({
      agentId: agent.id,
      name,
      instruction: "Write the report.",
      active: true,
      timezone: "UTC",
      schedule: { kind: "daily", time: "08:00" },
    });
    const run = await runCauseEffect(source.agents.testRoutine({ agentId: agent.id, routineId: routine.id }));
    await waitFor(`the run of ${name}`, () =>
      source.agents
        .listRoutineRuns({ agentId: agent.id, routineId: routine.id }, true)
        .find((item) => item.id === run.id && item.status === "succeeded"),
    );
    return waitFor(`the archived thread of ${name}`, () =>
      source.agents.listTasks(agent.id).tasks.find((task) => task.routineId === routine.id && task.state === "closed"),
    );
  };
  const opened = await threadOf("Opened report");
  source.agents.reopenTask({ agentId: agent.id, taskId: opened.id });
  source.agents.readTask(agent.id, opened.id, "chat", reader);
  await runCauseEffect(
    source.agents.sendMessage({ agentId: agent.id, taskId: opened.id, text: "Please add the weather." }),
  );
  await idle(source.agents, agent.id);
  const waiting = await threadOf("Waiting report");
  source.agents.reopenTask({ agentId: agent.id, taskId: waiting.id });
  await threadOf("Archived report");
  const stepDelivery = await runCauseEffect(
    source.agents.enqueueRoutineHandoff({
      run: {
        id: "workflow-run",
        routineId: "workflow-morning",
        routineName: "Morning workflow",
        scheduledFor: new Date().toISOString(),
      },
      agentId: agent.id,
      text: "Write the notes.",
      inThread: true,
      idempotencyKey: "workflow-step:notes",
    }),
  );
  await waitFor(
    "the workflow step",
    () => source.mailbox.getDelivery(stepDelivery)?.delivery.status === "completed" || undefined,
  );

  const listed = (host: ReturnType<typeof profile>, agentId: string) =>
    host.agents
      .tasksForReader(host.agents.listTasks(agentId), reader)
      .tasks.filter(isAgentTaskListed)
      .map((task) => `${task.title}:${task.state}`)
      .sort();
  const expectListed = (name: string, actual: string[], expected: string[]) =>
    pass(name, JSON.stringify(actual) === JSON.stringify(expected), JSON.stringify(actual));
  expectListed("source lists only the opened routine thread and the workflow step thread", listed(source, agent.id), [
    "Morning workflow:idle",
    "Opened report:idle",
  ]);

  const file = join(root, "routine-threads.zip");
  await runCauseEffect(
    source.transfer.exportTo(file, {
      agentIds: [agent.id],
      includeFiles: false,
      includeSettings: false,
      includeHistory: true,
    }),
  );
  const importInto = async (name: string, path: string) => {
    const host = profile(name);
    await runCauseEffect(host.agents.initialize());
    const preview = await runCauseEffect(host.transfer.stage(path));
    const result = await runCauseEffect(
      host.transfer.apply({
        token: preview.token,
        keys: preview.agents.map((item) => item.key),
        includeSettings: false,
      }),
    );
    const moved = result.agents[0];
    assert.ok(moved, `${name} has no imported agent.`);
    return { host, agentId: moved.id };
  };
  const target = await importInto("routine-target", file);
  pass(
    "each routine thread is imported",
    target.host.agents.listTasks(target.agentId).tasks.filter((task) => task.routineId).length === 3,
  );
  expectListed(
    "an imported routine thread keeps its place in or out of the list",
    listed(target.host, target.agentId),
    ["Morning workflow:closed", "Opened report:idle"],
  );
  const movedStep = target.host.agents
    .listTasks(target.agentId)
    .tasks.find((task) => task.title === "Morning workflow" && task.state === "closed");
  pass(
    "a workflow step thread moves to the archive with its messages, because the workflow gets a new ID",
    movedStep !== undefined &&
      !movedStep.routineId &&
      target.host.agents
        .readTransferHistory(target.agentId)
        .some((thread) => thread.title === "Morning workflow" && thread.archived && thread.messages.length > 0),
    JSON.stringify(movedStep),
  );
  await runCauseEffect(target.host.agents.stop());
  const restarted = profile("routine-target");
  await runCauseEffect(restarted.agents.initialize());
  expectListed("the opened routine thread stays in the list after a restart", listed(restarted, target.agentId), [
    "Morning workflow:closed",
    "Opened report:idle",
  ]);

  const entries = unzipSync(new Uint8Array(await readFile(file)));
  for (const [name, bytes] of Object.entries(entries)) {
    if (!name.endsWith("/history/index.json")) continue;
    const index: { threads: { listed?: boolean }[] } = JSON.parse(new TextDecoder().decode(bytes));
    for (const thread of index.threads) delete thread.listed;
    entries[name] = new TextEncoder().encode(JSON.stringify(index));
  }
  const olderFile = join(root, "routine-threads-older.zip");
  await writeFile(olderFile, zipSync(entries));
  const older = await importInto("routine-older-file", olderFile);
  expectListed(
    "a file from an older OpenBot lists each routine thread that is not archived",
    listed(older.host, older.agentId),
    ["Morning workflow:closed", "Opened report:idle", "Waiting report:idle"],
  );
}

type Host = ReturnType<typeof profile>;
interface SettingsServer {
  host: Host;
  sync: InstanceType<typeof SessionSync>;
  path: string;
  paused: () => boolean;
  opened: () => boolean;
}
type OpenSettingsServer = (name: string, state: string, fault?: (host: Host) => unknown) => Promise<SettingsServer>;

function firstAgent(host: Host) {
  const agent = host.agents.listAgents().find((item) => item.name === "Settings writer");
  assert.ok(agent);
  return agent;
}

function routineNamed(host: Host, name: string) {
  const routine = host.agents.listRoutines(firstAgent(host).id).find((item) => item.name === name);
  assert.ok(routine);
  return routine;
}

function reactedMessage(host: Host) {
  return host.agents.readTransferHistory(firstAgent(host).id)[0]?.messages.find((m) => m.reaction || m.reactions);
}

// One message and two file names look like they hold a secret. The list in brackets only looks like JSON.
const CODE_WITH_SECRET = 'const token = getToken(user); const a = ["x", y]; next();';
const LONG_CODE = `${"if (a[0]) { run(b[0]); }\n".repeat(9)}const tokens = [];\nThe last sentence stays.`;
const BROKEN_HEADERS = 'See {"headers":{"X-Tenant":"tenant-secret"},} and go on.';
const CUT_JSON =
  'Cut: {"items": [{"id": 1},\nSetup: {"headers":{"X-Key":"tenant-secret"}}\nconst tokens = [];\nThe last sentence stays.';
const TYPED_MASK = "The log already says [redacted] here.";
const isMaskNotice = (warning: string) => /hidden text in this backup: 5\./i.test(warning);
const isEarlierMaskNotice = (warning: string) => /continues a version with hidden text/i.test(warning);

async function fillSettingsWriter({ host, sync }: SettingsServer) {
  const agentId = firstAgent(host).id;
  host.serverPreferences.sharedInstructions = { enabled: true, aboutUser: "On A", rules: "Rules of A" };
  host.serverPreferences.memoryLimit = { limit: 64 };
  host.agents.createMemory({ agentId, text: "One fact" });
  const daily = { agentId, instruction: "Report.", timezone: "UTC" };
  host.agents.createRoutine({ ...daily, name: "On", active: true, schedule: { kind: "daily", time: "08:00" } });
  host.agents.createRoutine({ ...daily, name: "Off", active: false, schedule: { kind: "daily", time: "21:30" } });
  const { agentId: _agent, ...shared } = daily;
  const webhook = { kind: "webhook" as const, eventType: "news.breaking", filters: [] };
  const hidden = await runCauseEffect(
    host.agents.createAgentProfile({ name: "Stopped", avatarSeed: "tester", avatarHue: null, description: "Hidden." }),
  );
  for (const id of [agentId, hidden.id])
    await runCauseEffect(
      host.events.saveRoutine({
        ...shared,
        owner: { kind: "agent", id },
        name: "Hook",
        active: true,
        trigger: webhook,
      }),
    );
  host.agents.createRoutine({
    ...daily,
    agentId: hidden.id,
    name: "Stopped",
    active: true,
    schedule: { kind: "daily", time: "08:00" },
  });
  await runCauseEffect(host.agents.setAgentHidden({ agentId: hidden.id, hidden: true }));
  const channel = await runCauseEffect(
    host.agents.channels.command(
      {
        type: "save",
        operationId: randomUUID(),
        channelId: randomUUID(),
        draft: {
          name: "Settings room",
          title: "News",
          instructions: "Test",
          members: [{ agentId }, { agentId: hidden.id }],
          leadAgentId: agentId,
        },
      },
      { id: "local", name: "You" },
    ),
  );
  host.agents.createChannelRoutine({
    ...shared,
    channelId: channel.id,
    name: "Room routine",
    active: true,
    schedule: { kind: "daily", time: "17:00" },
  });
  await runCauseEffect(host.library.createFromBundle(await sharedSkill("Check the source.")));
  const profile = await runCauseEffect(
    host.profiles.create({
      name: "Settings models",
      entries: [
        { provider: "codex", model: "gpt-6-luna" },
        { provider: "codex", model: "gpt-6-sol" },
      ],
    }),
  );
  await runCauseEffect(host.agents.updateAgent({ agentId: hidden.id, modelProfileId: profile.id }));
  await writeFile(join(firstAgent(host).workspacePath, "owned.txt"), "Belongs to the writer");
  await runCauseEffect(
    host.agents.channels.command(
      {
        type: "send",
        operationId: randomUUID(),
        channelId: channel.id,
        text: "Hello room",
        recipientAgentId: agentId,
        replyToMessageId: null,
        attachmentDraftIds: [],
      },
      { id: "local", name: "You" },
    ),
  );
  await waitFor("an answer in the room", () =>
    host.agents.channels.store
      .messages(channel.id)
      .some((m) => m.author.kind === "agent" && m.message.status === "completed"),
  );
  const typedName = join(root, "contract-redacted-v2.pdf");
  await writeFile(typedName, "Attached");
  const typed = await runCauseEffect(host.mailbox.prepareAttachments([typedName]));
  for (const text of [LONG_CODE, BROKEN_HEADERS, CUT_JSON, TYPED_MASK]) {
    const attachmentDraftIds = text === TYPED_MASK ? typed.map((d) => d.id) : [];
    await runCauseEffect(host.agents.sendMessage({ agentId, text, attachmentDraftIds }));
    await idle(host.agents, agentId);
  }
  const file = join(root, "settings-note.txt");
  await writeFile(file, "Attached");
  const secretNames = ["sk-note token=abc.txt", "ghp_0123456789abcdef.txt"].map((name) => join(root, name));
  for (const path of secretNames) await writeFile(path, "Attached");
  const drafts = await runCauseEffect(host.mailbox.prepareAttachments([file, ...secretNames]));
  await runCauseEffect(
    host.agents.sendMessage({ agentId, text: CODE_WITH_SECRET, attachmentDraftIds: drafts.map((d) => d.id) }),
  );
  await idle(host.agents, agentId);
  const answer = host.agents.readTransferHistory(agentId)[0]?.messages.findLast((m) => m.author === "assistant");
  assert.ok(answer);
  await runCauseEffect(host.agents.setMessageReaction({ agentId, messageId: answer.id, emoji: "👍" }));
  await idle(host.agents, agentId);
  const sent = await sync.request({ action: "handoff" });
  assert.equal(sent.phase, "standby", JSON.stringify(sent));
  pass("the sender is told how many texts are hidden", sent.warnings.some(isMaskNotice), JSON.stringify(sent));
  return sent.versions[0]?.id ?? "";
}

async function checkKeptSettings(open: OpenSettingsServer, id: string) {
  const cases: [string, RegExp, (host: Host) => unknown, (host: Host) => unknown][] = [
    [
      "shared instructions",
      /unsent setting: Shared instructions/i,
      (host) => (host.serverPreferences.sharedInstructions = { enabled: true, aboutUser: "On B", rules: "Rules of B" }),
      (host) => host.serverPreferences.sharedInstructions,
    ],
    [
      "response style",
      /unsent setting: Response style/i,
      (host) => (host.serverPreferences.personality = { responseStyle: "classic" }),
      (host) => host.serverPreferences.personality,
    ],
    [
      "memory limit",
      /unsent setting: Memory limit/i,
      (host) => (host.serverPreferences.memoryLimit = { limit: 512 }),
      (host) => host.serverPreferences.memoryLimit,
    ],
  ];
  for (const [index, [name, notice, change, read]] of cases.entries()) {
    const { host, sync, path } = await open(`kept-${index}`, `kept-${index}`);
    change(host);
    const mine = JSON.stringify(read(host));
    const copies = join(path, "session-local-preferences");
    const checked = await sync.request({ action: "preview", id });
    pass(
      `unsent ${name} reported before import, with the place of the copy`,
      !checked.error &&
        checked.warnings.some((w) => notice.test(w)) &&
        checked.warnings.some((w) => w.includes(copies)) &&
        JSON.stringify(read(host)) === mine &&
        !host.agents.listAgents().length,
      JSON.stringify(checked),
    );
    const restored = await sync.request({ action: "restore", id });
    const saved = await Promise.all((await readdir(copies)).map((file) => readFile(join(copies, file), "utf8")));
    pass(
      `import keeps the unsent ${name} and leaves a copy`,
      restored.phase === "review" &&
        JSON.stringify(read(host)) === mine &&
        host.serverPreferences.timezone === "Europe/Warsaw" &&
        saved.some((text) => JSON.stringify(JSON.parse(text)).includes(mine)),
      JSON.stringify(restored),
    );
  }
}

async function checkMaskedText(open: OpenSettingsServer, id: string) {
  const { host, sync } = await open("masked", "masked");
  const checked = await sync.request({ action: "preview", id });
  pass(
    "the receiver sees the hidden texts before import",
    checked.warnings.some(isMaskNotice),
    JSON.stringify(checked),
  );
  const restored = await sync.request({ action: "restore", id });
  const messages = host.agents.readTransferHistory(firstAgent(host).id).flatMap((thread) => thread.messages);
  const question = messages.find((message) => message.text.startsWith("const token"));
  const names = question?.attachments?.map((file) => file.name).join();
  pass(
    "hidden file names keep their extension and do not block the import",
    restored.phase === "review" && names === "settings-note.txt,sk-note token=-redacted-.txt,-redacted-.txt",
    JSON.stringify({ restored, names }),
  );
  pass(
    "only the text that looks like a secret is hidden",
    question?.text.includes("getToken(user") === false && question.text.endsWith('const a = ["x", y]; next();'),
    question?.text,
  );
  const long = messages.find((message) => message.text.startsWith("if (a[0])"))?.text;
  pass(
    "a long text with many brackets and an empty list after a secret name does not change",
    long === LONG_CODE,
    long,
  );
  const cut = messages.find((message) => message.text.startsWith("Cut: "))?.text;
  pass(
    "a cut JSON text with a hidden block and code does not stop the import",
    cut === CUT_JSON.replace("tenant-secret", "[redacted]"),
    cut,
  );
  const broken = messages.find((message) => message.text.startsWith("See "))?.text;
  pass("only a broken block with a secret is hidden", broken === "See [redacted] and go on.", broken);
  const typed = messages.find((message) => message.text === TYPED_MASK);
  pass(
    "text and a file name that already had the mask do not change",
    typed?.attachments?.[0]?.name === "contract-redacted-v2.pdf",
    JSON.stringify(typed),
  );
  const again = await runCauseEffect(host.transfer.exportSession(join(root, "masked-again.zip")));
  pass(
    "the next backup hides nothing more",
    !again.warnings.some((w) => /hidden text/i.test(w)),
    again.warnings.join(),
  );

  const bare = await open("no-models", "no-models");
  bare.host.agents.listModels = () => [];
  const missing = await bare.sync.request({ action: "preview", id });
  pass(
    "a missing model is reported before import",
    ["Settings writer", "Stopped"].every((name) =>
      missing.warnings.some((w) => w.startsWith(`${name}: the model "gpt-6-luna" is not available`)),
    ) && !bare.host.agents.listAgents().length,
    JSON.stringify(missing),
  );
}

// The next server gets the text without its original, so it must hear about it too.
async function checkMaskedWayBack(open: OpenSettingsServer, id: string) {
  const { sync } = await open("onward", "onward");
  await sync.request({ action: "preview", id });
  await sync.request({ action: "restore", id });
  assert.equal((await sync.request({ action: "accept" })).phase, "active");
  const sent = await sync.request({ action: "handoff" });
  const next = await open("onward-next", "onward-next");
  const checked = await next.sync.request({ action: "preview", id: sent.versions[0]?.id ?? "" });
  pass(
    "a backup that continues one with hidden text says so without a new count",
    [sent, checked].every(
      ({ phase, warnings }) =>
        phase !== "failed" &&
        warnings.some(isEarlierMaskNotice) &&
        !warnings.some((w) => /in this backup: \d/i.test(w)),
    ),
    JSON.stringify({ sent, checked }),
  );
}

async function sharedSkill(text: string) {
  const { strToU8, zipSync } = await import("fflate");
  return zipSync({
    "SKILL.md": strToU8(`---\nname: Settings notes\ndescription: Take notes.\n---\n\n${text}\n`),
  });
}

// Changes one thing in a backup file and reads it again, so every fact of the comparison is checked
// without an importer that has to get it wrong.
async function checkInventoryFacts(host: Host) {
  const { strFromU8, strToU8, unzipSync, zipSync } = await import("fflate");
  const { changedAgentModels } = await import("../src/main/session-transfer");
  const path = join(root, "inventory.zip");
  await runCauseEffect(host.transfer.exportSession(path));
  const source = unzipSync(await readFile(path));
  const read = async (change?: (files: Record<string, string>) => void) => {
    const files = Object.fromEntries(Object.entries(source).map(([name, data]) => [name, strFromU8(data, true)]));
    change?.(files);
    const target = join(root, `inventory-${randomUUID()}.zip`);
    const data = Object.entries(files).map(([name, text]) => [name, strToU8(text, true)] as const);
    await writeFile(target, zipSync(Object.fromEntries(data), { level: 0 }));
    const info = await runCauseEffect(host.transfer.sessionPreview(target));
    await runCauseEffect(host.transfer.discard(info.preview.token));
    return info;
  };
  const replaceIn = (files: Record<string, string>, name: RegExp, from: string | RegExp, to: string) => {
    const found = Object.keys(files).filter((file) => name.test(file) && files[file]?.search(from) !== -1);
    assert.ok(found.length, `${name} has no ${from}`);
    for (const file of found) files[file] = files[file]?.replace(from, to) ?? "";
  };
  const manifest = JSON.parse(strFromU8(source[INSTANCE_TRANSFER_MANIFEST] ?? new Uint8Array()));
  const agentNamed = (from: typeof manifest, name: string) =>
    from.agents.find((agent: { name: string }) => agent.name === name);
  const writer: string = agentNamed(manifest, "Settings writer")?.key ?? "";
  const stopped: string = agentNamed(manifest, "Stopped")?.key ?? "";
  assert.ok(writer && stopped);
  const original = await read();
  assert.ok(original.inventory);
  const facts: [string, (files: Record<string, string>) => void][] = [
    [
      "the name of an attachment",
      (files) => replaceIn(files, /history\/index\.json$/, "settings-note.txt", "other.txt"),
    ],
    [
      "the agent that wrote a channel message",
      (files) => {
        let moved = 0;
        for (const name of Object.keys(files).filter((file) => /^channels\/.*messages-1\.json$/.test(file))) {
          const rows = JSON.parse(files[name] ?? "");
          for (const { author } of rows) {
            if (author.kind !== "agent" || author.id !== writer) continue;
            author.id = stopped;
            moved++;
          }
          files[name] = JSON.stringify(rows);
        }
        assert.ok(moved);
      },
    ],
    [
      "the agent that owns a chat",
      (files) => {
        for (const name of Object.keys(files)) {
          if (!name.startsWith(`agents/${writer}/history/`)) continue;
          files[name.replace(writer, stopped)] =
            files[name]?.replaceAll(`agents/${writer}/`, `agents/${stopped}/`) ?? "";
          delete files[name];
        }
        const changed = structuredClone(manifest);
        const from = agentNamed(changed, "Settings writer");
        agentNamed(changed, "Stopped").history = from.history.replace(writer, stopped);
        delete from.history;
        files[INSTANCE_TRANSFER_MANIFEST] = strFromU8(strToU8(JSON.stringify(changed)), true);
      },
    ],
    [
      "the order of the models in a profile",
      (files) => {
        const extra = JSON.parse(files["session.json"] ?? "");
        extra.profiles.profiles[0].entries.reverse();
        files["session.json"] = JSON.stringify(extra);
      },
    ],
    ["the model profile of an agent", (files) => replaceIn(files, /^session\.json$/, /,"profile":"[^"]+"/, "")],
  ];
  pass("the same backup compares equal", (await read()).inventory === original.inventory);
  for (const [name, change] of facts) {
    const { inventory } = await read(change);
    pass(`comparison sees ${name}`, !!inventory && inventory !== original.inventory);
  }

  const known = original.models[0];
  assert.ok(known?.effort);
  pass("an agent with a model profile is not compared by its own model", original.models.length === 1);
  const other = await read((files) => {
    const changed = structuredClone(manifest);
    const agent = agentNamed(changed, "Settings writer");
    agent.model = "not-offered";
    agent.routines[0].model = { provider: "codex", model: "routine-model" };
    const name = `agents/${agent.key}/history/index.json`;
    const index = JSON.parse(files[name] ?? "");
    const model = { provider: "codex", model: "thread-model" };
    index.threads.push({ ...index.threads[0], main: false, routineKey: null, title: "Side", model });
    files[name] = JSON.stringify(index);
    files[INSTANCE_TRANSFER_MANIFEST] = strFromU8(strToU8(JSON.stringify(changed)), true);
  });
  pass("a model that this server does not offer does not block the import", other.models.length === 0);
  pass(
    "the check names the missing models of agents, schedules and chats",
    ["not-offered", "routine-model", "thread-model"].every((model) =>
      other.unavailable.some((warning) => warning.includes(`"${model}"`)),
    ) && original.unavailable.length === 0,
    JSON.stringify(other.unavailable),
  );
  const twin = { ...known, effort: "high" };
  const low = { ...known, effort: "low" };
  const any = { ...known, effort: null };
  pass(
    "agent models are compared one by one",
    changedAgentModels([low, twin], [twin, low]).length === 0 &&
      changedAgentModels([low, twin], [low, low]).length === 1 &&
      changedAgentModels([any, low], [low, twin]).length === 0 &&
      changedAgentModels([low], []).length === 1,
  );
}

async function checkImportFaults(open: OpenSettingsServer, id: string, writer: () => Promise<string | null>) {
  const update = (host: Host, name: string, change: Partial<Parameters<Host["agents"]["updateRoutine"]>[0]>) =>
    host.agents.updateRoutine(
      { agentId: firstAgent(host).id, routineId: routineNamed(host, name).id, ...change },
      { recordConversationEvent: false },
    );
  const faults: [string, ((host: Host) => unknown) | undefined, RegExp?][] = [
    ["nothing changed", undefined],
    ["the instruction of a schedule changed", (host) => update(host, "On", { instruction: "Something else." })],
    ["the time of a schedule changed", (host) => update(host, "On", { schedule: { kind: "daily", time: "03:00" } })],
    ["a schedule that was off is on", (host) => update(host, "Off", { active: true })],
    ["a schedule that was on is off", (host) => update(host, "On", { active: false })],
    [
      "a reaction is lost",
      (host) => {
        const message = reactedMessage(host);
        assert.ok(message);
        return runCauseEffect(
          host.agents.setMessageReaction({ agentId: firstAgent(host).id, messageId: message.id, emoji: null }),
        );
      },
    ],
    [
      "the description of an agent changed",
      (host) => runCauseEffect(host.agents.updateAgent({ agentId: firstAgent(host).id, description: "Other" })),
    ],
    [
      "a file is with another agent",
      async (host) => {
        const { rename } = await import("node:fs/promises");
        const [writer, other] = host.agents.listAgents().toSorted((a, b) => a.name.localeCompare(b.name));
        assert.ok(writer?.name === "Settings writer" && other);
        await rename(join(writer.workspacePath, "owned.txt"), join(other.workspacePath, "owned.txt"));
      },
    ],
    [
      "the content of a shared skill changed",
      async (host) => {
        const [skill] = await runCauseEffect(host.library.list());
        assert.ok(skill);
        await runCauseEffect(
          host.library.reviseFromBundle(skill.id, skill.version, await sharedSkill("Something else.")),
        );
      },
    ],
    [
      "a model in a profile changed",
      (host) => {
        const [profile] = host.profiles.list();
        assert.ok(profile);
        return runCauseEffect(
          host.profiles.update({ id: profile.id, entries: [{ provider: "codex", model: "gpt-6-sol" }] }),
        );
      },
    ],
    [
      "the reasoning effort of an agent changed",
      (host) => {
        const { id: agentId, reasoningEffort } = firstAgent(host);
        return runCauseEffect(
          host.agents.updateAgent({ agentId, reasoningEffort: reasoningEffort === "low" ? "high" : "low" }),
        );
      },
      /not applied.*Settings writer/i,
    ],
    [
      "the time zone is not the one in the backup",
      (host) => (host.serverPreferences.timezone = "Europe/Paris"),
      /not applied.*Time zone/i,
    ],
  ];
  for (const [index, [name, fault, notice]] of faults.entries()) {
    const { host, sync, paused, opened } = await open(`fault-${index}`, `fault-${index}`, fault);
    await sync.request({ action: "preview", id });
    const result = await sync.request({ action: "restore", id });
    pass(
      `import check: ${name}`,
      result.phase === (fault ? "failed" : "review") &&
        (await writer()) === null &&
        paused() &&
        !opened() &&
        (!notice || result.warnings.some((w) => notice.test(w))),
      JSON.stringify(result),
    );
    if (!fault) assert.ok(reactedMessage(host));
    if (fault) assert.ok((await sync.request({ action: "accept" })).error);
  }

  // The write itself fails, and works again after the owner starts over in a new workspace.
  for (const [key, notice] of [
    ["timezone", /not applied.*Time zone/i],
    ["sharedInstructions", /not applied.*Shared instructions/i],
  ] as const) {
    const { host, sync, paused, opened } = await open(`write-${key}`, `write-${key}`);
    const old = host.serverPreferences[key];
    Object.defineProperty(host.serverPreferences, key, {
      configurable: true,
      enumerable: true,
      get: () => old,
      set: () => undefined,
    });
    await sync.request({ action: "preview", id });
    const result = await sync.request({ action: "restore", id });
    pass(
      `a failed write of ${key} never gets the write role or opens schedules`,
      result.phase === "failed" &&
        (await writer()) === null &&
        paused() &&
        !opened() &&
        result.warnings.some((w) => notice.test(w)),
      JSON.stringify(result),
    );
    await sync.request({ action: "preview", id });
    assert.equal((await sync.request({ action: "fresh" })).phase, "restart");
    const again = await open(`write-${key}-again`, `write-${key}`);
    await again.sync.request({ action: "preview", id });
    pass(
      `after a failed write of ${key} a new workspace imports the value`,
      (await again.sync.request({ action: "restore", id })).phase === "review" &&
        JSON.stringify(again.host.serverPreferences[key]) !== JSON.stringify(old),
    );
  }
}

async function checkSessionSettings() {
  const { mergeSessionSettings, sentSessionSettings } = await import("../src/main/session-settings");
  const fake = sessionGitHubFixture();
  const hosts: ReturnType<typeof profile>[] = [];
  const syncs: InstanceType<typeof SessionSync>[] = [];
  const open: OpenSettingsServer = async (name, state, fault) => {
    const host = profile(`settings-${name}`);
    await runCauseEffect(host.agents.initialize());
    hosts.push(host);
    const path = join(root, `settings-state-${state}`);
    mkdirSync(path, { recursive: true });
    let paused = false;
    let opened = false;
    const sync = new SessionSync({
      root: path,
      state: await sessionBoot(path),
      transfer: fault
        ? {
            sessionSummary: () => host.transfer.sessionSummary(),
            exportSession: host.transfer.exportSession,
            sessionFolders: host.transfer.sessionFolders,
            sessionPreview: host.transfer.sessionPreview,
            discard: host.transfer.discard,
            apply: (...args) =>
              host.transfer.apply(...args).pipe(Effect.tap(() => Effect.promise(async () => fault(host)))),
          }
        : host.transfer,
      connect: fake.connect,
      busy: () => false,
      pause: (value) => {
        paused = value;
        if (!value) opened = true;
        host.agents.pauseSessionSchedules(value);
      },
    });
    syncs.push(sync);
    // A machine that never synchronized runs its schedules, so count only what the sync opens later.
    opened = false;
    return { host, sync, path, paused: () => paused, opened: () => opened };
  };
  const keepsZone = (warnings: readonly string[]) => warnings.some((w) => /unsent time zone/i.test(w));

  const a = await open("a", "a");
  const b = await open("b", "b");
  a.host.serverPreferences.timezone = "Asia/Ho_Chi_Minh";
  a.host.serverPreferences.machineAlerts = { ...a.host.serverPreferences.machineAlerts, diskPercent: 70 };
  a.host.identity.name = "Server A";
  b.host.serverPreferences.timezone = "Europe/Warsaw";
  b.host.serverPreferences.machineAlerts = {
    ...b.host.serverPreferences.machineAlerts,
    responsibleMemberId: "member-on-b",
  };
  b.host.identity.name = "Server B";
  mkdirSync(a.host.store.sharedRoot, { recursive: true });
  await writeFile(join(a.host.store.sharedRoot, "note.txt"), "From A");
  await runCauseEffect(
    a.host.agents.createAgentProfile({
      name: "Settings writer",
      avatarSeed: "tester",
      avatarHue: null,
      description: "Test.",
    }),
  );
  assert.ok(!(await a.sync.request({ action: "start" })).error);
  const sent = await a.sync.request({ action: "handoff" });
  const id = sent.versions[0]?.id ?? "";

  const before = await b.sync.request({ action: "preview", id });
  pass(
    "unsent time zone on B reported before import",
    !before.error &&
      !before.occupied &&
      keepsZone(before.warnings.slice(0, 1)) &&
      before.warnings[0]?.includes("Europe/Warsaw") === true &&
      before.warnings[0].includes("Asia/Ho_Chi_Minh") &&
      b.host.serverPreferences.timezone === "Europe/Warsaw" &&
      !b.host.agents.listAgents().length,
    JSON.stringify(before),
  );
  b.host.serverPreferences.timezone = "Europe/Paris";
  const stale = await b.sync.request({ action: "restore", id });
  pass(
    "setting changed after the check needs a new confirmation",
    stale.error === "changed" &&
      b.host.serverPreferences.timezone === "Europe/Paris" &&
      !b.host.agents.listAgents().length,
    JSON.stringify(stale),
  );
  b.host.serverPreferences.timezone = "Europe/Warsaw";
  await b.sync.request({ action: "preview", id });
  const restored = await b.sync.request({ action: "restore", id });
  pass(
    "import keeps the unsent time zone, name and responsible member on B",
    restored.phase === "review" &&
      b.paused() &&
      keepsZone(restored.warnings) &&
      b.host.serverPreferences.timezone === "Europe/Warsaw" &&
      b.host.identity.name === "Server B" &&
      b.host.serverPreferences.machineAlerts.responsibleMemberId === "member-on-b",
    JSON.stringify(restored),
  );
  pass(
    "settings without a local change still follow the backup",
    b.host.serverPreferences.machineAlerts.diskPercent === 70,
    JSON.stringify(b.host.serverPreferences.machineAlerts),
  );
  assert.equal((await b.sync.request({ action: "accept" })).phase, "active");
  const returned = await b.sync.request({ action: "handoff" });
  assert.equal(returned.phase, "standby", JSON.stringify(returned));

  await a.sync.request({ action: "preview", id: returned.versions[0]?.id ?? "" });
  assert.equal((await a.sync.request({ action: "fresh" })).phase, "restart");
  const a2 = await open("a2", "a");
  Object.assign(a2.host.serverPreferences, a.host.serverPreferences);
  a2.host.identity.name = "Server A";
  const newer = await a2.sync.request({ action: "preview", id: returned.versions[0]?.id ?? "" });
  const accepted = await a2.sync.request({ action: "restore", id: returned.versions[0]?.id ?? "" });
  pass(
    "a setting that A already sent accepts the newer value from B without a conflict",
    !newer.error &&
      !keepsZone(newer.warnings) &&
      accepted.phase === "review" &&
      a2.host.serverPreferences.timezone === "Europe/Warsaw",
    JSON.stringify(accepted),
  );

  const shared = await open("shared", "shared");
  mkdirSync(shared.host.store.sharedRoot, { recursive: true });
  const note = join(shared.host.store.sharedRoot, "note.txt");
  await writeFile(note, "Unsent on this server");
  const conflict = await shared.sync.request({ action: "preview", id: returned.versions[0]?.id ?? "" });
  const refused = await shared.sync.request({ action: "restore", id: returned.versions[0]?.id ?? "" });
  pass(
    "a conflict in Shared alone is reported before import and nothing is overwritten",
    conflict.occupied &&
      conflict.warnings.some((w) => w.includes("unsent")) &&
      refused.error === "busy" &&
      (await readFile(note, "utf8")) === "Unsent on this server" &&
      !shared.host.agents.listAgents().length,
    JSON.stringify({ conflict, refused }),
  );

  assert.equal((await a2.sync.request({ action: "accept" })).phase, "active");
  const latest = await fillSettingsWriter(a2);
  await checkInventoryFacts(a2.host);
  await checkKeptSettings(open, latest);
  await checkMaskedText(open, latest);
  await checkImportFaults(open, latest, async () => (await (await fake.connect()).head()).writer);

  await checkMaskedWayBack(open, latest);

  const secret = new Map([["sharedInstructions", { rules: "password=fake-test-only" }]]);
  const other = new Map([["sharedInstructions", { rules: "From the backup" }]]);
  const merged = mergeSessionSettings(secret, other, sentSessionSettings({}, secret));
  pass("a setting with a secret that was never sent is kept", merged.kept.length === 1 && merged.apply.size === 0);

  for (const sync of syncs) await sync.stop();
  for (const host of hosts) await runCauseEffect(host.agents.stop());
}

/** What one save sends and reads back, and which stored parts are refused. */
async function checkSessionParts() {
  const { constants, deflateRawSync } = await import("node:zlib");
  const meta = { agents: 1, profiles: 0, channels: 0, warnings: [] };
  const writer = randomUUID();
  const path = join(root, "parts.dat");
  const out = () => join(root, `${randomUUID()}.dat`);
  const code = async (work: Promise<unknown>) =>
    work.then(
      () => "accepted",
      (error) => (error instanceof Error ? error.message : "unknown"),
    );
  const refused = async (work: Promise<unknown>) => (await code(work)) === "integrity";
  const spread = (data: Buffer) => Array.from({ length: data.length / 262_144 - 1 }, (_, i) => (i + 1) * 262_144);

  const traffic: { total: number; data: number; index: number; reads: number }[] = [];
  for (const count of [8, 80]) {
    const fake = sessionGitHubFixture();
    const repo = await fake.connect();
    const data = randomBytes(count * 262_144);
    await writeFile(path, data);
    const first = await repo.upload(path, meta, await repo.head(), spread(data));
    const saved = await repo.publish(await repo.head(), writer, [first]);
    data[data.length - 1] = (data[data.length - 1] ?? 0) ^ 1;
    await writeFile(path, data);
    fake.reads.length = 0;
    const edited = await repo.upload(path, meta, saved, spread(data));
    const next = await repo.publish(saved, writer, [edited]);
    const { dataBytes, dataReads, indexBytes } = fake.metrics();
    traffic.push({ total: data.length, data: dataBytes, index: indexBytes, reads: dataReads });
    if (count === 8) {
      fake.flags.omitSize = true;
      fake.reads.length = 0;
      data[0] = (data[0] ?? 0) ^ 1;
      await writeFile(path, data);
      const changed = await repo.upload(path, meta, next, spread(data));
      await repo.publish(next, writer, [changed]);
      pass("missing tree sizes do not trigger full downloads", fake.metrics().dataReads === 1);
      continue;
    }
    fake.reads.length = 0;
    await repo.publish(next, null, [edited]);
    const released = fake.metrics();
    pass(
      "handoff reads back every part",
      released.dataReads === count && released.uniqueParts === count,
      JSON.stringify(released),
    );
  }
  const [small, large] = traffic;
  pass(
    "a small edit downloads one part whatever the size of the backup",
    small?.reads === 1 && large?.reads === 1 && small.data === large.data && large.index < 100_000,
    JSON.stringify(traffic),
  );

  const fake = sessionGitHubFixture();
  const repo = await fake.connect();
  const text = Buffer.from("Một dòng ghi chú lặp lại. ".repeat(4000));
  const noise = randomBytes(50_000);
  const data = Buffer.concat([text, noise, Buffer.from("last")]);
  const edges = [text.length, text.length + noise.length];
  await writeFile(path, data);
  let head = await repo.publish(await repo.head(), writer, [await repo.upload(path, meta, await repo.head(), edges)]);
  const parts = head.versions[0]?.parts ?? [];
  const [packed, plain] = parts;
  assert.ok(packed && plain);
  pass(
    "a part is compressed only when that makes it smaller",
    packed.encoding === "deflate" &&
      packed.stored < packed.size / 10 &&
      Buffer.from(fake.blobs.get(packed.sha) ?? "", "base64").length === packed.stored + 28 &&
      parts.slice(1).every((part) => part.encoding === "raw" && part.stored === part.size) &&
      packed.hash === createHash("sha256").update(text).digest("hex"),
    JSON.stringify(parts),
  );
  const copy = out();
  await repo.download(head.versions[0] ?? assert.fail(), copy);
  pass("compressed and plain parts give back the same bytes", data.equals(await readFile(copy)));
  await writeFile(path, `${"a ".repeat(200_000)}password=fake-test-only`);
  pass("compressible secrets refused", (await code(repo.upload(path, meta, head))) === "incomplete");

  // Reused parts that GitHub no longer has in good order.
  await writeFile(path, data);
  const save = async (to: string | null) => {
    const version = await repo.upload(path, meta, head, edges);
    head = await repo.publish(head, to, [version]);
    return version;
  };
  const savedRef = fake.current();
  fake.flags.wrongPartId = true;
  fake.reads.length = 0;
  pass(
    "wrong Git ID stops publication without reading the old part",
    (await refused(save(writer))) && fake.current() === savedRef && !fake.reads.includes(packed.sha),
  );
  fake.flags.wrongPartId = false;
  const good = fake.blobs.get(packed.sha) ?? "";
  const bad = Buffer.from(good, "base64");
  bad[20] = (bad[20] ?? 0) ^ 1;
  fake.blobs.set(packed.sha, bad.toString("base64"));
  const before = fake.current();
  pass(
    "handoff refuses a damaged old part and keeps the writer",
    (await refused(save(null))) && fake.current() === before && (await repo.head()).writer === writer,
  );
  const repaired = await save(null);
  pass(
    "the next attempt sends only the damaged part again",
    head.writer === null &&
      repaired.parts[0]?.sha !== packed.sha &&
      repaired.parts.slice(1).every((part, i) => part.sha === parts[i + 1]?.sha),
  );
  head = await repo.publish(head, writer, [repaired]);
  const second = repaired.parts[1] ?? assert.fail();
  fake.blobs.set(second.sha, Buffer.alloc(10).toString("base64"));
  const stable = fake.current();
  fake.reads.length = 0;
  pass(
    "a kept part with another size is rejected without downloading it",
    (await refused(save(writer))) && fake.current() === stable && !fake.reads.includes(second.sha),
  );
  await save(writer);
  fake.blobs.delete(head.versions[0]?.parts[1]?.sha ?? "");
  const last = fake.current();
  pass("a missing part stops the save", (await refused(save(writer))) && fake.current() === last);
  await save(writer);
  const recovered = out();
  await repo.download(head.versions[0] ?? assert.fail(), recovered);
  pass("the next save replaces the missing part", data.equals(await readFile(recovered)));

  // Correctly encrypted, but wrong inside.
  const body = deflateRawSync(text);
  const digest = createHash("sha256").update(text).digest("hex");
  const version = head.versions[0] ?? assert.fail();
  type PartOverrides = { size?: number | undefined; encoding?: string | undefined; stored?: number };
  const forged = (content: Buffer, change: PartOverrides = {}) => {
    const sha = fake.forge(content, digest);
    const part = { sha, hash: digest, size: text.length, encoding: "deflate", stored: content.length, ...change };
    return { ...version, bytes: text.length, parts: [part] };
  };
  const open = async (snapshot: ReturnType<typeof forged>, format = 3) => {
    fake.forgeHead({ version: format, writer: null, versions: [snapshot] });
    const found = (await repo.head()).versions[0] ?? assert.fail();
    const target = out();
    await repo.download(found, target);
    return readFile(target);
  };
  pass("a well-formed compressed part opens", text.equals(await open(forged(body))));
  const flipped = Buffer.from(body);
  flipped[10] = (flipped[10] ?? 0) ^ 255;
  for (const [name, snapshot] of [
    ["trailing bytes after compressed data", forged(Buffer.concat([body, Buffer.from("junk")]))],
    ["cut compressed data", forged(body.subarray(0, -20))],
    ["changed compressed data", forged(flipped)],
    ["data that expands past its size", forged(deflateRawSync(Buffer.alloc(64 * 1024 * 1024)))],
    ["data that expands to less than its size", forged(deflateRawSync(text.subarray(1)))],
    ["other data of the same size", forged(deflateRawSync(Buffer.alloc(text.length, 65)))],
    ["a wrong stored size", forged(body, { stored: body.length + 1 })],
    ["an unknown compression", forged(body, { encoding: "zstd" })],
    ["a missing compression", forged(body, { encoding: undefined })],
    ["compressed data marked as plain", forged(body, { encoding: "raw", stored: text.length })],
    ["a stored size above the original size", forged(body, { stored: text.length + 1 })],
    ["a missing original size", forged(body, { size: undefined })],
  ] as const)
    pass(`${name} refused`, await refused(open(snapshot)));
  // About 1 MB that expands to 1 GiB. Built from repeated blocks, so that the test itself needs little memory.
  const zeros = deflateRawSync(Buffer.alloc(4 * 1024 * 1024), { finishFlush: constants.Z_SYNC_FLUSH });
  const bomb = Buffer.concat([...Array.from({ length: 256 }, () => zeros), deflateRawSync(Buffer.alloc(1))]);
  const limit = 4 * 1024 * 1024;
  const huge = forged(bomb, { size: limit });
  const peak = process.resourceUsage().maxRSS;
  const stopped = await refused(open({ ...huge, bytes: limit }));
  const grown = process.resourceUsage().maxRSS - peak;
  pass(
    "expanding data stops at the listed size",
    stopped && bomb.length < limit && grown < 256 * 1024,
    JSON.stringify({ stopped, bomb: bomb.length, grownKiB: grown }),
  );
  pass("an unknown backup format refused", await refused(open(forged(body), 4)));

  // Backups from before compression.
  const older = { ...version, bytes: text.length, parts: [{ sha: fake.forge(text, digest), hash: digest }] };
  fake.forgeHead({ version: 2, writer, versions: [older] });
  head = await repo.head();
  const oldCopy = out();
  await repo.download(head.versions[0] ?? assert.fail(), oldCopy);
  pass("a backup without compression opens", text.equals(await readFile(oldCopy)));
  await writeFile(path, data);
  const upgraded = await save(writer);
  const upgradedCopy = out();
  await repo.download(head.versions[0] ?? assert.fail(), upgradedCopy);
  pass(
    "the next save keeps unchanged parts of an older backup",
    upgraded.parts[0]?.sha === older.parts[0]?.sha &&
      upgraded.parts[0]?.encoding === "raw" &&
      data.equals(await readFile(upgradedCopy)),
  );
}

async function checkSessionConnection() {
  const check = <T>(name: string, condition: boolean, detail?: T) =>
    pass(name, condition, condition ? undefined : JSON.stringify(detail));
  const fake = sessionGitHubFixture();
  const host = profile("connection");
  await runCauseEffect(host.agents.initialize());
  await runCauseEffect(
    host.agents.createAgentProfile({
      name: "Backup writer",
      avatarSeed: "tester",
      avatarHue: null,
      description: "Test.",
    }),
  );
  const cipher = {
    canPersist: () => storable,
    encrypt: (value: string) => Buffer.from(Buffer.from(value).map((byte) => byte ^ 0x5a)),
    decrypt: (value: Buffer) => Buffer.from(value.map((byte) => byte ^ 0x5a)).toString("utf8"),
  };
  let storable = true;
  let state: "connected" | "expired" = "connected";
  let userToken = `ghu_${"a".repeat(36)}`;
  const renewedToken = `ghu_${"b".repeat(36)}`;
  fake.accepted.add(userToken);
  const guarded: (string | null)[] = [];
  const create = async (name: string) => {
    const path = join(root, name);
    mkdirSync(path, { recursive: true });
    let paused = false;
    const connection = new SessionConnection({
      root: path,
      cipher,
      send: fake.send,
      sync: () => sync,
      github: {
        accounts: () => [{ userId: 7, login: "example", state }],
        token: async (_userId, refused) => {
          if (refused === userToken) userToken = renewedToken;
          return state === "connected" ? userToken : null;
        },
        repositories: async () => ({
          repositories: [{ fullName: fake.repository, userId: 7, login: "example" }],
          more: false,
        }),
        protect: async (repository) => {
          guarded.push(repository);
        },
        reaches: () => true,
      },
    });
    const sync = new SessionSync({
      root: path,
      state: await sessionBoot(path),
      transfer: host.transfer,
      connect: () => connection.connect(),
      busy: () => false,
      pause: (value) => {
        paused = value;
      },
    });
    await connection.load();
    return { path, connection, sync, paused: () => paused };
  };
  const first = await create("connection-first");
  const token = { mode: "token" as const, token: fake.token };
  const github = { mode: "github" as const, userId: 7 };
  const target = { link: token, repository: fake.repository, recoveryKey: fake.key };
  const test = async (change: Partial<typeof target> = {}) =>
    (await first.connection.request({ action: "test", ...target, ...change })).error;

  const none = await first.connection.request({ action: "status" });
  check("session connection starts empty", none.status.source === "none" && !none.status.hasKey, none);
  const errors: (string | null)[] = [];
  fake.flags.missing = true;
  errors.push(await test());
  fake.flags.missing = false;
  fake.flags.private = false;
  errors.push(await test());
  fake.flags.private = true;
  fake.flags.readOnly = true;
  errors.push(await test());
  fake.flags.readOnly = false;
  fake.flags.empty = true;
  errors.push(await test());
  fake.flags.empty = false;
  fake.flags.offline = true;
  errors.push(await test());
  fake.flags.offline = false;
  errors.push(await test({ link: { mode: "token", token: "x".repeat(300) } }));
  errors.push(await test());
  check(
    "session connection check names each failure",
    errors.join() === "repository,public,write,empty,network,signIn,",
    errors,
  );
  check("session connection check changes no branch", fake.current() === "" && fake.commits.size === 0);
  const noKey = await first.connection.request({
    action: "save",
    link: token,
    repository: fake.repository,
    keySaved: true,
  });
  const notStored = await first.connection.request({ action: "save", ...target, keySaved: false });
  check(
    "a new recovery key needs confirmation",
    noKey.error === "keyRequired" && notStored.error === "keyNotSaved" && notStored.status.source === "none",
    [noKey.error, notStored.error],
  );
  storable = false;
  const noCipher = await first.connection.request({ action: "save", ...target, keySaved: true });
  storable = true;
  check("no session secret is stored without encryption", noCipher.error === "storage", noCipher.error);

  const saved = await first.connection.request({
    action: "save",
    ...target,
    repository: "Example/Session-Fixture",
    keySaved: true,
  });
  const file = await readFile(join(first.path, "session-sync.connection.json"), "utf8");
  check(
    "session secrets are encrypted and never returned",
    saved.error === null &&
      saved.status.source === "screen" &&
      saved.status.repository === fake.repository &&
      ![fake.token, fake.key].some((secret) => file.includes(secret) || JSON.stringify(saved).includes(secret)),
    saved,
  );
  check("the session repository is protected from agents", guarded.at(-1) === fake.repository, guarded);
  const started = await first.sync.request({ action: "start" });
  check("the saved connection starts sync", started.phase === "active" && started.error === null, started);
  const otherKey = randomBytes(32).toString("base64");
  const locks = await Promise.all([
    first.connection.request({ action: "save", ...target, repository: "example/other", keySaved: true }),
    first.connection.request({ action: "save", ...target, recoveryKey: otherKey, keySaved: true }),
  ]);
  check(
    "started sync locks the repository and key",
    locks.every(({ error }) => error === "locked"),
    locks,
  );

  fake.accepted.delete(fake.token);
  const refused = await first.sync.request({ action: "list" });
  const refusedStatus = await first.connection.request({ action: "status" });
  check(
    "a refused token pauses sync and asks to reconnect",
    refused.error === "config" && first.paused() && refusedStatus.status.needsReconnect,
    [refused, refusedStatus],
  );
  const reconnected = await first.connection.request({ action: "reconnect", link: github });
  const resumed = await first.sync.request({ action: "status" });
  check(
    "a GitHub account replaces the token and sync continues",
    reconnected.error === null &&
      reconnected.status.mode === "github" &&
      !reconnected.status.needsReconnect &&
      resumed.error === null &&
      !first.paused(),
    [reconnected, resumed],
  );
  fake.accepted.delete(userToken);
  fake.accepted.add(renewedToken);
  const renewed = await first.sync.request({ action: "list" });
  check("a refused GitHub token is renewed once", renewed.error === null && userToken === renewedToken, renewed);
  state = "expired";
  first.connection.accountsChanged();
  const expired = await first.sync.request({ action: "status" });
  const expiredStatus = await first.connection.request({ action: "status" });
  check(
    "an expired GitHub account stops sync and pauses schedules",
    expired.error === "config" && first.paused() && expiredStatus.status.account?.state === "expired",
    [expired, expiredStatus],
  );
  state = "connected";
  first.connection.accountsChanged();
  const back = await first.sync.request({ action: "status" });
  check("a reconnected GitHub account resumes sync", back.error === null && !first.paused(), back);

  fake.accepted.add(fake.token);
  const second = await create("connection-second");
  const wrong = await second.connection.request({
    action: "save",
    ...target,
    recoveryKey: otherKey,
    keySaved: true,
  });
  check("a wrong key is refused at once", wrong.error === "key" && wrong.hasBackup === true, wrong);
  const listed = await second.connection.request({ action: "repositories" });
  check("private repositories are listed", listed.repositories?.[0]?.fullName === fake.repository, listed);
  const joined = await second.connection.request({
    action: "save",
    ...target,
    repository: "EXAMPLE/session-fixture",
    keySaved: false,
  });
  check(
    "a second host joins with the correct key",
    joined.error === null && joined.hasBackup === true && joined.status.repository === fake.repository,
    joined,
  );

  const old = join(root, "connection-old");
  mkdirSync(old, { recursive: true });
  const oldFile = join(old, "session-sync.json");
  await writeFile(oldFile, JSON.stringify({ repository: fake.repository, token: fake.token, recoveryKey: fake.key }), {
    mode: 0o600,
  });
  const legacy = await create("connection-old");
  const usesFile = await legacy.sync.request({ action: "list" });
  const early = await legacy.connection.request({ action: "removeFile" });
  check(
    "the old session file still works",
    usesFile.error === null &&
      usesFile.versions.length === 1 &&
      early.error === "missing" &&
      early.status.source === "file" &&
      early.status.oldFile,
    [usesFile, early],
  );
  const moved = await legacy.connection.request({
    action: "save",
    link: github,
    repository: fake.repository,
    keySaved: false,
  });
  check(
    "screen settings take over and keep the old file",
    moved.error === null && moved.status.source === "screen" && moved.status.oldFile,
    moved,
  );
  const removed = await legacy.connection.request({ action: "removeFile" });
  check("the old session file is removed on request", removed.error === null && !removed.status.oldFile, removed);
  const reopened = await create("connection-old");
  const kept = await reopened.connection.request({ action: "status" });
  check("saved session settings survive a restart", kept.status.mode === "github" && kept.status.hasKey, kept);
  await writeFile(join(old, "session-sync.connection.json"), "damaged");
  await writeFile(oldFile, JSON.stringify({ repository: fake.repository, token: fake.token, recoveryKey: fake.key }), {
    mode: 0o600,
  });
  const damaged = await create("connection-old");
  const unreadable = await damaged.connection.request({ action: "status" });
  check(
    "damaged session settings do not fall back to the old file",
    unreadable.status.needsReconnect && !unreadable.status.hasKey,
    unreadable,
  );
  for (const item of [first, second, legacy, reopened, damaged]) await item.sync.stop();
  await writeFile(join(first.path, "session-sync.connection.json"), "damaged");
  const lost = await create("connection-first");
  const lostStatus = await lost.connection.request({ action: "status" });
  check(
    "damaged session settings keep the repository locked and protected",
    lostStatus.status.locked &&
      lostStatus.status.needsReconnect &&
      lostStatus.status.repository === fake.repository &&
      guarded.at(-1) === fake.repository,
    lostStatus,
  );
  const restored = await lost.connection.request({ action: "save", ...target, keySaved: false });
  const resumedAgain = await lost.sync.request({ action: "list" });
  check("damaged session settings can be entered again", restored.error === null && resumedAgain.error === null, [
    restored,
    resumedAgain,
  ]);

  fake.flags.fullName = "Example/Session-Fixture";
  const recased = await lost.connection.request({
    action: "save",
    ...target,
    repository: fake.flags.fullName,
    keySaved: false,
  });
  const handed = await lost.sync.request({ action: "handoff" });
  check(
    "a different letter case in the repository name is not a wrong key",
    recased.error === null && recased.hasBackup === true && handed.error === null && handed.phase === "standby",
    [recased, handed],
  );
  check("the backup keeps the name it was made with", fake.sealedFor(fake.repository));
  const writeOldFile = async (name: string, repository: string) => {
    mkdirSync(join(root, name), { recursive: true });
    await writeFile(
      join(root, name, "session-sync.json"),
      JSON.stringify({ repository, token: fake.token, recoveryKey: fake.key }),
      { mode: 0o600 },
    );
  };
  await writeOldFile("connection-case-file", fake.flags.fullName);
  const recasedFile = await create("connection-case-file");
  const readByFile = await recasedFile.sync.request({ action: "list" });
  check(
    "an old session file finds the backup with a different letter case",
    readByFile.error === null && readByFile.versions.length === 1,
    readByFile,
  );
  await writeOldFile("connection-first", fake.flags.fullName);
  await rm(join(first.path, "session-sync.connection.json"));
  const renamed = await create("connection-first");
  const continued = await renamed.sync.request({ action: "list" });
  check("a started sync accepts a different letter case", continued.error === null, continued);
  fake.reset();
  await writeOldFile("connection-case-new", fake.repository);
  const fresh = await create("connection-case-new");
  const begun = await fresh.sync.request({ action: "start" });
  const reread = await (await fake.connect("example/SESSION-fixture")).head();
  check(
    "a first backup uses the name from GitHub",
    begun.error === null && fake.sealedFor(fake.flags.fullName) && reread.versions.length === 1,
    begun,
  );
  for (const item of [lost, recasedFile, renamed, fresh]) await item.sync.stop();
  await runCauseEffect(host.agents.stop());
}

async function checkSessionFiles() {
  const { truncate } = await import("node:fs/promises");
  const { strFromU8, strToU8, unzipSync, zipSync } = await import("fflate");
  const fake = sessionGitHubFixture();
  const hosts: Host[] = [];
  const syncs: InstanceType<typeof SessionSync>[] = [];
  const open = async (name: string, state: string) => {
    const host = profile(`files-${name}`);
    await runCauseEffect(host.agents.initialize());
    hosts.push(host);
    const path = join(root, `files-state-${state}`);
    mkdirSync(path, { recursive: true });
    const sync = new SessionSync({
      root: path,
      state: await sessionBoot(path),
      transfer: host.transfer,
      connect: fake.connect,
      busy: () => false,
      pause: (value) => host.agents.pauseSessionSchedules(value),
    });
    syncs.push(sync);
    return { host, sync, path };
  };
  const put = async (base: string, name: string, text: string | Buffer) => {
    mkdirSync(dirname(join(base, name)), { recursive: true });
    await writeFile(join(base, name), text);
  };
  const saved = async () => {
    const reader = await fake.connect();
    const version = (await reader.head()).versions[0];
    assert.ok(version);
    const path = join(root, `files-${randomUUID()}.zip`);
    await reader.download(version, path);
    return unzipSync(await readFile(path));
  };
  const FAKE_SECRET = "password: string-example";
  const sorted = (names: Iterable<string>) => [...names].sort().join("|");

  const a = await open("a", "a");
  const shared = a.host.store.sharedRoot;
  const writer = await runCauseEffect(
    a.host.agents.createAgentProfile({ name: "Files", avatarSeed: "tester", avatarHue: null, description: "Test." }),
  );
  await runCauseEffect(
    a.host.library.createFromBundle(
      zipSync({
        "SKILL.md": strToU8("---\nname: File notes\ndescription: Take notes.\n---\n\nCheck the source.\n"),
        "client.md": strToU8(FAKE_SECRET),
        "plain.md": strToU8("Plain"),
      }),
    ),
  );
  await put(shared, "plain.txt", "Plain fixture");
  await put(shared, "vault_sample/client.txt", FAKE_SECRET);
  await put(shared, "vault_sample/readme.txt", "Plain readme");
  await put(shared, "packed.zip", "Not a real archive");
  await put(
    shared,
    "vault_sample/late.txt",
    Buffer.concat([Buffer.alloc(1024 ** 2 - 5, 32), Buffer.from(FAKE_SECRET)]),
  );
  await put(shared, "recordings/tape.dat", Buffer.alloc(300_000, 7));
  await put(writer.workspacePath, "code/open.ts", "function open(password: string) {}");
  await put(writer.workspacePath, "code/plain.ts", "export {};");
  await put(writer.workspacePath, ".env", "PASSWORD=fake-test-only");
  const files = [join(root, "attached-secret.txt"), join(root, "attached-plain.txt")];
  await writeFile(files[0] ?? "", FAKE_SECRET);
  await writeFile(files[1] ?? "", "Plain attachment");
  const drafts = await runCauseEffect(a.host.mailbox.prepareAttachments(files));
  await runCauseEffect(
    a.host.agents.sendMessage({
      agentId: writer.id,
      text: HISTORY_MARK,
      attachmentDraftIds: drafts.map((draft) => draft.id),
    }),
  );
  await idle(a.host.agents, writer.id);

  const first = await a.sync.request({ action: "start" });
  const leftOut = (warnings: readonly string[]) =>
    warnings.filter((w) => w.startsWith("Left on the computer")).map((w) => w.slice(w.lastIndexOf(": ") + 2));
  pass("a session with suspicious files is saved", !first.error && first.phase === "active", JSON.stringify(first));
  const sharedName = basename(shared);
  const expected = [
    `${sharedName} / vault_sample / client.txt`,
    `${sharedName} / vault_sample / late.txt`,
    "Files / code / open.ts",
    "Files / .env",
    "Files / attached-secret.txt",
    "File notes / client.md",
  ];
  pass(
    "the app names each file that stays on this computer",
    sorted(leftOut(first.warnings)) === sorted(expected) &&
      first.warnings.some((w) => w.endsWith(`cannot hold compressed files: ${sharedName} / packed.zip`)),
    JSON.stringify(first.warnings),
  );
  const archive = await saved();
  const names = Object.keys(archive);
  pass(
    "the other files are in the backup",
    ["shared/plain.txt", "shared/vault_sample/readme.txt", "shared/recordings/tape.dat"].every((n) =>
      names.includes(n),
    ) &&
      names.some((n) => n.endsWith("/workspace/code/plain.ts")) &&
      names.some((n) => n.startsWith("library/") && n.endsWith("/plain.md")) &&
      Object.values(archive).some((data) => Buffer.from(data).equals(Buffer.from("Plain attachment"))),
    names.join(", "),
  );
  pass(
    "no suspicious content is in the backup",
    !Object.values(archive).some((data) => /string-example|password: string|fake-test-only/.test(strFromU8(data))),
  );

  const list = await a.sync.folders({ action: "list" });
  const recordings = list.folders.find((folder) => folder.id === "shared/recordings");
  pass(
    "folders and the estimated size are listed",
    list.error === null &&
      recordings?.bytes === 300_000 &&
      recordings.files === 1 &&
      list.folders[0]?.id !== "shared/recordings" &&
      list.folders.some((folder) => folder.id === `agents/${writer.id}/code` && folder.owner === "Files") &&
      list.limit === 1024 ** 3 &&
      list.bytes > 300_000,
    JSON.stringify(list),
  );
  const chosen = await a.sync.folders({ action: "set", id: "shared/recordings", excluded: true });
  pass(
    "an excluded folder leaves the estimate",
    chosen.bytes <= list.bytes - 300_000 &&
      chosen.folders.find((folder) => folder.id === "shared/recordings")?.excluded === true,
    JSON.stringify(chosen),
  );
  const without = await a.sync.request({ action: "save" });
  pass(
    "an excluded folder is not in the backup and is named",
    !without.error &&
      !Object.keys(await saved()).some((name) => name.includes("recordings")) &&
      without.warnings.some((w) => /by your choice/.test(w) && w.endsWith(`${sharedName} / recordings`)) &&
      (await readFile(join(shared, "recordings", "tape.dat"))).length === 300_000,
    JSON.stringify(without),
  );

  const big = join(shared, "huge", "big.bin");
  await put(shared, "huge/big.bin", "");
  await truncate(big, 1100 * 1024 ** 2);
  const estimate = await a.sync.folders({ action: "list" });
  const stable = fake.current();
  const over = await a.sync.request({ action: "save" });
  pass(
    "a session over 1 GiB names its largest folder and keeps the last backup",
    estimate.bytes > estimate.limit &&
      over.error === "limit" &&
      /is 1\.1 GB and the limit is 1\.0 GB/.test(over.warnings[0] ?? "") &&
      (over.warnings[0] ?? "").includes(`Largest: ${sharedName} / huge (1.1 GB)`) &&
      fake.current() === stable,
    JSON.stringify(over),
  );
  await a.sync.folders({ action: "set", id: "shared/huge", excluded: true });
  const under = await a.sync.request({ action: "save" });
  pass("the save works again without the large folder", !under.error, JSON.stringify(under));
  await rm(big);

  const list1 = join(a.path, "session-sync-folders.json");
  const goodList = await readFile(list1);
  await writeFile(list1, "{");
  const damagedList = await a.sync.request({ action: "save" });
  const damagedFolders = await a.sync.folders({ action: "list" });
  pass(
    "a damaged folder list stops the save and names the list",
    damagedList.error === "local" &&
      (damagedList.warnings[0] ?? "").includes("session-sync-folders.json") &&
      (damagedFolders.error ?? "").includes("session-sync-folders.json"),
    JSON.stringify(damagedList),
  );
  await writeFile(list1, goodList);
  const released = await a.sync.request({ action: "handoff" });
  const id = released.versions[0]?.id ?? "";
  pass("the handoff works with files left out", !released.error && !!id, JSON.stringify(released));

  const b = await open("b", "b");
  const other = b.host.store.sharedRoot;
  await put(other, "vault_sample/client.txt", `${FAKE_SECRET} on B`);
  await put(other, "recordings/tape.dat", "B recording");
  await b.sync.folders({ action: "set", id: "shared/recordings", excluded: true });
  const seen = await b.sync.request({ action: "preview", id });
  pass(
    "the second computer is occupied by its left files and shows the names from the first",
    !seen.error && seen.occupied && leftOut(seen.warnings).includes(expected[0] ?? ""),
    JSON.stringify(seen),
  );
  const refused = await b.sync.request({ action: "restore", id });
  pass("a restore over left files is refused", refused.error === "changed" || refused.error === "busy");
  await b.sync.request({ action: "preview", id });
  const fresh = await b.sync.request({ action: "fresh" });
  pass(
    "a new workspace says where the left files stay",
    fresh.phase === "restart" && fresh.warnings.some((w) => w.endsWith(dirname(other))),
    JSON.stringify(fresh),
  );
  const next = await open("b-new", "b");
  await next.sync.request({ action: "preview", id });
  const restored = await next.sync.request({ action: "restore", id });
  const accepted = await next.sync.request({ action: "accept" });
  const target = next.host.store.sharedRoot;
  pass(
    "the second computer restores and takes over",
    restored.phase === "review" && accepted.phase === "active" && !accepted.error,
    JSON.stringify([restored, accepted]),
  );
  pass(
    "the restore writes the synced files only",
    (await readFile(join(target, "vault_sample", "readme.txt"), "utf8")) === "Plain readme" &&
      !existsSync(join(target, "vault_sample", "client.txt")) &&
      !existsSync(join(target, "recordings")),
  );
  pass(
    "the left files on both computers are unchanged",
    (await readFile(join(other, "vault_sample", "client.txt"), "utf8")) === `${FAKE_SECRET} on B` &&
      (await readFile(join(other, "recordings", "tape.dat"), "utf8")) === "B recording" &&
      (await readFile(join(shared, "vault_sample", "client.txt"), "utf8")) === FAKE_SECRET &&
      existsSync(join(writer.workspacePath, ".env")),
  );
  await put(target, "recordings/new.dat", "Recorded on B");
  const nextSave = await next.sync.request({ action: "save" });
  pass(
    "a new workspace starts without the folder choices of the old one",
    !nextSave.error && Object.keys(await saved()).includes("shared/recordings/new.dat"),
    JSON.stringify(nextSave),
  );
  for (const sync of syncs) await sync.stop();

  const lateState = join(root, "files-state-late");
  mkdirSync(lateState, { recursive: true });
  const lateFake = sessionGitHubFixture();
  const lateSync = new SessionSync({
    root: lateState,
    state: await sessionBoot(lateState),
    transfer: {
      sessionSummary: () => a.host.transfer.sessionSummary(),
      exportSession: (file, rules) => a.host.transfer.exportSession(file, { ...rules, secretAt: () => -1 }),
      sessionFolders: a.host.transfer.sessionFolders,
      sessionPreview: a.host.transfer.sessionPreview,
      discard: a.host.transfer.discard,
      apply: a.host.transfer.apply,
    },
    connect: lateFake.connect,
    busy: () => false,
    pause: () => undefined,
  });
  const late = await lateSync.request({ action: "start" });
  pass(
    "a suspicious file that the first check missed stops the upload and is named",
    late.error === "incomplete" &&
      !lateFake.current() &&
      late.warnings.length > 0 &&
      expected.some((name) => (late.warnings[0] ?? "").endsWith(name)),
    JSON.stringify(late),
  );
  await lateSync.stop();
  for (const host of hosts) await runCauseEffect(host.agents.stop());
}

async function checkSessionSync() {
  const { RoutineTimer } = await import("../src/backend/routine-timer");
  const fake = sessionGitHubFixture();
  const a = profile("sync-a");
  const b = profile("sync-b");
  const back = profile("sync-back");
  for (const host of [a, b, back]) await runCauseEffect(host.agents.initialize());
  const create = async (host: typeof a, server: string, loseFile = false) => {
    const path = join(root, server);
    mkdirSync(path, { recursive: true });
    let paused = false;
    let due = false;
    let fired = 0;
    const schedule = new RoutineTimer(
      () => [
        {
          nextDueAt: () => (due ? new Date(0).toISOString() : null),
          processDue: () =>
            Effect.sync(() => {
              fired++;
              due = false;
            }),
        },
      ],
      () => true,
      () => assert.fail("Fixture scheduler error"),
    );
    const sync = new SessionSync({
      root: path,
      state: await sessionBoot(path),
      transfer: loseFile
        ? {
            sessionSummary: () => host.transfer.sessionSummary(),
            exportSession: host.transfer.exportSession,
            sessionFolders: host.transfer.sessionFolders,
            sessionPreview: host.transfer.sessionPreview,
            discard: host.transfer.discard,
            apply: (...args) =>
              host.transfer.apply(...args).pipe(
                Effect.tap(() =>
                  Effect.promise(async () => {
                    const agent = host.agents.listAgents()[0];
                    assert.ok(agent);
                    await rm(join(agent.workspacePath, "stable.dat"));
                  }),
                ),
              ),
          }
        : host.transfer,
      connect: fake.connect,
      busy: () => false,
      pause: (value) => {
        paused = value;
        host.agents.pauseSessionSchedules(value);
        schedule.pauseForSession(value);
      },
    });
    return {
      sync,
      schedule,
      paused: () => paused,
      fired: () => fired,
      makeDue: () => {
        due = true;
        schedule.hold();
        schedule.suspend();
        schedule.release();
        schedule.resume();
      },
    };
  };
  const { zipSync, strToU8 } = await import("fflate");
  a.serverPreferences.timezone = "Asia/Ho_Chi_Minh";
  await runCauseEffect(
    a.library.createFromBundle(
      zipSync({
        "SKILL.md": strToU8("---\nname: Session notes\ndescription: Take notes.\n---\n\nCheck the source.\n"),
      }),
    ),
  );
  mkdirSync(a.store.sharedRoot, { recursive: true });
  await writeFile(join(a.store.sharedRoot, "shared-session.txt"), "Shared fixture");
  const A = await create(a, "a");
  const B = await create(b, "b");
  const writer = await runCauseEffect(
    a.agents.createAgentProfile({
      name: "Session writer",
      avatarSeed: "tester",
      avatarHue: null,
      description: "Test.",
    }),
  );
  await runCauseEffect(
    a.profiles.create({
      name: "Session models",
      entries: [{ provider: "codex", model: "gpt-6-luna", providerAccountId: "a0123456789abcdef" }],
    }),
  );
  a.agents.createMemory({ agentId: writer.id, text: "Only on A" });
  a.agents.createRoutine({
    agentId: writer.id,
    name: "Daily check",
    instruction: "Report.",
    active: true,
    timezone: "UTC",
    schedule: { kind: "daily", time: "08:00" },
  });
  const actor = { id: "local", name: "You" };
  const channel = await runCauseEffect(
    a.agents.channels.command(
      {
        type: "save",
        operationId: randomUUID(),
        channelId: randomUUID(),
        draft: {
          name: "Session room",
          title: "News",
          instructions: "Test",
          members: [{ agentId: writer.id }],
          leadAgentId: writer.id,
        },
      },
      actor,
    ),
  );
  const child = a.agents.channels.store.createThread(randomUUID(), channel, "Thread");
  a.agents.channels.store.update(child, { messages: [] });
  await runCauseEffect(
    a.agents.channels.command(
      {
        type: "send",
        operationId: randomUUID(),
        channelId: child.id,
        text: "Notes in child",
        recipientAgentId: writer.id,
        replyToMessageId: null,
        attachmentDraftIds: [],
      },
      actor,
    ),
  );
  await waitFor("an answer in the child thread", () =>
    a.agents.channels.store
      .messages(child.id)
      .some((m) => m.author.kind === "agent" && m.message.status === "completed"),
  );
  await writeFile(join(writer.workspacePath, ".env"), "PASSWORD=fake-test-only");
  await writeFile(join(writer.workspacePath, "sample.txt"), "only in fixture");
  await writeFile(join(writer.workspacePath, "obsolete.txt"), "delete after handoff");
  const stableFile = Buffer.alloc(128 * 1024, 7);
  await writeFile(join(writer.workspacePath, "stable.dat"), stableFile);
  const file = join(root, "sync-note.txt");
  await writeFile(file, HISTORY_MARK);
  const drafts = await runCauseEffect(a.mailbox.prepareAttachments([file]));
  await runCauseEffect(
    a.agents.sendMessage({ agentId: writer.id, text: HISTORY_MARK, attachmentDraftIds: drafts.map((d) => d.id) }),
  );
  await idle(a.agents, writer.id);
  const answer = a.agents.readTransferHistory(writer.id)[0]?.messages.findLast((m) => m.author === "assistant");
  assert.ok(answer);
  await runCauseEffect(a.agents.setMessageReaction({ agentId: writer.id, messageId: answer.id, emoji: "👍" }));
  await idle(a.agents, writer.id);
  const original = a.agents.readTransferHistory(writer.id)[0]?.messages ?? [];
  fake.flags.private = false;
  pass(
    "public repository refused",
    (await A.sync.request({ action: "start" })).error === "private" && fake.blobs.size === 0,
  );
  fake.flags.private = true;
  fake.flags.reservedDefault = true;
  pass("default branch refused", (await A.sync.request({ action: "start" })).error === "private" && !fake.current());
  fake.flags.reservedDefault = false;
  fake.flags.lostReply = true;
  const firstAttempt = await A.sync.request({ action: "start" });
  pass("first save not confirmed on timeout", !!firstAttempt.error && !firstAttempt.lastSaved && A.paused());
  const initial = await A.sync.request({ action: "list" });
  pass("a backup without hidden text has no notice about it", !initial.warnings.some((w) => /hidden text/i.test(w)));
  pass("first encrypted session", !!initial.versions[0] && !initial.error, JSON.stringify(initial));
  const firstId = initial.versions[0]?.id ?? "";
  pass(
    "ciphertext only",
    [...fake.blobs.values()].every((blob) => !Buffer.from(blob, "base64").includes("Session writer")),
  );
  await assert.rejects(fake.wrongKey.head());
  const before = fake.commits.size;
  A.sync.tick();
  await A.sync.request({ action: "status" });
  pass("unchanged timer saves nothing", fake.commits.size === before);
  a.agents.createMemory({ agentId: writer.id, text: "After turn" });
  const stable = fake.current();
  const reader = await fake.connect();
  for (const key of ["failUpload", "corruptNewPart", "failSwitch"] as const) {
    fake.flags[key] = true;
    const refused = await A.sync.request({ action: "save" });
    fake.flags[key] = false;
    const previous = (await reader.head()).versions[0];
    assert.ok(previous);
    await reader.download(previous, join(root, `${key}.zip`));
    pass(
      `${key} retains the last verified archive`,
      !!refused.error && fake.current() === stable && previous.id === firstId,
    );
  }
  A.sync.changed(true);
  const updated = await A.sync.request({ action: "status" });
  const id = updated.versions[0]?.id ?? "";
  pass("turn completion replaces the only snapshot", !!id && id !== firstId && updated.versions.length === 1);
  pass("obsolete preview refused", (await B.sync.request({ action: "preview", id: firstId })).error === "integrity");
  fake.reads.length = 0;
  const occupied = await B.sync.request({ action: "preview", id });
  const blank = fake.metrics();
  pass(
    "blank destination independently reads all parts",
    blank.dataReads === blank.uniqueParts && blank.dataReads > 1,
    JSON.stringify(occupied),
  );
  pass(
    "missing account reported before import",
    occupied.warnings.some((w) => w.includes("Session models")),
    JSON.stringify(occupied),
  );
  pass(
    "another writer refused",
    (await B.sync.request({ action: "restore", id })).error === "conflict" && !b.agents.listAgents().length,
  );
  fake.flags.offline = true;
  pass("offline transfer not confirmed", !!(await A.sync.request({ action: "handoff" })).error);
  fake.flags.offline = false;
  const released = await A.sync.request({ action: "handoff" });
  pass("A pauses before releasing", A.paused() && released.phase === "standby", JSON.stringify(released));
  const restarted = await create(a, "a");
  pass("A remains paused at restart", restarted.paused());
  const latest = released.versions[0]?.id ?? "";
  fake.flags.corrupt = true;
  pass("tampering refused", (await B.sync.request({ action: "preview", id: latest })).error === "integrity");
  fake.flags.corrupt = false;
  const broken = profile("sync-incomplete");
  await runCauseEffect(broken.agents.initialize());
  broken.serverPreferences.timezone = "Europe/Warsaw";
  const damagedHost = await create(broken, "incomplete", true);
  await damagedHost.sync.request({ action: "preview", id: latest });
  const partial = await damagedHost.sync.request({ action: "restore", id: latest });
  pass(
    "missing file after import fails verification before claim",
    partial.phase === "failed" &&
      partial.error === "incomplete" &&
      damagedHost.paused() &&
      broken.serverPreferences.timezone === "Europe/Warsaw" &&
      !(await reader.head()).writer,
    JSON.stringify(partial),
  );
  damagedHost.schedule.dispose();
  await damagedHost.sync.stop();
  await runCauseEffect(broken.agents.stop());
  const previousParts = new Set((await reader.head()).versions[0]?.parts.map((p) => p.hash));
  fake.reads.length = 0;
  await B.sync.request({ action: "preview", id: latest });
  const restored = await B.sync.request({ action: "restore", id: latest });
  pass(
    "B waits for review",
    restored.phase === "review" && B.paused() && !(await reader.head()).writer,
    JSON.stringify(restored),
  );
  const copy = b.agents.listAgents()[0];
  assert.ok(copy);
  pass(
    "agent data, profile and routine moved",
    b.agents.listMemories(copy.id).length === 2 &&
      b.profiles.list().length === 1 &&
      b.agents.listRoutines(copy.id).length === 1,
  );
  const messages = b.agents.readTransferHistory(copy.id)[0]?.messages ?? [];
  pass(
    "no duplicate or missing messages",
    messages.length === original.length && messages.some((m) => m.text === HISTORY_MARK),
  );
  pass(
    "emoji reaction survives",
    messages.some((m) => m.reaction === "👍" || JSON.stringify(m.reactions ?? []).includes("👍")),
  );
  const attachment = messages.find((m) => m.text === HISTORY_MARK)?.attachments?.[0];
  assert.ok(attachment);
  const stored = await runCauseEffect(b.mailbox.resolveAttachment(attachment.id));
  assert.ok(stored);
  pass("attachment recovered", (await readFile(stored.path, "utf8")) === HISTORY_MARK);
  const restoredThreads = b.agents.channels.store.threadIds(b.agents.channels.store.listedIds()[0] ?? "");
  pass("channel thread moved", restoredThreads.length === 1);
  pass(
    "child thread messages restored",
    b.agents.channels.store.messages(restoredThreads[0] ?? "").some((m) => m.message.text === "Notes in child"),
  );
  pass("file moved", (await readFile(join(copy.workspacePath, "sample.txt"), "utf8")) === "only in fixture");
  await assert.rejects(readFile(join(copy.workspacePath, ".env")));
  await B.sync.request({ action: "restore", id: latest });
  pass("no duplicate on retry", b.agents.listAgents().length === 1);
  A.makeDue();
  B.makeDue();
  await new Promise((done) => setTimeout(done, 40));
  pass("due timers remain paused on standby and in review after wake", A.fired() === 0 && B.fired() === 0);
  fake.flags.failSwitch = true;
  const failedClaim = await B.sync.request({ action: "accept" });
  fake.flags.failSwitch = false;
  pass("failed claim keeps B paused", !!failedClaim.error && B.paused() && !(await reader.head()).writer);
  fake.flags.lostReply = true;
  const uncertain = await B.sync.request({ action: "accept" });
  pass("unconfirmed claim does not run schedules", !!uncertain.error && B.paused());
  await B.sync.request({ action: "accept" });
  pass(
    "no repeated block downloads for restore, review and claim",
    fake.metrics().dataReads === 0,
    JSON.stringify(fake.metrics()),
  );
  await waitFor("B runs the due schedule", () => B.fired() > 0, 2000);
  pass("only new owner fires due schedule", A.fired() === 0 && B.fired() === 1);
  pass("only B schedules", A.paused() && !B.paused());
  b.agents.createMemory({ agentId: copy.id, text: "From B" });
  B.sync.tick();
  const saved = await B.sync.request({ action: "status" });
  pass(
    "timer saves changed data",
    saved.versions.length === 1 && saved.versions[0]?.id !== latest,
    JSON.stringify(saved),
  );
  await rm(join(copy.workspacePath, "obsolete.txt"));
  const growth = [fake.metrics()];
  for (let n = 1; n <= 4; n++) {
    await writeFile(join(copy.workspacePath, "sample.txt"), `changed on B ${n}`);
    const revision = await B.sync.request({ action: "save" });
    assert.ok(!revision.error);
    growth.push(fake.metrics());
  }
  await writeFile(join(copy.workspacePath, "last.txt"), "final edit");
  const beforeHandoff = fake.current();
  fake.flags.failSwitch = true;
  const interrupted = await B.sync.request({ action: "handoff" });
  fake.flags.failSwitch = false;
  pass(
    "interrupted final save leaves old archive and writer intact",
    interrupted.phase === "sending" && !!interrupted.error && beforeHandoff === fake.current() && B.paused(),
  );
  fake.flags.lostReply = true;
  pass(
    "lost response leaves schedules paused",
    (await B.sync.request({ action: "handoff" })).phase === "sending" && B.paused(),
  );
  const reconciled = await B.sync.request({ action: "list" });
  const selected = reconciled.versions[0]?.id ?? "";
  pass(
    "reconcile lost response against the new snapshot",
    reconciled.phase === "standby" &&
      !reconciled.error &&
      selected !== saved.versions[0]?.id &&
      reconciled.lastSaved === reconciled.versions[0]?.date,
  );
  const returning = (await reader.head()).versions[0];
  assert.ok(returning);
  const localEdit = join(writer.workspacePath, "sample.txt");
  await writeFile(localEdit, "unsent on A");
  a.serverPreferences.timezone = "Europe/Warsaw";
  fake.reads.length = 0;
  const warning = await A.sync.request({ action: "preview", id: selected });
  const delta = fake.metrics();
  const requested = new Set(fake.reads);
  pass(
    "only changed or missing remote blocks requested",
    returning.parts.every((part) => requested.has(part.sha) === !previousParts.has(part.hash)),
  );
  pass(
    "local unsent changes warned before switching",
    warning.occupied && warning.warnings.some((w) => w.includes("unsent")),
    JSON.stringify(warning),
  );
  pass(
    "missed saves reuse verified unchanged files",
    delta.dataReads > 0 && delta.dataReads < delta.uniqueParts && delta.dataBytes < returning.bytes,
    JSON.stringify(delta),
  );
  await writeFile(localEdit, "changed after preview");
  pass("new local edit invalidates confirmation", (await A.sync.request({ action: "fresh" })).error === "changed");
  await A.sync.request({ action: "preview", id: selected });
  pass("populated destination refused", (await A.sync.request({ action: "restore", id: selected })).error === "busy");
  pass("switch to empty workspace", (await A.sync.request({ action: "fresh" })).phase === "restart");
  pass("old workspace remains intact", (await readFile(localEdit, "utf8")) === "changed after preview");
  const prefs = join(root, "a", "session-local-preferences");
  const kept = await readdir(prefs);
  pass(
    "unsent machine preferences remain local",
    kept.length === 1 && (await readFile(join(prefs, kept[0] ?? ""), "utf8")).includes("Europe/Warsaw"),
  );
  // Server settings live outside the workspace, so the empty workspace starts with the same ones.
  Object.assign(back.serverPreferences, a.serverPreferences);
  const A2 = await create(back, "a");
  pass("older backup cannot be selected", (await A2.sync.request({ action: "preview", id })).error === "integrity");
  await A2.sync.request({ action: "preview", id: selected });
  const returned = await A2.sync.request({ action: "restore", id: selected });
  pass(
    "return to A with all memories",
    returned.phase === "review" && back.agents.listMemories(back.agents.listAgents()[0]?.id ?? "").length === 3,
    JSON.stringify(returned),
  );
  const returnedAgent = back.agents.listAgents()[0];
  assert.ok(returnedAgent);
  pass(
    "final edit restored after lost reply",
    (await readFile(join(returnedAgent.workspacePath, "last.txt"), "utf8")) === "final edit",
  );
  const returnedMessages = back.agents.readTransferHistory(returnedAgent.id)[0]?.messages ?? [];
  const returnedAttachment = returnedMessages.find((m) => m.text === HISTORY_MARK)?.attachments?.[0];
  assert.ok(returnedAttachment);
  const returnedFile = await runCauseEffect(back.mailbox.resolveAttachment(returnedAttachment.id));
  assert.ok(returnedFile);
  pass(
    "A round trip keeps chats, files, channels, profiles and routines",
    returnedMessages.length === original.length &&
      (await readFile(returnedFile.path, "utf8")) === HISTORY_MARK &&
      (await readFile(join(returnedAgent.workspacePath, "sample.txt"), "utf8")) === "changed on B 4" &&
      (await readFile(join(returnedAgent.workspacePath, "stable.dat"))).equals(stableFile) &&
      back.agents.channels.store.threadIds(back.agents.channels.store.listedIds()[0] ?? "").length === 1 &&
      back.profiles.list().length === 1 &&
      back.agents.listRoutines(returnedAgent.id).length === 1,
  );
  for (const [name, host, timezone] of [
    ["B", b, "Asia/Ho_Chi_Minh"],
    ["A", back, "Europe/Warsaw"],
  ] as const) {
    const skills = await runCauseEffect(host.library.list());
    pass(
      `server settings, shared file and skill on ${name}`,
      host.serverPreferences.timezone === timezone &&
        skills.length === 1 &&
        (await readFile(join(host.store.sharedRoot, "shared-session.txt"), "utf8")) === "Shared fixture",
      JSON.stringify({ timezone: host.serverPreferences.timezone, skills: skills.length }),
    );
  }
  await assert.rejects(readFile(join(returnedAgent.workspacePath, "obsolete.txt")), { code: "ENOENT" });
  pass(
    "deletion only applied to new workspace",
    (await readFile(join(writer.workspacePath, "obsolete.txt"), "utf8")) === "delete after handoff",
  );
  await A2.sync.request({ action: "accept" });
  pass("restarts and acceptance do not repeat downloads", fake.metrics().dataReads === delta.dataReads);
  mkdirSync(OUT, { recursive: true });
  await writeFile(
    join(OUT, "session-metrics.json"),
    JSON.stringify(
      {
        mock: true,
        blank,
        delta,
        returningBytes: returning.bytes,
        returnIndexBytesIncludingRetries: fake.metrics().indexBytes,
        growth: growth.map(({ currentBytes, retainedBlobBytes }) => ({ currentBytes, retainedBlobBytes })),
      },
      null,
      2,
    ),
  );
  pass("only A schedules", !A2.paused() && B.paused());
  for (let i = 0; i < 6; i++) {
    await writeFile(join(returnedAgent.workspacePath, "sample.txt"), `revision ${i}`);
    const old = fake.current();
    const status = await A2.sync.request({ action: "save" });
    assert.ok(!status.error && old !== fake.current() && status.versions.length === 1);
  }
  pass(
    "only one reachable commit after repeated saves",
    fake.commits.size > 6 && [...fake.commits.values()].every((c) => c.parents.length === 0),
  );
  const repo = await fake.connect();
  const oldPart = (await repo.head()).versions[0]?.parts[0]?.sha ?? "";
  const oldBlob = Buffer.from(fake.blobs.get(oldPart) ?? "", "base64");
  oldBlob[15] = (oldBlob[15] ?? 0) ^ 1;
  fake.blobs.set(oldPart, oldBlob.toString("base64"));
  const beforeDamage = fake.current();
  const damagedRelease = await A2.sync.request({ action: "handoff" });
  pass(
    "a damaged part on GitHub stops the handoff",
    damagedRelease.error === "integrity" &&
      damagedRelease.phase === "sending" &&
      A2.paused() &&
      fake.current() === beforeDamage,
    JSON.stringify(damagedRelease),
  );
  const repairedRelease = await A2.sync.request({ action: "handoff" });
  pass(
    "the next handoff attempt replaces the damaged part",
    repairedRelease.phase === "standby" && !repairedRelease.error && !(await repo.head()).writer,
    JSON.stringify(repairedRelease),
  );
  const head = await repo.head();
  const beforeSecrets = fake.commits.size;
  const blockedFile = join(root, "sensitive.txt");
  await writeFile(blockedFile, "password=fake-test-only");
  const meta = { agents: 1, profiles: 0, channels: 0, warnings: [] };
  await assert.rejects(repo.upload(blockedFile, meta, head));
  pass("recognizable secrets refused", fake.commits.size === beforeSecrets);
  const bytes = randomBytes(4 * 1024 * 1024 + 32);
  await writeFile(blockedFile, bytes);
  const parts = await repo.upload(blockedFile, meta, head);
  const downloaded = join(root, "verified.dat");
  await repo.download(parts, downloaded);
  pass("multiple encrypted parts verified", parts.parts.length === 2 && bytes.equals(await readFile(downloaded)));
  const cachedCount = fake.blobs.size;
  const target = await fake.connect();
  const cacheRoot = join(root, "seeded");
  target.useCache(cacheRoot);
  const local = join(root, "old-blocks.dat");
  await writeFile(local, bytes.subarray(0, 4 * 1024 * 1024));
  await target.inspectLocal(local, [], parts);
  const missing = parts.parts[1];
  assert.ok(missing);
  fake.reads.length = 0;
  fake.flags.failRead = missing.sha;
  await assert.rejects(target.download(parts, join(root, "incomplete.dat")));
  fake.flags.failRead = "";
  await target.download(parts, join(root, "retried.dat"));
  pass(
    "cold local scan reuses matching data and retries only missing part",
    fake.reads.join() === missing.sha && bytes.equals(await readFile(join(root, "retried.dat"))),
  );
  const blockRoot = join(cacheRoot, "session-block-cache-v1");
  const dir = join(blockRoot, (await readdir(blockRoot))[0] ?? "");
  const bad = join(dir, `${missing.sha}.block`);
  const damaged = await readFile(bad);
  damaged[0] = (damaged[0] ?? 0) ^ 1;
  await writeFile(bad, damaged);
  fake.reads.length = 0;
  await target.download(parts, join(root, "repaired.dat"));
  pass(
    "same-size corrupt block refetched alone",
    fake.reads.join() === missing.sha && bytes.equals(await readFile(join(root, "repaired.dat"))),
  );
  await writeFile(blockedFile, bytes.subarray(0, bytes.length - 1));
  const changedParts = await repo.upload(blockedFile, meta, { ...head, versions: [parts] });
  pass(
    "unchanged block reused",
    changedParts.parts[0]?.sha === parts.parts[0]?.sha && fake.blobs.size === cachedCount + 1,
  );
  await assert.rejects(repo.publish(head, head.writer, [parts, ...head.versions]));
  pass("multi-version publication rejected", fake.current() === head.sha);
  const races = await Promise.allSettled([
    repo.publish(head, randomUUID(), head.versions),
    repo.publish(head, randomUUID(), head.versions),
  ]);
  pass("only one concurrent conditional update", races.filter((r) => r.status === "fulfilled").length === 1);
  for (const host of [A, B, A2, restarted]) {
    host.schedule.dispose();
    await host.sync.stop();
  }
  for (const host of [a, b, back]) await runCauseEffect(host.agents.stop());
}

try {
  await writeFile(fakeCodexScript, FAKE_CODEX, { mode: 0o755 });
  if (process.platform === "win32") await writeFile(fakeCodex, `@node "%~dp0codex" %*\r\n`);
  if (process.argv.includes("--session-files-only")) await checkSessionFiles();
  else {
    await checkSessionParts();
    await checkSessionFiles();
    await checkSessionSync();
    await checkSessionSettings();
    await checkSessionConnection();
    if (!process.argv.includes("--session-only")) await checkEverything();
  }
  report.passed = true;
} catch (error) {
  report.error = error instanceof Error ? (error.stack ?? error.message) : String(error);
  process.exitCode = 1;
} finally {
  mkdirSync(OUT, { recursive: true });
  writeFileSync(
    join(OUT, process.argv.includes("--session-only") ? "session-report.json" : "report.json"),
    `${JSON.stringify(report, null, 2)}\n`,
  );
  process.stdout.write(
    `${JSON.stringify({ passed: report.passed, checks: report.checks.length, error: report.error }, null, 2)}\n`,
  );
  await rm(root, { recursive: true, force: true }).catch(() => undefined);
  process.exit();
}

async function checkEverything() {
  await checkRoutineThreads();
  const source = profile("source");
  const target = profile("target");
  const released = profile("released");
  const copied = profile("copied");
  const copiedOnPhone = profile("copied-on-phone");
  await runCauseEffect(source.agents.initialize());
  await runCauseEffect(target.agents.initialize());
  await runCauseEffect(released.agents.initialize());
  await runCauseEffect(copied.agents.initialize());
  await runCauseEffect(copiedOnPhone.agents.initialize());

  const create = (name: string) =>
    runCauseEffect(
      source.agents.createAgentProfile({
        name,
        description: `${name} agent.`,
        avatarSeed: name.toLowerCase(),
        avatarHue: null,
      }),
    );
  const writer = await create("Writer");
  const editor = await create("Editor");
  source.agents.createMemory({ agentId: writer.id, text: "The user writes in British English." });
  const archivedMemory = source.agents.createMemory({ agentId: writer.id, text: "The 2025 style guide is retired." });
  source.agents.archiveMemory({ agentId: writer.id, memoryId: archivedMemory.id });
  const inclusionTexts = Array.from({ length: 30 }, (_, index) => `Inclusion fact ${index + 1}.`);
  const wantedInclusion = (index: number) => ({
    inclusion: index % 10 === 0 ? ("essential" as const) : ("searchable" as const),
    userControlled: index % 3 === 0,
  });
  const inclusionMemories = inclusionTexts.map((text, index) => ({
    memoryId: source.agents.createMemory({ agentId: editor.id, text }).id,
    ...wantedInclusion(index),
  }));
  source.agents.restoreMemorySelection(
    editor.id,
    inclusionMemories.filter((memory) => !memory.userControlled),
  );
  const sourceRevisions = new Map(
    source.agents.getMemorySelection(editor.id).selections.map((selection) => [selection.memoryId, selection.revision]),
  );
  source.agents.setMemoryInclusion({
    agentId: editor.id,
    changes: inclusionMemories
      .filter((memory) => memory.userControlled)
      .map(({ memoryId, inclusion }) => ({
        memoryId,
        inclusion,
        expectedRevision: sourceRevisions.get(memoryId) ?? 0,
      })),
  });
  const sourceInclusions = new Map(
    source.agents.getMemorySelection(editor.id).selections.map((selection) => [selection.memoryId, selection]),
  );
  pass(
    "the source agent has the memory inclusions that the user and the agent chose",
    inclusionMemories.every(
      (memory) =>
        sourceInclusions.get(memory.memoryId)?.inclusion === memory.inclusion &&
        sourceInclusions.get(memory.memoryId)?.userControlled === memory.userControlled,
    ),
    JSON.stringify([...sourceInclusions.values()]),
  );
  const routine = source.agents.createRoutine({
    agentId: writer.id,
    name: "Morning notes",
    instruction: "Summarise yesterday's notes.",
    active: true,
    timezone: "UTC",
    schedule: { kind: "daily", time: "08:00" },
  });
  const catalogLink = {
    listingId: "curated-writer",
    versionId: "writer-v3",
    version: 3,
    skillIds: ["writer-style"],
    routineIds: [routine.id, "routine-not-in-file"],
  };
  source.agents.setMarketplaceSource(writer.id, catalogLink);
  await runCauseEffect(source.agents.updateAgent({ agentId: editor.id, computerUse: false, allowAutomation: true }));
  const archivist = await create("Archivist");
  const keeper = await create("Keeper");
  for (const agent of [archivist, keeper]) {
    source.agents.createRoutine({
      agentId: agent.id,
      name: "Night backup",
      instruction: "Back up the notes.",
      active: true,
      timezone: "UTC",
      schedule: { kind: "daily", time: "02:00" },
    });
    await runCauseEffect(source.agents.setAgentHidden({ agentId: agent.id, hidden: true }));
  }
  await runCauseEffect(
    source.events.saveRoutine({
      owner: { kind: "agent", id: archivist.id },
      name: "Backup alarm",
      instruction: "Check the backup.",
      active: true,
      timezone: "UTC",
      trigger: { kind: "webhook", eventType: "backup.failed", filters: [] },
    }),
  );
  source.pins.add(writer.id);
  source.folderPins.add(editor.id);
  source.levels.set(writer.id, "needs-me");
  source.approvals.set(editor.id, false);

  const notePath = join(root, "shelf-note.txt");
  const noteBytes = new TextEncoder().encode(`Note: ${HISTORY_MARK}.\n`);
  await writeFile(notePath, noteBytes);
  const drafts = await runCauseEffect(source.mailbox.prepareAttachments([notePath]));
  await runCauseEffect(
    source.agents.sendMessage({
      agentId: writer.id,
      text: `Remember: ${HISTORY_MARK}.`,
      attachmentDraftIds: drafts.map((draft) => draft.id),
    }),
  );
  await idle(source.agents, writer.id);
  const sourceRun = await runCauseEffect(source.agents.testRoutine({ agentId: writer.id, routineId: routine.id }));
  await idle(source.agents, writer.id);
  const finishedRun = await waitFor("the test run to finish", () =>
    source.agents
      .listRoutineRuns({ agentId: writer.id, routineId: routine.id }, true)
      .find(
        (run) => run.id === sourceRun.id && ["succeeded", "failed", "interrupted", "cancelled"].includes(run.status),
      ),
  );
  const sourceHistory = source.agents.readTransferHistory(writer.id);
  const sourceMain = sourceHistory.find((thread) => thread.main);
  assert.ok(sourceMain, "The source chat has no messages.");
  const answer = sourceMain.messages.findLast((message) => message.author === "assistant");
  assert.ok(answer, "The source chat has no answer.");
  const sideThread = await runCauseEffect(
    source.agents.branchTask(
      { agentId: writer.id, taskId: null, messageId: answer.id, requestId: randomUUID() },
      "local",
    ),
  );
  source.agents.setTaskModel({ agentId: writer.id, taskId: sideThread.id, model: SIDE_THREAD_MODEL });
  const sourceThreads = source.agents.readTransferHistory(writer.id);
  pass(
    "source has its chat, a routine thread and a side thread",
    sourceThreads.length === 3,
    `${sourceThreads.length} chats`,
  );

  const channel = await runCauseEffect(
    source.agents.channels.command(
      {
        type: "save",
        operationId: randomUUID(),
        channelId: randomUUID(),
        draft: {
          name: "Newsroom",
          title: "Daily paper",
          instructions: "Write and edit the daily paper.",
          members: [{ agentId: writer.id }, { agentId: editor.id }],
          leadAgentId: editor.id,
          isolated: true,
          icon: { name: "book", hue: 210 },
        },
      },
      { id: "local", name: "You" },
    ),
  );
  const longDesk = await runCauseEffect(
    source.agents.channels.command(
      {
        type: "save",
        operationId: randomUUID(),
        channelId: randomUUID(),
        draft: {
          name: "Long desk",
          title: "",
          instructions: "Short.",
          members: [{ agentId: writer.id }],
          leadAgentId: null,
        },
      },
      { id: "local", name: "You" },
    ),
  );
  await runCauseEffect(
    source.agents.channels.command(
      { type: "set-parallel-limit", operationId: randomUUID(), channelId: channel.id, limit: 5 },
      { id: "local", name: "You" },
    ),
  );
  await runCauseEffect(
    source.agents.channels.command(
      { type: "set-assignment-limit", operationId: randomUUID(), channelId: channel.id, limit: 32 },
      { id: "local", name: "You" },
    ),
  );
  source.agents.channels.store.update({ ...longDesk, instructions: "x".repeat(2_500) });
  source.agents.createChannelMemory({ channelId: channel.id, text: "Headlines stay under ten words." });
  source.agents.createChannelRoutine({
    channelId: channel.id,
    name: "Evening edition",
    instruction: "Plan the evening edition.",
    active: true,
    timezone: "UTC",
    schedule: { kind: "daily", time: "17:00" },
  });

  const layoutPath = join(root, "front-page-layout.txt");
  const layoutBytes = new TextEncoder().encode("Lead story left, weather right.\n");
  await writeFile(layoutPath, layoutBytes);
  const channelDrafts = await runCauseEffect(source.mailbox.prepareAttachments([layoutPath]));
  await runCauseEffect(
    source.agents.channels.command(
      {
        type: "send",
        operationId: randomUUID(),
        channelId: channel.id,
        text: "Plan the front page.",
        recipientAgentId: writer.id,
        replyToMessageId: null,
        attachmentDraftIds: channelDrafts.map((draft) => draft.id),
      },
      { id: "local", name: "You" },
    ),
  );
  const sourceChannelMessages = await waitFor("an agent answer in the channel", () => {
    const messages = source.agents.channels.store.messages(channel.id);
    return messages.some((entry) => entry.author.kind === "agent" && entry.message.status === "completed") && messages;
  });

  const hooked = await runCauseEffect(
    source.events.saveRoutine({
      owner: { kind: "agent", id: writer.id },
      name: "Breaking news",
      instruction: "Write a short item.",
      active: true,
      timezone: "UTC",
      trigger: { kind: "webhook", eventType: "news.breaking", filters: [] },
    }),
  );
  source.positions.set(writer.id, [
    { nodeKey: `routine:${routine.id}`, x: 120, y: 40 },
    { nodeKey: `routine:${hooked.routine.id}`, x: 320, y: 40 },
    { nodeKey: `agent:${editor.id}`, x: 520, y: 40 },
  ]);

  const at = { x: 0, y: 0 };
  source.workflows.create(
    {
      title: "Paper pipeline",
      graph: {
        nodes: [
          { id: "hook", kind: "trigger", at, fields: { trigger: "webhook" } },
          {
            id: "slack",
            kind: "trigger",
            at,
            fields: { trigger: "slack", connectionId: "messaging-1", event: "message" },
          },
          {
            id: "telegram",
            kind: "trigger",
            at,
            fields: { trigger: "telegram", connectionId: "messaging-2", event: "mention" },
          },
          { id: "anyChat", kind: "trigger", at, fields: { trigger: "telegram", connectionId: "", event: "mention" } },
          {
            id: "discord",
            kind: "trigger",
            at,
            fields: {
              trigger: "discord",
              connectionId: "messaging-3",
              event: "mention",
              placeId: "channel-1",
              roles: "role-1\nrole-2",
            },
          },
          { id: "reply", kind: "output", at, fields: { target: "telegram", connectionId: "trigger", action: "reply" } },
          { id: "write", kind: "agent", at, fields: { agentId: writer.id, task: "Write it." } },
          { id: "post", kind: "output", at, fields: { target: "chat-channel", channelId: channel.id } },
        ],
        edges: [
          { id: "e1", from: "hook", to: "write", type: "text" },
          { id: "e2", from: "write", to: "post", type: "text" },
        ],
        strokes: [],
      },
    },
    new Date(),
    "saved",
  );

  source.workflows.create({
    title: "Channel digest",
    graph: {
      nodes: [{ id: "post", kind: "output", at, fields: { target: "chat-channel", channelId: channel.id } }],
      edges: [],
      strokes: [],
    },
  });
  source.workflows.create({
    title: "Archive sweep",
    graph: {
      nodes: [{ id: "sweep", kind: "agent", at, fields: { agentId: archivist.id, task: "Sweep the archive." } }],
      edges: [],
      strokes: [],
    },
  });
  const brokenRow = source.workflows.create({
    title: "Broken row",
    graph: { nodes: [{ id: "keep", kind: "text", at, fields: { text: "Keep me." } }], edges: [], strokes: [] },
  });
  source.database.connection
    .prepare("UPDATE workflow_nodes SET fields_json = ? WHERE workflow_id = ?")
    .run('{"text":{"rich":true}}', brokenRow.summary.id);

  Object.assign(source.serverPreferences, {
    timezone: "Europe/Warsaw",
    personality: { responseStyle: "classic" },
    sharedInstructions: {
      enabled: true,
      aboutUser: "I am Ada, an editor in Warsaw.",
      rules: "Write in British English.",
    },
    busyMessageMode: { mode: "steer" },
    agentDefaults: { ...DEFAULT_AGENT_DEFAULTS, commitCoAuthor: !DEFAULT_AGENT_DEFAULTS.commitCoAuthor },
    memoryLimit: { limit: 256 },
    skillLimit: { limit: 64 },
    memoryReview: { interval: 20 },
    skillLearning: { mode: "ask" },
    promptCacheTtl: "1h",
    ownerNotificationLevel: "needs-me",
    browsingMemory: { enabled: false },
    claudeUserSetup: true,
    cacheExpiryCompaction: false,
    backgroundCompaction: true,
    appStudio: false,
    promptSuggestions: false,
    mediaApprovalCredits: {
      agents: false,
      askWhenBlocked: false,
      credits: 250,
      imageModel: "gpt-image-2",
      videoModel: null,
    },
    claudeCompactWindow: 400_000,
    contextCompactionSizes: [
      { provider: "codex", tokens: 300_000 },
      { provider: "pi", tokens: null },
    ],
    machineAlerts: { diskPercent: 70, memoryPercent: 75, cpuPercent: 80, responsibleMemberId: "member-on-old-server" },
    modelVisibility: [{ provider: "codex", hidden: ["gpt-old-model"] }],
    turnLimits: { turnLimit: "unlimited", agentTaskLimit: 6 },
    googleAppsUsage: {
      month: "2026-12",
      calls: { gmail: 640, calendar: 120, drive: 15 },
      paidCredits: 6,
      limitCredits: 40,
    },
  } satisfies typeof source.serverPreferences);

  const skillBundle = (name: string, body: string) =>
    zipSync({
      "SKILL.md": strToU8(`---\nname: ${name}\ndescription: ${name} for the newsroom.\n---\n\n${body}\n`),
    });
  await runCauseEffect(source.library.createFromBundle(skillBundle("Style guide", "Use short headlines.")));
  await runCauseEffect(source.library.createFromBundle(skillBundle("Fact check", "Check two sources.")));
  await runCauseEffect(target.library.createFromBundle(skillBundle("Fact check", "Check one source.")));
  const largeSkillFiles = 400;
  const largeSkill: Record<string, Uint8Array> = {
    "SKILL.md": strToU8("---\nname: Photo desk\ndescription: Photo desk for the newsroom.\n---\n\nUse the photos.\n"),
  };
  for (let index = 1; index < largeSkillFiles; index += 1)
    largeSkill[`photos/${index}.bin`] = new Uint8Array(randomBytes(50 * 1024));
  await runCauseEffect(source.library.createFromBundle(zipSync(largeSkill)));
  const brokenBundle = zipSync({
    ...unzipSync(skillBundle("Broken kit", "Use the script.")),
    "scripts/run.txt": strToU8("run ".repeat(200)),
  });
  const brokenKit = await runCauseEffect(source.library.createFromBundle(brokenBundle));
  const scriptName = "scripts/run.txt";
  brokenBundle[Buffer.from(brokenBundle).indexOf(scriptName) + scriptName.length] = 0xff;
  await writeFile(join(source.library.root, brokenKit.id, String(brokenKit.version), "bundle.zip"), brokenBundle);

  const logoPath = join(root, "server-logo.png");
  const logoBytes = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
    "base64",
  );
  await writeFile(logoPath, logoBytes);
  source.identity.logo = { path: logoPath, mimeType: "image/png" };

  source.members.set("account-ada", {
    accountId: "account-ada",
    server: "needs-me",
    agents: [{ agentId: editor.id, level: "nothing" }],
    pins: [
      { kind: "agent", id: writer.id },
      { kind: "channel", id: channel.id },
    ],
    folderPins: [{ kind: "agent", id: editor.id }],
  });
  source.members.set("account-bob", {
    accountId: "account-bob",
    server: "all",
    agents: [],
    pins: [],
    folderPins: [],
  });
  target.members.set("account-ada", { accountId: "account-ada", server: null, agents: [], pins: [], folderPins: [] });

  const chatsOnly = join(root, "chats-only.zip");
  await runCauseEffect(
    source.transfer.exportTo(chatsOnly, {
      agentIds: [writer.id, editor.id],
      includeFiles: false,
      includeSettings: false,
      includeHistory: true,
      includeChannelMessages: false,
    }),
  );
  {
    const entries = unzipSync(new Uint8Array(await readFile(chatsOnly)));
    const chatsManifest: {
      agents: { history?: string }[];
      channels?: { messages?: string[] }[];
      serverPreferences?: unknown;
    } = JSON.parse(new TextDecoder().decode(entries[INSTANCE_TRANSFER_MANIFEST]));
    pass(
      "a file without channel messages keeps the chats and the channel",
      chatsManifest.agents.some((agent) => agent.history) && (chatsManifest.channels?.length ?? 0) > 0,
    );
    pass(
      "a file without channel messages has none",
      (chatsManifest.channels ?? []).every((channel) => !channel.messages?.length) &&
        !Object.keys(entries).some((name) => /^channels\/[^/]+\/messages-/u.test(name)),
    );
    pass("a file without server preferences has none", chatsManifest.serverPreferences === undefined);
  }

  const file = join(root, "transfer.zip");
  mkdirSync(source.store.sharedRoot, { recursive: true });
  await writeFile(join(source.store.sharedRoot, "keep-local.txt"), "source");
  const exported = await runCauseEffect(
    source.transfer.exportTo(file, {
      agentIds: [writer.id, editor.id, archivist.id, keeper.id],
      includeFiles: true,
      includeSettings: true,
      includeHistory: true,
      includeChannelMessages: true,
      includeServerPreferences: true,
    }),
  );
  report.exportWarnings = exported.warnings;
  const archive = unzipSync(new Uint8Array(await readFile(file)));
  report.archiveEntries = Object.keys(archive).length;
  const manifestBytes = archive[INSTANCE_TRANSFER_MANIFEST];
  assert.ok(manifestBytes, "The file has no manifest.");
  const manifest: {
    agents: {
      name: string;
      preferences?: { hidden?: boolean; hiddenWorks?: boolean };
      memories: { text: string; inclusion?: string; agentInclusion?: string }[];
    }[];
    serverPreferences?: {
      timezone?: unknown;
      promptCacheTtl?: unknown;
      ownerNotificationLevel?: unknown;
      claudeCompactWindow?: unknown;
    };
    settings?: { workflows?: { title: string; format?: unknown; graph: unknown }[] };
  } = JSON.parse(new TextDecoder().decode(manifestBytes));
  const fileWorkflows = manifest.settings?.workflows ?? [];
  const paperInFile = fileWorkflows.find((workflow) => workflow.title === "Paper pipeline");
  pass("the file gives the graph format of each workflow", paperInFile?.format === 1, JSON.stringify(paperInFile));
  fileWorkflows.push(
    {
      title: "Newer steps",
      format: 99,
      graph: {
        nodes: [
          { id: "start", kind: "trigger", at, fields: { trigger: "manual" } },
          { id: "future", kind: "hologram", at, fields: { stepName: "Hologram", depth: 3 } },
          { id: "after", kind: "llm", at, fields: { prompt: "Sum it up." } },
        ],
        edges: [
          { id: "in", from: "start", to: "future", type: "text" },
          { id: "out", from: "future", to: "after", type: "text" },
          { id: "beam", from: "start", to: "after", type: "light" },
          { id: "kept", from: "start", to: "after", type: "text" },
        ],
        strokes: [],
      },
    },
    {
      title: "Linked media",
      graph: {
        nodes: [
          { id: "listen", kind: "trigger", at, fields: { trigger: "discord", connectionId: "", event: "mention" } },
          { id: "pic", kind: "asset", at, fields: { fileId: "source-attachment-1", file: "cover.png" } },
          {
            id: "clip",
            kind: "image",
            at,
            fields: { media: "video", firstFrame: "pic", lastFrame: "pic", prompt: "Move." },
          },
          {
            id: "reply",
            kind: "output",
            at,
            fields: { target: "discord", connectionId: "trigger", placeId: "trigger", message: "Done." },
          },
        ],
        edges: [
          { id: "frame", from: "pic", to: "clip", type: "image" },
          { id: "say", from: "listen", to: "reply", type: "text" },
        ],
        strokes: [],
      },
    },
    {
      title: "Huge notes",
      graph: {
        nodes: Array.from({ length: 60 }, (_, index) => ({
          id: `note-${index}`,
          kind: "text",
          at,
          fields: { text: "x".repeat(20_000) },
        })),
        edges: [],
        strokes: [],
      },
    },
  );
  pass(
    "the file has the server preferences",
    manifest.serverPreferences?.timezone === "Europe/Warsaw" &&
      manifest.serverPreferences.ownerNotificationLevel === "needs-me",
    JSON.stringify(manifest.serverPreferences),
  );
  if (manifest.serverPreferences) {
    manifest.serverPreferences.promptCacheTtl = "9h";
    manifest.serverPreferences.claudeCompactWindow = null;
  }
  target.serverPreferences.claudeCompactWindow = 200_000;
  const filePreferences = (name: string) => manifest.agents.find((agent) => agent.name === name)?.preferences;
  pass(
    "the file says that its hidden agents work",
    ["Archivist", "Keeper"].every(
      (name) => filePreferences(name)?.hidden === true && filePreferences(name)?.hiddenWorks === true,
    ),
    JSON.stringify([filePreferences("Archivist"), filePreferences("Keeper")]),
  );
  delete filePreferences("Archivist")?.hiddenWorks;
  const fileMemories = (name: string) => manifest.agents.find((agent) => agent.name === name)?.memories ?? [];
  pass(
    "the file keeps which memories the agent chose to use in every chat",
    fileMemories("Editor").filter((memory) => memory.agentInclusion !== undefined).length === 20 &&
      fileMemories("Editor").filter((memory) => memory.inclusion !== undefined).length === 10,
    JSON.stringify(fileMemories("Editor")),
  );
  for (const memory of fileMemories("Writer")) delete memory.agentInclusion;
  archive[INSTANCE_TRANSFER_MANIFEST] = new TextEncoder().encode(JSON.stringify(manifest));
  await writeFile(file, zipSync(archive));
  pass(
    "Shared/Transfers is not copied as files",
    !Object.keys(archive).some((name) => name.toLowerCase().startsWith("shared/transfers/")),
  );

  await checkIncompleteTransfer(file, archive);
  const preview = await runCauseEffect(target.transfer.stage(file));
  pass("preview offers each agent", preview.agents.length === 4);
  const published: { channelId: string; revision: number }[] = [];
  target.agents.on("event", (event: AgentEvent) => {
    if (event.type === "channels-changed") published.push({ channelId: event.channelId, revision: event.revision });
  });
  const result = await runCauseEffect(
    target.transfer.apply({
      token: preview.token,
      keys: preview.agents.map((agent) => agent.key),
      includeSettings: true,
      includeServerPreferences: true,
    }),
  );
  report.importWarnings = result.warnings;
  pass(
    "the host copies a new shared file",
    (await readFile(join(target.store.sharedRoot, "keep-local.txt"), "utf8")) === "source",
  );
  const releasedPreview = await runCauseEffect(released.transfer.stage(file));
  pass("the preview says that the file has server preferences", releasedPreview.hasServerPreferences === true);
  const releasedResult = await runCauseEffect(
    released.transfer.apply({
      token: releasedPreview.token,
      keys: releasedPreview.agents.filter((agent) => agent.name === "Editor").map((agent) => agent.key),
      includeSettings: true,
    }),
  );
  pass(
    "an import without server preferences, as a released client sends, replaces none of them",
    released.serverPreferences.timezone === null &&
      released.serverPreferences.personality.responseStyle === "natural" &&
      released.serverPreferences.sharedInstructions.rules === "" &&
      released.identity.saved.length === 0 &&
      !released.identity.name.endsWith("source") &&
      !releasedResult.warnings.some((warning) => warning.includes("server preference")),
    JSON.stringify({ timezone: released.serverPreferences.timezone, saved: released.identity.saved.length }),
  );
  const {
    promptCacheTtl: _ttl,
    claudeCompactWindow: _sourceClaudeSize,
    ...movedPreferences
  } = {
    ...source.serverPreferences,
    machineAlerts: { ...source.serverPreferences.machineAlerts, responsibleMemberId: null },
  };
  const {
    promptCacheTtl: targetTtl,
    claudeCompactWindow: targetClaudeSize,
    ...arrivedPreferences
  } = target.serverPreferences;
  pass(
    "the server preferences arrive",
    JSON.stringify(arrivedPreferences) === JSON.stringify(movedPreferences),
    JSON.stringify(target.serverPreferences),
  );
  pass("a server preference that is not valid is left out", targetTtl === "5m", targetTtl);
  pass(
    "a file from an older host with no Claude context size keeps the size of this host",
    targetClaudeSize === 200_000,
    String(targetClaudeSize),
  );
  const targetSkills = await runCauseEffect(target.library.list());
  const factCheck = targetSkills.filter((skill) => skill.slug === "fact-check");
  pass(
    "a shared skill that no agent has moves",
    targetSkills.some((skill) => skill.slug === "style-guide"),
    JSON.stringify(targetSkills.map((skill) => skill.slug)),
  );
  pass(
    "a damaged shared skill gives a warning and does not stop the export",
    exported.warnings.some((warning) => /shared skill/iu.test(warning)) &&
      !targetSkills.some((skill) => skill.slug === "broken-kit"),
    JSON.stringify(exported.warnings),
  );
  const photoDesk = targetSkills.find((skill) => skill.slug === "photo-desk");
  const movedPhotos = photoDesk
    ? unzipSync(await runCauseEffect(target.library.bundle(photoDesk.id, photoDesk.version)))
    : {};
  pass(
    "a shared skill with 400 files and 20 MB moves with every file",
    Object.keys(movedPhotos).length === largeSkillFiles &&
      Object.entries(largeSkill).every(
        ([name, bytes]) => name === "SKILL.md" || sha(movedPhotos[name] ?? new Uint8Array()) === sha(bytes),
      ),
    String(Object.keys(movedPhotos).length),
  );
  pass(
    "a shared skill with a name that is already here is not replaced",
    factCheck.length === 1 &&
      factCheck[0]?.version === 1 &&
      factCheck[0].instructions.includes("one source") &&
      result.warnings.some((warning) => warning.includes("Fact check")),
    JSON.stringify(factCheck.map((skill) => ({ version: skill.version, instructions: skill.instructions }))),
  );
  const savedIdentity = target.identity.saved.at(-1);
  pass(
    "the server name and logo arrive through the save of Server settings",
    target.identity.name === "Newsroom source" &&
      savedIdentity?.logo?.mimeType === "image/png" &&
      sha(savedIdentity.logo.bytes) === sha(logoBytes),
    JSON.stringify({ name: target.identity.name, saved: target.identity.saved.length }),
  );
  pass(
    "the import says that one server preference was left out",
    result.warnings.some((warning) => warning.includes("1 server preference")),
    JSON.stringify(result.warnings),
  );
  pass("each agent is imported", result.agents.length === 4 && result.skipped.length === 0);
  const byName = (name: string): AgentSummary => {
    const agent = target.agents.listAgents().find((candidate) => candidate.name === name);
    assert.ok(agent, `${name} is missing.`);
    return agent;
  };
  const newWriter = byName("Writer");
  const newRoutine = target.agents.listRoutines(newWriter.id).find((item) => item.name === "Morning notes");
  pass(
    "a catalog agent keeps its catalog link with the new routine IDs",
    newRoutine !== undefined &&
      JSON.stringify(newWriter.marketplaceSource) === JSON.stringify({ ...catalogLink, routineIds: [newRoutine.id] }) &&
      byName("Editor").marketplaceSource === undefined,
    JSON.stringify({ writer: newWriter.marketplaceSource, editor: byName("Editor").marketplaceSource }),
  );
  const newRuns = newRoutine
    ? target.agents.listRoutineRuns({ agentId: newWriter.id, routineId: newRoutine.id }, true)
    : [];
  const movedRun = newRuns.find((run) => run.createdAt === finishedRun.createdAt);
  pass(
    "the run history of a routine moves as finished runs with their times",
    movedRun !== undefined &&
      movedRun.id !== finishedRun.id &&
      movedRun.status === finishedRun.status &&
      movedRun.source === "test" &&
      movedRun.triggerId === null &&
      movedRun.deliveryId === null,
    JSON.stringify({ finishedRun, newRuns }),
  );
  const runMessages = target.agents
    .readTransferHistory(newWriter.id)
    .flatMap((thread) => thread.messages)
    .filter((message) => message.routine);
  pass(
    "the chat names the imported run and routine",
    runMessages.length > 0 &&
      runMessages.every(
        (message) => message.routine?.runId === movedRun?.id && message.routine?.routineId === newRoutine?.id,
      ),
    JSON.stringify(runMessages.map((message) => message.routine)),
  );
  const newEditor = byName("Editor");

  pass(
    "memories move",
    target.agents.listMemories(newWriter.id).some((memory) => memory.text === "The user writes in British English."),
  );
  const movedInclusions = (agentId: string) => {
    const selections = new Map(
      target.agents.getMemorySelection(agentId).selections.map((selection) => [selection.memoryId, selection]),
    );
    return target.agents.listMemories(agentId).map((memory) => ({
      text: memory.text,
      inclusion: selections.get(memory.id)?.inclusion,
      userControlled: selections.get(memory.id)?.userControlled,
    }));
  };
  const editorInclusions = movedInclusions(newEditor.id);
  pass(
    "each memory keeps its inclusion and who chose it",
    editorInclusions.length === inclusionTexts.length &&
      editorInclusions.every((entry) => {
        const wanted = wantedInclusion(inclusionTexts.indexOf(entry.text));
        return entry.inclusion === wanted.inclusion && entry.userControlled === wanted.userControlled;
      }),
    JSON.stringify(editorInclusions),
  );
  pass(
    "a memory from a file without inclusions gets a place in every chat while the budget allows",
    JSON.stringify(movedInclusions(newWriter.id)) ===
      JSON.stringify([{ text: "The user writes in British English.", inclusion: "essential", userControlled: false }]),
    JSON.stringify(movedInclusions(newWriter.id)),
  );
  pass(
    "archived memories move and stay archived",
    target.agents
      .listArchivedMemories(newWriter.id)
      .some((memory) => memory.text === "The 2025 style guide is retired.") &&
      !target.agents.listMemories(newWriter.id).some((memory) => memory.text === "The 2025 style guide is retired."),
  );
  pass(
    "routines move",
    target.agents.listRoutines(newWriter.id).some((item) => item.name === routine.name && item.active),
  );
  const newArchivist = byName("Archivist");
  const newKeeper = byName("Keeper");
  const hiddenIds = target.agents.listHiddenAgents().agents.map((agent) => agent.agentId);
  pass(
    "hidden agents stay hidden",
    hiddenIds.includes(newArchivist.id) && hiddenIds.includes(newKeeper.id) && !hiddenIds.includes(newWriter.id),
    JSON.stringify(hiddenIds),
  );
  pass(
    "the routine of a hidden agent that worked stays on",
    target.agents.listRoutines(newKeeper.id).some((item) => item.name === "Night backup" && item.active),
  );
  const archivistRoutines = [
    ...target.agents.listRoutines(newArchivist.id),
    ...(await runCauseEffect(target.events.listRoutines({ owner: { kind: "agent", id: newArchivist.id } }))).filter(
      (item) => item.trigger.kind === "webhook",
    ),
  ];
  pass(
    "the routines of a hidden agent that an older app stopped are added turned off",
    archivistRoutines.length === 2 && archivistRoutines.every((item) => !item.active),
    JSON.stringify(archivistRoutines.map((item) => ({ name: item.name, active: item.active }))),
  );
  const newHooked = (
    await runCauseEffect(target.events.listRoutines({ owner: { kind: "agent", id: newWriter.id } }))
  ).find((item) => item.name === "Breaking news");
  pass(
    "the webhook routine moves with its event type and a new address",
    newHooked?.trigger.kind === "webhook" &&
      newHooked.trigger.eventType === "news.breaking" &&
      hooked.routine.trigger.kind === "webhook" &&
      newHooked.trigger.url !== hooked.routine.trigger.url,
  );
  pass(
    "the user is told about the new webhook address",
    result.warnings.some((warning) => warning.includes("Breaking news") && warning.includes("webhook")),
  );
  const newRoutineId = target.agents.listRoutines(newWriter.id).find((item) => item.name === routine.name)?.id;
  pass(
    "canvas places point to the new routines and agent",
    JSON.stringify(target.positions.get(newWriter.id)) ===
      JSON.stringify([
        { nodeKey: `routine:${newRoutineId}`, x: 120, y: 40 },
        { nodeKey: `routine:${newHooked?.id}`, x: 320, y: 40 },
        { nodeKey: `agent:${newEditor.id}`, x: 520, y: 40 },
      ]),
    JSON.stringify(target.positions.get(newWriter.id)),
  );
  pass("a restriction moves: Computer Use off", newEditor.computerUse === false);
  pass("a permission does not move: Local scripts stay off", newEditor.allowAutomation !== true);
  pass(
    "the user is told to turn Local scripts on again",
    result.warnings.some((warning) => warning.includes("Local scripts")),
  );
  pass(
    "the pin and the notification level move",
    target.pins.has(newWriter.id) && target.levels.get(newWriter.id) === "needs-me",
  );
  pass("the owner's folder pin moves", target.folderPins.has(newEditor.id) && !target.folderPins.has(newWriter.id));
  pass("an approval choice that restricts moves", target.approvals.get(newEditor.id) === false);
  pass(
    "no approval warning when this computer already allows the agent",
    !result.warnings.some((warning) => warning.startsWith("Writer:") && warning.includes("always allowed")),
  );
  pass(
    "API key names are listed",
    result.warnings.some((warning) => warning.includes("WEATHER_API_KEY")),
  );

  const channels = target.agents.channels.store.ids().map((id) => target.agents.channels.store.get(id));
  const newChannel = channels.find((item) => item.name === "Newsroom");
  pass("the channel moves", newChannel !== undefined);
  const newLongDesk = channels.find((item) => item.name === "Long desk");
  pass(
    "a channel with long stored instructions moves with the first 2,000 characters and a warning",
    newLongDesk?.instructions.length === 2_000 &&
      exported.warnings.some((warning) => warning.startsWith("Long desk:") && warning.includes("2000")),
    JSON.stringify({ length: newLongDesk?.instructions.length, warnings: exported.warnings }),
  );
  pass(
    "a workflow with a step that this OpenBot cannot read stays out of the file, and the user is told",
    !(manifest.settings?.workflows ?? []).some((workflow) => workflow.title === "Broken row") &&
      exported.warnings.some((warning) => warning.startsWith("Broken row is not imported.")),
    JSON.stringify(exported.warnings),
  );
  assert.ok(newChannel);
  pass(
    "channel members and lead are the new agents",
    newChannel.members.length === 2 &&
      newChannel.members.every((member) => [newWriter.id, newEditor.id].includes(member.agentId)) &&
      newChannel.leadAgentId === newEditor.id,
  );
  pass(
    "channel settings move",
    newChannel.isolated === true &&
      newChannel.icon?.name === "book" &&
      newChannel.parallelLimit === 5 &&
      newChannel.assignmentLimit === 32,
  );
  pass(
    "channel memory moves",
    target.agents
      .listChannelMemories(newChannel.id)
      .some((memory) => memory.text === "Headlines stay under ten words."),
  );
  pass(
    "channel routine moves",
    target.agents.listChannelRoutines(newChannel.id).some((item) => item.name === "Evening edition"),
  );

  const ada = target.members.get("account-ada");
  pass(
    "a member's levels and pins go to the same account on the new server",
    ada?.server === "needs-me" &&
      ada.agents.length === 1 &&
      ada.agents[0]?.agentId === newEditor.id &&
      ada.agents[0]?.level === "nothing" &&
      ada.pins.some((pin) => pin.kind === "agent" && pin.id === newWriter.id) &&
      ada.pins.some((pin) => pin.kind === "channel" && pin.id === newChannel.id) &&
      ada.folderPins.length === 1 &&
      ada.folderPins[0]?.kind === "agent" &&
      ada.folderPins[0]?.id === newEditor.id,
    JSON.stringify(ada),
  );
  pass("a member who is not on the new server gets nothing", !target.members.has("account-bob"));
  const newChannelMessages = target.agents.channels.store.messages(newChannel.id);
  const channelFile = newChannelMessages.flatMap((entry) => entry.message.attachments ?? []).at(0);
  const sourceChannelFile = sourceChannelMessages.flatMap((entry) => entry.message.attachments ?? []).at(0);
  const storedChannelFile = channelFile ? await runCauseEffect(target.mailbox.resolveAttachment(channelFile.id)) : null;
  pass(
    "the file of a channel message opens with the same bytes",
    storedChannelFile !== null &&
      channelFile?.id !== sourceChannelFile?.id &&
      sha(new Uint8Array(await readFile(storedChannelFile.path))) === sha(layoutBytes),
    JSON.stringify({ channelFile, sourceChannelFile }),
  );
  pass(
    "channel messages move in order",
    JSON.stringify(newChannelMessages.map((entry) => entry.message.text)) ===
      JSON.stringify(sourceChannelMessages.map((entry) => entry.message.text)),
    JSON.stringify(newChannelMessages.map((entry) => entry.message.text)),
  );
  pass(
    "channel authors are the new agents and the importing person",
    newChannelMessages.every((entry) =>
      entry.author.kind === "agent"
        ? [newWriter.id, newEditor.id].includes(entry.author.id)
        : entry.author.kind !== "member" || entry.author.id === "local",
    ),
  );
  const newSummary = target.agents.channels.store.list("local").find((item) => item.id === newChannel.id);
  pass(
    "the open views get the imported channel messages",
    published.filter((entry) => entry.channelId === newChannel.id).at(-1)?.revision ===
      target.agents.channels.store.get(newChannel.id).revision,
    JSON.stringify(published.filter((entry) => entry.channelId === newChannel.id)),
  );
  pass(
    "imported channel messages are not unread",
    newSummary !== undefined && newSummary.unreadCount === 0,
    JSON.stringify(newSummary),
  );

  const newWorkflow = target.workflows.listWithGraphs().find((item) => item.summary.title === "Paper pipeline");
  pass("the workflow moves", newWorkflow !== undefined);
  const node = (id: string) => newWorkflow?.graph.nodes.find((item) => item.id === id)?.fields;
  pass(
    "workflow steps point to the new agent and channel",
    node("write")?.agentId === newWriter.id && node("post")?.channelId === newChannel.id,
    JSON.stringify(newWorkflow?.graph.nodes.map((item) => item.fields)),
  );
  pass(
    "the workflow's messaging connections need a new link",
    ["slack", "telegram", "discord"].every((id) => node(id)?.connectionId === WORKFLOW_UNLINKED_CONNECTION),
    JSON.stringify(newWorkflow?.graph.nodes.map((item) => item.fields)),
  );
  pass(
    "the old server's channel and roles are cleared with the link",
    node("discord")?.placeId === "" && node("discord")?.roles === "",
    JSON.stringify(node("discord")),
  );
  pass(
    "an any-chat trigger and a same-as-trigger reply keep their meaning",
    node("anyChat")?.connectionId === "" && node("reply")?.connectionId === "trigger",
    JSON.stringify([node("anyChat"), node("reply")]),
  );
  const unlinkedTelegram = newWorkflow?.graph.nodes.find((item) => item.id === "telegram");
  const mention = (connectionId: string) => ({
    connectionId,
    chatName: "Team chat",
    chatId: "chat-1",
    threadKey: "chat-1",
    messageId: randomUUID(),
    authorId: "author-1",
    authorName: "Ada",
    text: "@agent hello",
    direct: false,
    receivedAt: new Date().toISOString(),
  });
  pass(
    "a moved Telegram trigger does not start for a chat on the new server",
    unlinkedTelegram !== undefined &&
      !telegramTriggerMatches(unlinkedTelegram, mention("messaging-new")) &&
      !telegramTriggerMatches(unlinkedTelegram, mention("messaging-2")),
  );
  pass("a saved value that this OpenBot does not know moves as it is", node("slack")?.event === "message");
  const movedWorkflows = target.workflows.listWithGraphs();
  pass(
    "every moved workflow is paused",
    movedWorkflows.length > 0 && movedWorkflows.every((item) => item.summary.paused),
    JSON.stringify(movedWorkflows.map((item) => [item.summary.title, item.summary.paused])),
  );
  pass(
    "the user is told that the moved workflows are paused",
    result.warnings.some((warning) => warning.includes("workflows are paused")),
  );
  const newer = movedWorkflows.find((item) => item.summary.title === "Newer steps");
  const future = newer?.graph.nodes.find((item) => item.id === "future");
  pass(
    "a step from a newer OpenBot is kept as a locked note with its settings",
    future?.kind === "note" &&
      future.locked === true &&
      future.fields.text === "Hologram" &&
      future.fields.depth === 3 &&
      JSON.stringify(newer?.graph.edges.map((edge) => edge.id)) === JSON.stringify(["kept"]),
    JSON.stringify({ graph: newer?.graph, warnings: result.warnings }),
  );
  pass(
    "the user is told which workflows need a newer OpenBot, and only a workflow with locked notes is told about notes",
    result.warnings.some((warning) => warning.startsWith("Newer steps:") && warning.includes("locked notes")) &&
      result.warnings.some((warning) => warning.startsWith("Paper pipeline:") && warning.includes("newer version")) &&
      !result.warnings.some((warning) => warning.startsWith("Paper pipeline:") && warning.includes("locked notes")),
    JSON.stringify(result.warnings),
  );
  const linked = movedWorkflows.find((item) => item.summary.title === "Linked media");
  const linkedNode = (id: string) => linked?.graph.nodes.find((item) => item.id === id)?.fields;
  pass(
    "a step that uses the connection of its trigger keeps it, and a file id from the file is cleared",
    linkedNode("reply")?.connectionId === "trigger" &&
      linkedNode("reply")?.placeId === "trigger" &&
      linkedNode("pic")?.fileId === "" &&
      linkedNode("clip")?.firstFrame === "pic",
    JSON.stringify(linked?.graph.nodes.map((item) => item.fields)),
  );
  pass(
    "a workflow over the size limit is not created and the user is told",
    !movedWorkflows.some((item) => item.summary.title === "Huge notes") &&
      result.warnings.some((warning) => warning.startsWith("Huge notes is not imported.")),
    JSON.stringify(result.warnings),
  );
  pass(
    "the user is told to make the webhook address and choose the connection again",
    result.warnings.some((warning) => warning.startsWith("Paper pipeline:") && warning.includes("webhook")) &&
      result.warnings.some((warning) => warning.startsWith("Paper pipeline:") && warning.includes("connection")),
  );

  const page = await runCauseEffect(target.agents.readConversationPageFor(newWriter.id, "local"));
  const texts = (messages: readonly { text: string }[]) => messages.map((message) => message.text);
  const sourcePage = await runCauseEffect(source.agents.readConversationPageFor(writer.id, "local"));
  pass(
    "the chat shows the same messages in order",
    JSON.stringify(texts(page.messages)) === JSON.stringify(texts(sourcePage.messages)),
    JSON.stringify({ source: texts(sourcePage.messages), target: texts(page.messages) }),
  );
  pass("the imported chat is not unread", page.readState?.unreadCount === 0, JSON.stringify(page.readState ?? null));
  const sourcePreview = source.agents.listAgents().find((agent) => agent.id === writer.id)?.preview;
  const targetPreview = target.agents.listAgents().find((agent) => agent.id === newWriter.id)?.preview;
  pass(
    "the sidebar shows the same last message",
    Boolean(sourcePreview) && targetPreview === sourcePreview,
    JSON.stringify({ source: sourcePreview, target: targetPreview }),
  );
  const imported = page.messages.find((message) => message.attachments?.length);
  const attachment = imported?.attachments?.[0];
  assert.ok(attachment, "The imported message has no file.");
  const stored = await runCauseEffect(target.mailbox.resolveAttachment(attachment.id));
  pass(
    "the file of the message opens with the same bytes",
    stored !== null && sha(new Uint8Array(await readFile(stored.path))) === sha(noteBytes),
  );
  const targetThreads = target.agents.readTransferHistory(newWriter.id);
  const side = targetThreads.find((thread) => !thread.main);
  pass("the side thread moves", side !== undefined && side.messages.length > 0);
  pass(
    "the side thread is in the side-thread list",
    target.agents.listTasks(newWriter.id).tasks.some((task) => task.title === side?.title),
  );
  const sideModel = (agents: InstanceType<typeof AgentService>, agentId: string) =>
    agents.listTasks(agentId).tasks.find((task) => task.title === side?.title)?.model;
  pass(
    "the side thread keeps its own model and effort",
    JSON.stringify(sideModel(target.agents, newWriter.id)) === JSON.stringify(sideModel(source.agents, writer.id)),
    JSON.stringify(sideModel(target.agents, newWriter.id) ?? null),
  );
  const removedModelFile = join(root, "side-thread-removed-model.zip");
  const removedModelEntries = unzipSync(new Uint8Array(await readFile(file)));
  for (const [name, bytes] of Object.entries(removedModelEntries)) {
    if (!name.endsWith("/history/index.json")) continue;
    const index: { threads: { model?: { model: string } }[] } = JSON.parse(new TextDecoder().decode(bytes));
    for (const thread of index.threads) if (thread.model) thread.model.model = "gpt-removed";
    removedModelEntries[name] = new TextEncoder().encode(JSON.stringify(index));
  }
  await writeFile(removedModelFile, zipSync(removedModelEntries));
  await checkModelOfUnreadyProvider(unzipSync(new Uint8Array(await readFile(file))));
  const removedModel = profile("side-thread-removed-model");
  await runCauseEffect(removedModel.agents.initialize());
  const removedModelPreview = await runCauseEffect(removedModel.transfer.stage(removedModelFile));
  const removedModelResult = await runCauseEffect(
    removedModel.transfer.apply({
      token: removedModelPreview.token,
      keys: removedModelPreview.agents.filter((agent) => agent.name === "Writer").map((agent) => agent.key),
      includeSettings: false,
    }),
  );
  const removedModelWriter = removedModel.agents.listAgents().find((agent) => agent.name === "Writer");
  assert.ok(removedModelWriter, "The import without the model has no Writer.");
  pass(
    "a side thread whose model is not on this computer arrives, follows its agent and gives a warning",
    removedModel.agents.listTasks(removedModelWriter.id).tasks.some((task) => task.title === side?.title) &&
      sideModel(removedModel.agents, removedModelWriter.id) === undefined &&
      removedModelResult.warnings.some((warning) => warning.includes("gpt-removed")),
    JSON.stringify(removedModelResult.warnings),
  );
  pass(
    "the imported chat has the import event",
    newWriter.threadId !== null && target.database.threadHasEvent(newWriter.threadId, HISTORY_IMPORTED_EVENT),
  );

  const before = codexLog().length;
  await runCauseEffect(target.agents.sendMessage({ agentId: newWriter.id, text: "Where is the notebook?" }));
  await idle(target.agents, newWriter.id);
  const started = codexLog()
    .slice(before)
    .map((entry) => JSON.stringify(entry.params));
  pass(
    "the first turn of the imported agent gets the imported history",
    started.some((params) => params.includes(HISTORY_MARK)),
  );

  const copyFile = join(root, "copy.zip");
  await runCauseEffect(
    source.transfer.exportTo(copyFile, { agentIds: [writer.id, editor.id], includeFiles: true, includeSettings: true }),
  );
  const exportedCopy = new Uint8Array(await readFile(copyFile));
  const localCopyFile = join(root, "copy-local.zip");
  const localExport = await runCauseEffect(
    source.transfer.prepareExport(
      { agentIds: [writer.id, editor.id], includeFiles: true, includeSettings: true },
      undefined,
      undefined,
      { sharedSkills: false },
    ),
  );
  await runCauseEffect(localExport.write(localCopyFile));
  pass(
    "this computer's copy export has no shared skills",
    !Object.keys(unzipSync(new Uint8Array(await readFile(localCopyFile)))).some((name) =>
      name.startsWith("library/"),
    ) && Object.keys(unzipSync(exportedCopy)).some((name) => name.startsWith("library/")),
  );
  const phoneUpload = copiedTransferUpload({
    name: "copy.zip",
    mimeType: "application/zip",
    base64: Buffer.from(exportedCopy).toString("base64"),
  });
  assert.ok(phoneUpload, "The mobile copy could not read the file.");
  const phoneFile = join(root, "copy-on-phone.zip");
  await writeFile(phoneFile, Buffer.from(phoneUpload.base64, "base64"));
  await runCauseEffect(source.transfer.keepCopiedSettings(copyFile));
  const copiedBytes = new Uint8Array(await readFile(copyFile));
  pass("desktop and mobile make the same copy", sha(copiedBytes) === sha(new Uint8Array(await readFile(phoneFile))));
  pass("the copy does not copy the files again", copiedBytes.length < exportedCopy.length + 64 * 1024);
  const copyEntries = unzipSync(copiedBytes);
  const copyManifest: {
    settings: {
      mcpServers: unknown[];
      customProviders: unknown[];
      customAgents: unknown[];
      sidebarSections: unknown[];
      workflows?: { title: string }[];
      routineFlowPositions?: unknown[];
    } | null;
    sharedSkills?: unknown;
  } = JSON.parse(new TextDecoder().decode(copyEntries[INSTANCE_TRANSFER_MANIFEST]));
  pass(
    "the copy keeps only the workflows and routine canvas of the copied agents and their channel",
    JSON.stringify(copyManifest.settings?.workflows?.map((workflow) => workflow.title).sort()) ===
      JSON.stringify(["Channel digest", "Paper pipeline"]) &&
      (copyManifest.settings?.routineFlowPositions?.length ?? 0) > 0 &&
      copyManifest.settings?.mcpServers.length === 0 &&
      copyManifest.settings.customProviders.length === 0 &&
      copyManifest.settings.customAgents.length === 0 &&
      copyManifest.settings.sidebarSections.length === 0,
    JSON.stringify(copyManifest.settings),
  );
  pass(
    "the copy leaves the shared skills out",
    copyManifest.sharedSkills === undefined && !Object.keys(copyEntries).some((name) => name.startsWith("library/")),
  );
  for (const [label, destination, path] of [
    ["desktop", copied, copyFile],
    ["mobile", copiedOnPhone, phoneFile],
  ] as const) {
    const copyPreview = await runCauseEffect(destination.transfer.stage(path));
    await runCauseEffect(
      destination.transfer.apply({
        token: copyPreview.token,
        keys: copyPreview.agents.map((agent) => agent.key),
        includeSettings: true,
      }),
    );
    const copiedWriter = destination.agents.listAgents().find((agent) => agent.name === "Writer");
    assert.ok(copiedWriter, `The ${label} copy has no Writer.`);
    pass(
      `${label} copy: the routines arrive`,
      destination.agents.listRoutines(copiedWriter.id).some((item) => item.name === "Morning notes"),
    );
    const copiedWorkflows = destination.workflows.listWithGraphs();
    const paper = copiedWorkflows.find((item) => item.summary.title === "Paper pipeline");
    pass(
      `${label} copy: the workflows of the copied agents and their channel arrive`,
      JSON.stringify(copiedWorkflows.map((item) => item.summary.title).sort()) ===
        JSON.stringify(["Channel digest", "Paper pipeline"]) &&
        paper?.graph.nodes.find((item) => item.id === "write")?.fields.agentId === copiedWriter.id,
      JSON.stringify(copiedWorkflows.map((item) => item.summary.title)),
    );
    pass(
      `${label} copy: the places on the routine canvas arrive`,
      (destination.positions.get(copiedWriter.id)?.length ?? 0) > 0,
    );
    pass(`${label} copy: no shared skill is added`, (await runCauseEffect(destination.library.list())).length === 0);
  }

  await checkFolderStyles(source, [writer.id, editor.id, archivist.id]);
}
