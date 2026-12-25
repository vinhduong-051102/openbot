import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { MODEL_PROFILE_ENTRY_LIMIT, type ModelProfileEntryInput } from "@openbot/contracts/ipc";
import { Effect } from "effect";
import { afterEach, describe, expect, it } from "vitest";
import { AgentStore } from "../agent-store";
import { OpenBotDatabase } from "../openbot-database";
import {
  buildAgentModelProfileState,
  evaluateModelProfileRoute,
  type ModelProfileEntryEvaluationInput,
} from "./model-profile-router";
import { ModelProfileStore } from "./model-profile-store";

const tempRoots: string[] = [];

async function makeTempDir(prefix: string): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), prefix));
  tempRoots.push(dir);
  return dir;
}

afterEach(async () => {
  while (tempRoots.length > 0) {
    const dir = tempRoots.pop();
    if (dir) await rm(dir, { recursive: true, force: true });
  }
});

describe("Model Profiles integration (persistence, multi-agent sync, routing lifecycle)", () => {
  it("persists created, updated, and 8-tier profiles across store restarts", async () => {
    const root = await makeTempDir("openbot-mp-persist-");
    const storePath = join(root, "openbot-model-profiles-v1.json");

    const store1 = new ModelProfileStore(storePath);
    await Effect.runPromise(store1.load());

    const eightEntries: ModelProfileEntryInput[] = Array.from({ length: MODEL_PROFILE_ENTRY_LIMIT }, (_, index) => ({
      provider: index % 2 === 0 ? "claude" : "antigravity",
      model: index % 2 === 0 ? "claude-sonnet-4-6" : "gemini-4-neon",
      minRemainingPercent: 10 + index,
      windowScope: index === 0 ? "primary" : index === 1 ? "secondary" : "any",
    }));

    const created = await Effect.runPromise(
      store1.create({
        name: "8-Tier Multi-Provider",
        description: "Primary Claude then Gemini",
        autoReturn: true,
        entries: eightEntries,
      }),
    );
    expect(created.entries).toHaveLength(8);
    expect(created.autoReturn).toBe(true);

    await Effect.runPromise(
      store1.update({
        id: created.id,
        name: "8-Tier Updated",
        autoReturn: false,
      }),
    );

    // Simulate application restart with a fresh ModelProfileStore instance
    const store2 = new ModelProfileStore(storePath);
    await Effect.runPromise(store2.load());

    const loaded = store2.get(created.id);
    expect(loaded).not.toBeNull();
    expect(loaded?.name).toBe("8-Tier Updated");
    expect(loaded?.description).toBe("Primary Claude then Gemini");
    expect(loaded?.autoReturn).toBe(false);
    expect(loaded?.entries).toHaveLength(8);
    expect(loaded?.entries[0]?.windowScope).toBe("primary");
    expect(loaded?.entries[1]?.windowScope).toBe("secondary");
    expect(loaded?.entries[0]?.minRemainingPercent).toBe(10);
  });

  it("attaches one Model Profile to multiple agents, reflects profile updates synchronously, and persists across restart", async () => {
    const root = await makeTempDir("openbot-mp-agents-");
    const userDataPath = join(root, "user-data");
    const homePath = join(root, "home");
    const profilesPath = join(userDataPath, "openbot-model-profiles-v1.json");

    const db1 = new OpenBotDatabase(userDataPath);
    let db2: OpenBotDatabase | null = null;
    try {
      const profileStore1 = new ModelProfileStore(profilesPath);
      await Effect.runPromise(profileStore1.load());

      const sharedProfile = await Effect.runPromise(
        profileStore1.create({
          name: "Shared Coding Profile",
          autoReturn: true,
          entries: [
            { provider: "claude", model: "claude-sonnet-4-6", minRemainingPercent: 15, windowScope: "any" },
            { provider: "antigravity", model: "gemini-4-neon", minRemainingPercent: 10, windowScope: "any" },
          ],
        }),
      );

      const agentStore1 = new AgentStore(userDataPath, homePath, db1);
      await Effect.runPromise(agentStore1.initialize());

      const agentA = await Effect.runPromise(
        agentStore1.createAgent({
          name: "Agent Alpha",
          description: "Test agent A",
          avatarSeed: "alpha",
          avatarHue: null,
          provider: "claude",
          model: "claude-sonnet-4-6",
          modelProfileId: sharedProfile.id,
        }),
      );
      const agentB = await Effect.runPromise(
        agentStore1.createAgent({
          name: "Agent Beta",
          description: "Test agent B",
          avatarSeed: "beta",
          avatarHue: null,
          provider: "claude",
          model: "claude-sonnet-4-6",
          modelProfileId: sharedProfile.id,
        }),
      );

      expect(agentA.modelProfileId).toBe(sharedProfile.id);
      expect(agentB.modelProfileId).toBe(sharedProfile.id);

      // Update the shared profile (reorder Gemini first, change threshold)
      await Effect.runPromise(
        profileStore1.update({
          id: sharedProfile.id,
          name: "Shared Coding Profile v2",
          entries: [
            { provider: "antigravity", model: "gemini-4-neon", minRemainingPercent: 20, windowScope: "primary" },
            { provider: "claude", model: "claude-sonnet-4-6", minRemainingPercent: 15, windowScope: "any" },
          ],
        }),
      );

      // Both agents resolve the updated profile immediately
      const resolvedForA = profileStore1.get(agentStore1.get(agentA.id)?.modelProfileId ?? "");
      const resolvedForB = profileStore1.get(agentStore1.get(agentB.id)?.modelProfileId ?? "");
      expect(resolvedForA?.name).toBe("Shared Coding Profile v2");
      expect(resolvedForB?.name).toBe("Shared Coding Profile v2");
      expect(resolvedForA?.entries[0]?.provider).toBe("antigravity");
      expect(resolvedForB?.entries[0]?.provider).toBe("antigravity");

      // Simulate full restart of Database, ProfileStore, and AgentStore
      db1.close();
      db2 = new OpenBotDatabase(userDataPath);
      const profileStore2 = new ModelProfileStore(profilesPath);
      await Effect.runPromise(profileStore2.load());
      const agentStore2 = new AgentStore(userDataPath, homePath, db2);
      await Effect.runPromise(agentStore2.initialize());

      const reloadedA = agentStore2.get(agentA.id);
      const reloadedB = agentStore2.get(agentB.id);
      expect(reloadedA?.modelProfileId).toBe(sharedProfile.id);
      expect(reloadedB?.modelProfileId).toBe(sharedProfile.id);
      expect(profileStore2.get(sharedProfile.id)?.entries[0]?.provider).toBe("antigravity");

      // Detaching one agent leaves the other attached
      await Effect.runPromise(agentStore2.updateAgent({ agentId: agentA.id, modelProfileId: null }));
      expect(agentStore2.get(agentA.id)?.modelProfileId).toBeUndefined();
      expect(agentStore2.get(agentB.id)?.modelProfileId).toBe(sharedProfile.id);
    } finally {
      db1.close();
      db2?.close();
    }
  });

  it("executes full Claude <= 15% -> Gemini -> Claude >= 25% / reset auto-return lifecycle", async () => {
    const root = await makeTempDir("openbot-mp-lifecycle-");
    const store = new ModelProfileStore(join(root, "openbot-model-profiles-v1.json"));
    await Effect.runPromise(store.load());

    const profile = await Effect.runPromise(
      store.create({
        name: "Claude -> Gemini Coding",
        autoReturn: true,
        entries: [
          { provider: "claude", model: "claude-sonnet-4-6", minRemainingPercent: 15, windowScope: "any" },
          { provider: "antigravity", model: "gemini-4-neon", minRemainingPercent: 10, windowScope: "any" },
        ],
      }),
    );

    const [firstEntry, secondEntry] = profile.entries;
    if (!firstEntry || !secondEntry) throw new Error("The profile must have two entries.");
    const makeEntries = (
      claudeUsedPercent: number,
      claudeResetsAt: number | null,
      geminiUsedPercent = 20,
    ): ModelProfileEntryEvaluationInput[] => [
      {
        entry: firstEntry,
        index: 0,
        reportsUsage: true,
        reading: {
          primary: { usedPercent: claudeUsedPercent, resetsAt: claudeResetsAt, windowDurationMins: 300 },
          secondary: null,
        },
        providerAvailable: true,
        workspaceBlocked: false,
        usageLimited: false,
        providerFailed: false,
      },
      {
        entry: secondEntry,
        index: 1,
        reportsUsage: true,
        reading: {
          primary: { usedPercent: geminiUsedPercent, resetsAt: 2_000_000, windowDurationMins: 300 },
          secondary: null,
        },
        providerAvailable: true,
        workspaceBlocked: false,
        usageLimited: false,
        providerFailed: false,
      },
    ];

    // 1. Claude at 50% remaining -> stay on Claude
    const step1 = evaluateModelProfileRoute({
      profile,
      entries: makeEntries(50, 2_000_000),
      current: { provider: "claude", model: "claude-sonnet-4-6" },
      nowSeconds: 1_000_000,
    });
    expect(step1.moveKind).toBe("stay");
    expect(step1.selectedIndex).toBe(0);
    expect(step1.shouldSwitch).toBe(false);
    expect(buildAgentModelProfileState("agent-1", profile, step1).isFallback).toBe(false);

    // 2. Claude drops to 15% remaining (usedPercent = 85) -> switch to Gemini
    const step2 = evaluateModelProfileRoute({
      profile,
      entries: makeEntries(85, 2_000_000),
      current: { provider: "claude", model: "claude-sonnet-4-6" },
      nowSeconds: 1_000_000,
    });
    expect(step2.moveKind).toBe("fallback");
    expect(step2.selectedIndex).toBe(1);
    expect(step2.selected?.provider).toBe("antigravity");
    expect(step2.shouldSwitch).toBe(true);

    const fallbackState = buildAgentModelProfileState("agent-1", profile, step2);
    expect(fallbackState.isFallback).toBe(true);
    expect(fallbackState.fallbackReason).toBe("below-threshold");
    expect(fallbackState.fallbackSourceProvider).toBe("claude");
    expect(fallbackState.fallbackSourceRemainingPercent).toBe(15);

    // 3. Claude recovers slightly to 20% remaining (usedPercent = 80, below 25% hysteresis) -> stay on Gemini
    const step3 = evaluateModelProfileRoute({
      profile,
      entries: makeEntries(80, 2_000_000),
      current: { provider: "antigravity", model: "gemini-4-neon" },
      nowSeconds: 1_000_000,
    });
    expect(step3.moveKind).toBe("stay");
    expect(step3.selectedIndex).toBe(1);
    expect(step3.shouldSwitch).toBe(false);
    expect(step3.entryStatuses[0]?.reason).toBe("hysteresis-wait");

    // 4. Claude recovers to 25% remaining (usedPercent = 75 >= 15 + 10) -> auto-return to Claude
    const step4 = evaluateModelProfileRoute({
      profile,
      entries: makeEntries(75, 2_000_000),
      current: { provider: "antigravity", model: "gemini-4-neon" },
      nowSeconds: 1_000_000,
    });
    expect(step4.moveKind).toBe("return");
    expect(step4.selectedIndex).toBe(0);
    expect(step4.selected?.provider).toBe("claude");
    expect(step4.shouldSwitch).toBe(true);
    expect(buildAgentModelProfileState("agent-1", profile, step4).isFallback).toBe(false);

    // 5. Claude quota window resets (resetsAt <= nowSeconds) -> auto-return to Claude even if old usedPercent was 90%
    const step5Reset = evaluateModelProfileRoute({
      profile,
      entries: makeEntries(90, 999_999),
      current: { provider: "antigravity", model: "gemini-4-neon" },
      nowSeconds: 1_000_000,
    });
    expect(step5Reset.moveKind).toBe("return");
    expect(step5Reset.selectedIndex).toBe(0);
    expect(step5Reset.entryStatuses[0]?.remainingPercent).toBe(100);
  });
});
