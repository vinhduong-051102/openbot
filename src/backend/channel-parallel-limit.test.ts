// @vitest-environment node
import { randomUUID } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  type AgentSummary,
  CHANNEL_PARALLEL_LIMIT,
  CHANNEL_PARALLEL_LIMIT_MAX,
  type ChannelDraft,
  type ChannelTask,
  channelParallelLimit,
  isChannelDraft,
} from "@openbot/contracts/ipc";
import { Effect } from "effect";
import { afterEach, describe, expect, it } from "vitest";
import { ChannelImages } from "./channel-images";
import { ChannelService } from "./channel-service";
import type { ChannelAssignment } from "./channel-store";
import { runCauseEffect } from "./effect-boundary";
import { MailboxStore } from "./mailbox-store";
import { OpenBotDatabase } from "./openbot-database";

const PERSON = { id: "member-test", name: "Owner" };

function agent(id: string): AgentSummary {
  return {
    id,
    name: id,
    title: "",
    description: "",
    notifications: false,
    provider: "codex",
    model: "gpt-5.5",
    reasoningEffort: "xhigh",
    threadId: null,
    workspacePath: "/workspace",
    preview: "",
    updatedAt: null,
    avatarSeed: id,
    avatarHue: null,
    avatarUrl: null,
  };
}

const agents = Array.from({ length: CHANNEL_PARALLEL_LIMIT + 2 }, (_, index) => agent(`agent-${index}`));

const cleanups: (() => Promise<void>)[] = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0)) await cleanup();
});

async function service(): Promise<ChannelService> {
  const directory = await mkdtemp(join(tmpdir(), "openbot-channel-parallel-limit-"));
  const database = new OpenBotDatabase(directory);
  cleanups.push(async () => {
    database.close();
    await rm(directory, { recursive: true, force: true });
  });
  await Effect.runPromise(database.initialize());
  const mailbox = new MailboxStore(directory, join(directory, "shared"), database);
  return new ChannelService(database, mailbox, new ChannelImages(join(directory, "channel-images")), {
    agents: () => agents,
    generate: () => Effect.never,
    schedule: () => {},
    interrupt: () => Effect.void,
    busy: () => false,
    changed: () => {},
    error: (error) => {
      throw error;
    },
  });
}

function draft(parallelLimit?: number | null): ChannelDraft {
  return {
    name: "Team",
    title: "",
    instructions: "",
    members: agents.map((item) => ({ agentId: item.id })),
    leadAgentId: agents[0]?.id ?? null,
    ...(parallelLimit === undefined ? {} : { parallelLimit }),
  };
}

async function save(channels: ChannelService, channelId: string, parallelLimit?: number | null): Promise<void> {
  await runCauseEffect(
    channels.command({ type: "save", operationId: randomUUID(), channelId, draft: draft(parallelLimit) }, PERSON),
  );
}

function task(channelId: string, ownerAgentId: string, state: ChannelTask["state"]): ChannelTask {
  const id = randomUUID();
  return {
    id,
    channelId,
    parentTaskId: null,
    rootTaskId: id,
    ownerAgentId,
    requestMessageId: randomUUID(),
    instruction: "Check the launch notes",
    attachmentDraftIds: [],
    expectedResult: "",
    sourceMessageIds: [],
    dependencies: [],
    resources: [],
    state,
    revision: 1,
    assignmentCount: state === "running" ? 1 : 0,
    error: null,
  };
}

function running(work: ChannelTask): ChannelAssignment {
  return {
    id: randomUUID(),
    channelId: work.channelId,
    taskId: work.id,
    agentId: work.ownerAgentId ?? "",
    taskRevision: 1,
    requestMessageId: randomUUID(),
    resources: [],
    deliveryId: null,
    turnId: null,
    state: "running",
    throughSequence: 0,
    summaryVersion: 0,
    awaitedTaskIds: [],
    pendingRevision: null,
    pendingOutcome: null,
  };
}

/** Puts `active` running tasks in the channel and reports whether one more queued task waits for a free slot. */
function waitsForSlot(channels: ChannelService, channelId: string, active: number): boolean {
  const waiting = agents.at(-1);
  if (!waiting) throw new Error("No waiting agent.");
  const queued = task(channelId, waiting.id, "queued");
  const work = agents.slice(0, active).map((item) => task(channelId, item.id, "running"));
  channels.store.update(channels.store.get(channelId), { tasks: [queued, ...work], assignments: work.map(running) });
  const full = (channels.page(channelId).waits ?? []).some(
    (wait) => wait.taskId === queued.id && wait.reason === "channel-full",
  );
  channels.store.update(channels.store.get(channelId), {
    tasks: [{ ...queued, state: "cancelled" }, ...work.map((item) => ({ ...item, state: "completed" as const }))],
    assignments: work.map((item) => ({ ...running(item), state: "completed" as const })),
  });
  return full;
}

describe("channel parallel limit", () => {
  it("reads the default when a channel has no limit", () => {
    expect(channelParallelLimit({})).toBe(CHANNEL_PARALLEL_LIMIT);
    expect(channelParallelLimit({ parallelLimit: null })).toBe(CHANNEL_PARALLEL_LIMIT);
    expect(channelParallelLimit({ parallelLimit: 3 })).toBe(3);
  });

  it("accepts whole limits from 1 to the maximum in a draft", () => {
    expect(isChannelDraft(draft(1))).toBe(true);
    expect(isChannelDraft(draft(CHANNEL_PARALLEL_LIMIT_MAX))).toBe(true);
    expect(isChannelDraft(draft(null))).toBe(true);
    expect(isChannelDraft(draft(0))).toBe(false);
    expect(isChannelDraft(draft(CHANNEL_PARALLEL_LIMIT_MAX + 1))).toBe(false);
    expect(isChannelDraft(draft(2.5))).toBe(false);
  });

  it("uses the default limit when the channel sets none", async () => {
    const channels = await service();
    const channelId = randomUUID();
    await save(channels, channelId);
    expect(channels.store.get(channelId).parallelLimit).toBeUndefined();
    expect(waitsForSlot(channels, channelId, CHANNEL_PARALLEL_LIMIT - 1)).toBe(false);
    expect(waitsForSlot(channels, channelId, CHANNEL_PARALLEL_LIMIT)).toBe(true);
  });

  it("holds a second task when the limit is 1", async () => {
    const channels = await service();
    const channelId = randomUUID();
    await save(channels, channelId, 1);
    expect(waitsForSlot(channels, channelId, 0)).toBe(false);
    expect(waitsForSlot(channels, channelId, 1)).toBe(true);
  });

  it("lets three tasks run when the limit is 3", async () => {
    const channels = await service();
    const channelId = randomUUID();
    await save(channels, channelId, 3);
    expect(waitsForSlot(channels, channelId, 2)).toBe(false);
    expect(waitsForSlot(channels, channelId, 3)).toBe(true);
  });

  it("keeps the limit on a save without it, and goes back to the default on null", async () => {
    const channels = await service();
    const channelId = randomUUID();
    await save(channels, channelId, 2);
    await save(channels, channelId);
    expect(channels.store.get(channelId).parallelLimit).toBe(2);
    await save(channels, channelId, null);
    expect("parallelLimit" in channels.store.get(channelId)).toBe(false);
    expect(waitsForSlot(channels, channelId, 2)).toBe(false);
  });
});
