import {
  MODEL_PROFILE_DEFAULT_MIN_REMAINING_PERCENT,
  MODEL_PROFILE_HYSTERESIS_BUFFER_PERCENT,
  type ModelProfile,
  type ModelProfileEntry,
} from "@openbot/contracts/ipc";
import { describe, expect, it } from "vitest";
import {
  buildAgentModelProfileState,
  computeQuotaRemaining,
  evaluateModelProfileRoute,
  type ModelProfileEntryEvaluationInput,
  type ModelProfileQuotaReading,
} from "./model-profile-router";

const NOW = 1_700_000_000;

function makeEntry(overrides: Partial<ModelProfileEntry> = {}): ModelProfileEntry {
  return {
    provider: "claude",
    model: "claude-sonnet-4-6",
    minRemainingPercent: MODEL_PROFILE_DEFAULT_MIN_REMAINING_PERCENT,
    windowScope: "any",
    ...overrides,
  };
}

function makeProfile(entries: ModelProfileEntry[], overrides: Partial<ModelProfile> = {}): ModelProfile {
  return {
    id: "mp_test_1",
    name: "Claude -> Gemini -> Codex",
    autoReturn: true,
    entries,
    createdAt: "2026-12-15T00:00:00.000Z",
    updatedAt: "2026-12-15T00:00:00.000Z",
    ...overrides,
  };
}

function makeReading(
  primaryUsed: number | null,
  secondaryUsed: number | null = null,
  primaryResetsAt: number | null = NOW + 3600,
  secondaryResetsAt: number | null = NOW + 86400,
): ModelProfileQuotaReading {
  return {
    primary:
      primaryUsed === null ? null : { usedPercent: primaryUsed, resetsAt: primaryResetsAt, windowDurationMins: 300 },
    secondary:
      secondaryUsed === null
        ? null
        : { usedPercent: secondaryUsed, resetsAt: secondaryResetsAt, windowDurationMins: 10080 },
  };
}

function makeEvalInput(
  entry: ModelProfileEntry,
  index: number,
  overrides: Partial<ModelProfileEntryEvaluationInput> = {},
): ModelProfileEntryEvaluationInput {
  return {
    entry,
    index,
    reportsUsage: true,
    reading: makeReading(20, 10),
    providerAvailable: true,
    workspaceBlocked: false,
    usageLimited: false,
    providerFailed: false,
    ...overrides,
  };
}

describe("computeQuotaRemaining", () => {
  it("computes remaining percent for primary, secondary, and any scopes", () => {
    const reading = makeReading(30, 82); // primary remaining = 70, secondary remaining = 18
    expect(computeQuotaRemaining(reading, "primary", NOW).remainingPercent).toBe(70);
    expect(computeQuotaRemaining(reading, "secondary", NOW).remainingPercent).toBe(18);
    expect(computeQuotaRemaining(reading, "any", NOW).remainingPercent).toBe(18);
  });

  it("treats windows with resetsAt <= now as 100% recovered", () => {
    const reading = makeReading(95, 90, NOW - 10, NOW - 1);
    const result = computeQuotaRemaining(reading, "any", NOW);
    expect(result.remainingPercent).toBe(100);
    expect(result.allReset).toBe(true);
    expect(result.resetsAt).toBeNull();
  });

  it("returns null remainingPercent when reading or scoped window is missing", () => {
    expect(computeQuotaRemaining(null, "any", NOW).remainingPercent).toBeNull();
    expect(computeQuotaRemaining(makeReading(20, null), "secondary", NOW).remainingPercent).toBeNull();
  });
});

describe("evaluateModelProfileRoute", () => {
  const tier0 = makeEntry({ provider: "claude", model: "claude-sonnet-4-6", minRemainingPercent: 15 });
  const tier1 = makeEntry({ provider: "antigravity", model: "gemini-2.5-pro", minRemainingPercent: 15 });
  const tier2 = makeEntry({ provider: "codex", model: "gpt-5.4", minRemainingPercent: 10 });

  it("stays on highest-priority tier when remaining > minRemainingPercent", () => {
    const profile = makeProfile([tier0, tier1, tier2]);
    const decision = evaluateModelProfileRoute({
      profile,
      current: { provider: "claude", model: "claude-sonnet-4-6" },
      nowSeconds: NOW,
      entries: [
        makeEvalInput(tier0, 0, { reading: makeReading(84, 50) }), // 16% remaining > 15%
        makeEvalInput(tier1, 1, { reading: makeReading(10, 10) }), // 90% remaining
        makeEvalInput(tier2, 2, { reading: makeReading(5, 5) }),
      ],
    });

    expect(decision.selectedIndex).toBe(0);
    expect(decision.selected?.provider).toBe("claude");
    expect(decision.shouldSwitch).toBe(false);
    expect(decision.moveKind).toBe("stay");
    expect(decision.fallbackSource).toBeUndefined();
  });

  it("picks highest-priority healthy tier as initial when current model is not in profile", () => {
    const profile = makeProfile([tier0, tier1]);
    const decision = evaluateModelProfileRoute({
      profile,
      current: { provider: "grok", model: "grok-4" },
      nowSeconds: NOW,
      entries: [
        makeEvalInput(tier0, 0, { reading: makeReading(10, 10) }),
        makeEvalInput(tier1, 1, { reading: makeReading(10, 10) }),
      ],
    });

    expect(decision.selectedIndex).toBe(0);
    expect(decision.shouldSwitch).toBe(true);
    expect(decision.moveKind).toBe("initial");
  });

  it("switches to next tier when remaining <= minRemainingPercent on scope 'any'", () => {
    const profile = makeProfile([tier0, tier1, tier2]);
    const decision = evaluateModelProfileRoute({
      profile,
      current: { provider: "claude", model: "claude-sonnet-4-6" },
      nowSeconds: NOW,
      entries: [
        makeEvalInput(tier0, 0, { reading: makeReading(20, 85) }), // secondary remaining = 15% <= 15%
        makeEvalInput(tier1, 1, { reading: makeReading(30, 30) }), // 70% remaining
        makeEvalInput(tier2, 2, { reading: makeReading(10, 10) }),
      ],
    });

    expect(decision.selectedIndex).toBe(1);
    expect(decision.selected?.provider).toBe("antigravity");
    expect(decision.shouldSwitch).toBe(true);
    expect(decision.moveKind).toBe("fallback");
    expect(decision.fallbackSource).toEqual({
      entryIndex: 0,
      provider: "claude",
      model: "claude-sonnet-4-6",
      remainingPercent: 15,
      reason: "below-threshold",
    });
  });

  it("respects windowScope 'primary' and ignores secondary window exhaustion", () => {
    const primaryOnly = makeEntry({ provider: "claude", model: "claude-sonnet-4-6", windowScope: "primary" });
    const profile = makeProfile([primaryOnly, tier1]);

    // Primary healthy (80% remaining), secondary exhausted (5% remaining) -> stays on tier 0
    const stayDecision = evaluateModelProfileRoute({
      profile,
      current: { provider: "claude", model: "claude-sonnet-4-6" },
      nowSeconds: NOW,
      entries: [
        makeEvalInput(primaryOnly, 0, { reading: makeReading(20, 95) }),
        makeEvalInput(tier1, 1, { reading: makeReading(10, 10) }),
      ],
    });
    expect(stayDecision.selectedIndex).toBe(0);
    expect(stayDecision.moveKind).toBe("stay");

    // Primary hits threshold (85% used -> 15% remaining) -> switches to tier 1
    const switchDecision = evaluateModelProfileRoute({
      profile,
      current: { provider: "claude", model: "claude-sonnet-4-6" },
      nowSeconds: NOW,
      entries: [
        makeEvalInput(primaryOnly, 0, { reading: makeReading(85, 10) }),
        makeEvalInput(tier1, 1, { reading: makeReading(10, 10) }),
      ],
    });
    expect(switchDecision.selectedIndex).toBe(1);
    expect(switchDecision.moveKind).toBe("fallback");
  });

  it("respects windowScope 'secondary' and ignores primary window exhaustion", () => {
    const secondaryOnly = makeEntry({ provider: "claude", model: "claude-sonnet-4-6", windowScope: "secondary" });
    const profile = makeProfile([secondaryOnly, tier1]);

    // Primary exhausted (5% remaining), secondary healthy (70% remaining) -> stays on tier 0
    const stayDecision = evaluateModelProfileRoute({
      profile,
      current: { provider: "claude", model: "claude-sonnet-4-6" },
      nowSeconds: NOW,
      entries: [
        makeEvalInput(secondaryOnly, 0, { reading: makeReading(95, 30) }),
        makeEvalInput(tier1, 1, { reading: makeReading(10, 10) }),
      ],
    });
    expect(stayDecision.selectedIndex).toBe(0);
    expect(stayDecision.moveKind).toBe("stay");

    // Secondary hits threshold (88% used -> 12% remaining <= 15%) -> switches to tier 1
    const switchDecision = evaluateModelProfileRoute({
      profile,
      current: { provider: "claude", model: "claude-sonnet-4-6" },
      nowSeconds: NOW,
      entries: [
        makeEvalInput(secondaryOnly, 0, { reading: makeReading(10, 88) }),
        makeEvalInput(tier1, 1, { reading: makeReading(10, 10) }),
      ],
    });
    expect(switchDecision.selectedIndex).toBe(1);
    expect(switchDecision.moveKind).toBe("fallback");
  });

  it("enforces hysteresis when autoReturn=true: waits until remaining >= minRemainingPercent + 10%", () => {
    const profile = makeProfile([tier0, tier1], { autoReturn: true });
    // Currently on tier 1 (gemini). Tier 0 has 24% remaining (< 15 + 10 = 25%).
    const waitDecision = evaluateModelProfileRoute({
      profile,
      current: { provider: "antigravity", model: "gemini-2.5-pro" },
      nowSeconds: NOW,
      entries: [
        makeEvalInput(tier0, 0, { reading: makeReading(76, 50) }), // 24% remaining
        makeEvalInput(tier1, 1, { reading: makeReading(20, 20) }), // 80% remaining
      ],
    });

    expect(waitDecision.selectedIndex).toBe(1);
    expect(waitDecision.shouldSwitch).toBe(false);
    expect(waitDecision.moveKind).toBe("stay");
    expect(waitDecision.entryStatuses[0]?.reason).toBe("hysteresis-wait");
    expect(waitDecision.entryStatuses[0]?.available).toBe(false);

    // Now tier 0 reaches exact return threshold: 15 + 10 = 25% remaining (75% used)
    const returnDecision = evaluateModelProfileRoute({
      profile,
      current: { provider: "antigravity", model: "gemini-2.5-pro" },
      nowSeconds: NOW,
      entries: [
        makeEvalInput(tier0, 0, { reading: makeReading(75, 50) }), // 25% remaining
        makeEvalInput(tier1, 1, { reading: makeReading(20, 20) }),
      ],
    });

    expect(MODEL_PROFILE_HYSTERESIS_BUFFER_PERCENT).toBe(10);
    expect(returnDecision.selectedIndex).toBe(0);
    expect(returnDecision.shouldSwitch).toBe(true);
    expect(returnDecision.moveKind).toBe("return");
  });

  it("returns to higher-priority tier immediately when resetsAt <= now even if usedPercent was high", () => {
    const profile = makeProfile([tier0, tier1], { autoReturn: true });
    const decision = evaluateModelProfileRoute({
      profile,
      current: { provider: "antigravity", model: "gemini-2.5-pro" },
      nowSeconds: NOW,
      entries: [
        makeEvalInput(tier0, 0, { reading: makeReading(95, 90, NOW - 5, NOW - 1) }),
        makeEvalInput(tier1, 1, { reading: makeReading(20, 20) }),
      ],
    });

    expect(decision.selectedIndex).toBe(0);
    expect(decision.shouldSwitch).toBe(true);
    expect(decision.moveKind).toBe("return");
  });

  it("does not auto-return when autoReturn=false while current fallback is healthy", () => {
    const profile = makeProfile([tier0, tier1], { autoReturn: false });
    const decision = evaluateModelProfileRoute({
      profile,
      current: { provider: "antigravity", model: "gemini-2.5-pro" },
      nowSeconds: NOW,
      entries: [
        makeEvalInput(tier0, 0, { reading: makeReading(0, 0) }), // 100% remaining
        makeEvalInput(tier1, 1, { reading: makeReading(30, 30) }), // 70% remaining
      ],
    });

    expect(decision.selectedIndex).toBe(1);
    expect(decision.shouldSwitch).toBe(false);
    expect(decision.moveKind).toBe("stay");
  });

  it("treats providers with unreported quota as available and switches only on error or hard limit", () => {
    const unreported = makeEntry({ provider: "openrouter", model: "anthropic/claude-sonnet-4" });
    const profile = makeProfile([unreported, tier1]);

    // Unreported quota -> stays on tier 0
    const stayDecision = evaluateModelProfileRoute({
      profile,
      current: { provider: "openrouter", model: "anthropic/claude-sonnet-4" },
      nowSeconds: NOW,
      entries: [
        makeEvalInput(unreported, 0, { reportsUsage: false, reading: null }),
        makeEvalInput(tier1, 1, { reading: makeReading(10, 10) }),
      ],
    });
    expect(stayDecision.selectedIndex).toBe(0);
    expect(stayDecision.moveKind).toBe("stay");
    expect(stayDecision.entryStatuses[0]?.reason).toBe("unreported-quota");
    expect(stayDecision.entryStatuses[0]?.available).toBe(true);

    // Hard usage limit -> switches to tier 1
    const limitDecision = evaluateModelProfileRoute({
      profile,
      current: { provider: "openrouter", model: "anthropic/claude-sonnet-4" },
      nowSeconds: NOW,
      entries: [
        makeEvalInput(unreported, 0, { reportsUsage: false, reading: null, usageLimited: true }),
        makeEvalInput(tier1, 1, { reading: makeReading(10, 10) }),
      ],
    });
    expect(limitDecision.selectedIndex).toBe(1);
    expect(limitDecision.moveKind).toBe("fallback");
    expect(limitDecision.fallbackSource?.reason).toBe("usage-limited");

    // Provider error -> switches to tier 1
    const errorDecision = evaluateModelProfileRoute({
      profile,
      current: { provider: "openrouter", model: "anthropic/claude-sonnet-4" },
      nowSeconds: NOW,
      entries: [
        makeEvalInput(unreported, 0, { reportsUsage: false, reading: null, providerFailed: true }),
        makeEvalInput(tier1, 1, { reading: makeReading(10, 10) }),
      ],
    });
    expect(errorDecision.selectedIndex).toBe(1);
    expect(errorDecision.moveKind).toBe("fallback");
    expect(errorDecision.fallbackSource?.reason).toBe("provider-error");
  });

  it("handles all tiers below threshold safely without thrashing, and picks best soft fallback if hard-blocked", () => {
    const profile = makeProfile([tier0, tier1, tier2]);

    // All below threshold, current not hard-blocked -> stays on current to avoid thrashing
    const stayDecision = evaluateModelProfileRoute({
      profile,
      current: { provider: "claude", model: "claude-sonnet-4-6" },
      nowSeconds: NOW,
      entries: [
        makeEvalInput(tier0, 0, { reading: makeReading(90, 90) }), // 10%
        makeEvalInput(tier1, 1, { reading: makeReading(88, 88) }), // 12%
        makeEvalInput(tier2, 2, { reading: makeReading(95, 95) }), // 5%
      ],
    });
    expect(stayDecision.selectedIndex).toBe(0);
    expect(stayDecision.shouldSwitch).toBe(false);
    expect(stayDecision.moveKind).toBe("stay");

    // Current IS hard-blocked -> picks tier with highest remainingPercent (tier1 = 12%)
    const softFallbackDecision = evaluateModelProfileRoute({
      profile,
      current: { provider: "claude", model: "claude-sonnet-4-6" },
      nowSeconds: NOW,
      currentHardBlocked: true,
      entries: [
        makeEvalInput(tier0, 0, { reading: makeReading(100, 100), usageLimited: true }),
        makeEvalInput(tier1, 1, { reading: makeReading(88, 88) }), // 12%
        makeEvalInput(tier2, 2, { reading: makeReading(95, 95) }), // 5%
      ],
    });
    expect(softFallbackDecision.selectedIndex).toBe(1);
    expect(softFallbackDecision.shouldSwitch).toBe(true);
    expect(softFallbackDecision.moveKind).toBe("fallback");

    // All tiers hard-unavailable -> returns none safely
    const noneDecision = evaluateModelProfileRoute({
      profile,
      current: { provider: "claude", model: "claude-sonnet-4-6" },
      nowSeconds: NOW,
      entries: [
        makeEvalInput(tier0, 0, { usageLimited: true }),
        makeEvalInput(tier1, 1, { providerAvailable: false }),
        makeEvalInput(tier2, 2, { workspaceBlocked: true }),
      ],
    });
    expect(noneDecision.selectedIndex).toBe(-1);
    expect(noneDecision.selected).toBeNull();
    expect(noneDecision.shouldSwitch).toBe(false);
    expect(noneDecision.moveKind).toBe("none");
  });

  it("builds AgentModelProfileState with fallback metadata when running on fallback tier", () => {
    const profile = makeProfile([tier0, tier1]);
    const decision = evaluateModelProfileRoute({
      profile,
      current: { provider: "claude", model: "claude-sonnet-4-6" },
      nowSeconds: NOW,
      entries: [
        makeEvalInput(tier0, 0, { reading: makeReading(88, 50) }), // 12%
        makeEvalInput(tier1, 1, { reading: makeReading(20, 20) }),
      ],
    });

    const state = buildAgentModelProfileState("agent-1", profile, decision);
    expect(state.agentId).toBe("agent-1");
    expect(state.profileId).toBe(profile.id);
    expect(state.activeEntryIndex).toBe(1);
    expect(state.isFallback).toBe(true);
    expect(state.fallbackReason).toBe("below-threshold");
    expect(state.fallbackSourceProvider).toBe("claude");
    expect(state.fallbackSourceModel).toBe("claude-sonnet-4-6");
    expect(state.fallbackSourceRemainingPercent).toBe(12);
    expect(state.entries).toHaveLength(2);
  });
});

describe("separate 5-hour and weekly thresholds", () => {
  const claude = { provider: "claude" as const, model: "claude-sonnet-4-6" };
  const gemini = { provider: "antigravity" as const, model: "gemini-2.5-pro" };
  const route = (
    tier0: ModelProfileEntry,
    reading: ModelProfileQuotaReading,
    current: { provider: "claude" | "antigravity"; model: string } = claude,
    extra: { restart?: boolean; autoReturn?: boolean } = {},
  ) => {
    const tier1 = makeEntry({ ...gemini });
    return evaluateModelProfileRoute({
      profile: makeProfile([tier0, tier1], { autoReturn: extra.autoReturn ?? true }),
      current,
      nowSeconds: NOW,
      restart: extra.restart,
      entries: [makeEvalInput(tier0, 0, { reading }), makeEvalInput(tier1, 1, { reading: makeReading(10, 10) })],
    });
  };

  it("uses each window's own threshold", () => {
    const tier0 = makeEntry({ ...claude, primaryMinRemainingPercent: 30, secondaryMinRemainingPercent: 5 });
    // 5h: 25% left <= 30 -> switch, although the week (90% left) is fine.
    const shortLow = route(tier0, makeReading(75, 10));
    expect(shortLow.selectedIndex).toBe(1);
    expect(shortLow.entryStatuses[0]).toMatchObject({
      reason: "below-threshold",
      limitingWindow: "primary",
      remainingPercent: 25,
      minRemainingPercent: 30,
      primaryRemainingPercent: 25,
      secondaryRemainingPercent: 90,
      primaryMinRemainingPercent: 30,
      secondaryMinRemainingPercent: 5,
    });
    // Week: 8% left is above its 5% threshold, 5h: 60% left -> stay.
    const weekLowButAbove = route(tier0, makeReading(40, 92));
    expect(weekLowButAbove.selectedIndex).toBe(0);
    expect(weekLowButAbove.moveKind).toBe("stay");
    // Week: 4% left <= 5 -> switch.
    const weekLow = route(tier0, makeReading(40, 96));
    expect(weekLow.selectedIndex).toBe(1);
    expect(weekLow.entryStatuses[0]?.limitingWindow).toBe("secondary");
    expect(weekLow.entryStatuses[0]?.minRemainingPercent).toBe(5);
  });

  it("keeps old profiles working: the shared threshold applies to both windows", () => {
    const legacy = makeEntry({ ...claude, minRemainingPercent: 20 });
    expect(route(legacy, makeReading(81, 10)).selectedIndex).toBe(1); // 5h 19% left
    expect(route(legacy, makeReading(10, 81)).selectedIndex).toBe(1); // week 19% left
    expect(route(legacy, makeReading(70, 70)).selectedIndex).toBe(0);
    // One own value overrides only its window.
    const weekOnly = makeEntry({ ...claude, minRemainingPercent: 20, secondaryMinRemainingPercent: 5 });
    expect(route(weekOnly, makeReading(10, 90)).selectedIndex).toBe(0); // week 10% > 5
    expect(route(weekOnly, makeReading(85, 10)).selectedIndex).toBe(1); // 5h 15% <= 20
  });

  it("returns only when every window has reset or is a buffer above its own threshold", () => {
    const tier0 = makeEntry({ ...claude, primaryMinRemainingPercent: 30, secondaryMinRemainingPercent: 5 });
    const buffer = MODEL_PROFILE_HYSTERESIS_BUFFER_PERCENT;
    // 5h is fine, week sits 1 point above its threshold, under the buffer: keep waiting on the fallback.
    const weekWaits = route(tier0, makeReading(10, 100 - (5 + buffer - 1)), gemini);
    expect(weekWaits.selectedIndex).toBe(1);
    expect(weekWaits.entryStatuses[0]).toMatchObject({ reason: "hysteresis-wait", limitingWindow: "secondary" });
    // Week reaches its threshold + buffer, 5h has 30 + buffer left: return.
    const back = route(tier0, makeReading(100 - (30 + buffer), 100 - (5 + buffer)), gemini);
    expect(back.selectedIndex).toBe(0);
    expect(back.moveKind).toBe("return");
    // 5h under 30 + buffer: wait, even though the week is high.
    const shortWaits = route(tier0, makeReading(100 - (30 + buffer - 1), 10), gemini);
    expect(shortWaits.selectedIndex).toBe(1);
    expect(shortWaits.entryStatuses[0]?.limitingWindow).toBe("primary");
    // The 5h window reset: it counts as full, the week decides on its own.
    const shortReset = route(tier0, makeReading(95, 10, NOW - 1), gemini);
    expect(shortReset.selectedIndex).toBe(0);
  });

  it("restart chooses from the top instead of staying on the entry the agent happens to use", () => {
    const tier0 = makeEntry({ ...claude });
    const stays = route(tier0, makeReading(10, 10), gemini, { autoReturn: false });
    expect(stays.selectedIndex).toBe(1);
    expect(stays.shouldSwitch).toBe(false);
    const restarted = route(tier0, makeReading(10, 10), gemini, { autoReturn: false, restart: true });
    expect(restarted.selectedIndex).toBe(0);
    expect(restarted.shouldSwitch).toBe(true);
    expect(restarted.moveKind).toBe("initial");
    // Already on the right entry: nothing to do.
    const same = route(tier0, makeReading(10, 10), claude, { restart: true });
    expect(same.selectedIndex).toBe(0);
    expect(same.shouldSwitch).toBe(false);
  });
});
