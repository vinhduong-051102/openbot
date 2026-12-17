import {
  type AccountUsageWindow,
  type AgentModelChoice,
  type AgentModelId,
  type AgentModelProfileState,
  type AgentProviderId,
  MODEL_PROFILE_HYSTERESIS_BUFFER_PERCENT,
  type ModelProfile,
  type ModelProfileEntry,
  type ModelProfileEntryStatus,
  type ModelProfileEntryStatusReason,
  type ModelProfileWindow,
  type ModelProfileWindowScope,
  type ModelProfileWindowThresholds,
  modelProfileWindowThresholds,
  sameAgentModelChoice,
} from "@openbot/contracts/ipc";

export interface ModelProfileQuotaReading {
  primary: AccountUsageWindow | null;
  secondary: AccountUsageWindow | null;
}

export interface ModelProfileEntryEvaluationInput {
  entry: ModelProfileEntry;
  index: number;
  reportsUsage: boolean;
  reading: ModelProfileQuotaReading | null;
  providerAvailable: boolean;
  workspaceBlocked: boolean;
  usageLimited: boolean;
  providerFailed: boolean;
}

export interface ModelProfileRouteInput {
  profile: ModelProfile;
  entries: readonly ModelProfileEntryEvaluationInput[];
  current: AgentModelChoice;
  nowSeconds: number;
  currentHardBlocked?: boolean | undefined;
  /**
   * The profile was just given to the agent (or its entries changed): choose again from the top, as if the agent
   * were on no entry, instead of staying on the entry it happens to use.
   */
  restart?: boolean | undefined;
}

export type ModelProfileMoveKind = "stay" | "fallback" | "return" | "initial" | "none";

export interface ModelProfileFallbackSource {
  entryIndex: number;
  provider: AgentProviderId;
  model: AgentModelId;
  remainingPercent: number | null;
  reason: ModelProfileEntryStatusReason;
}

export interface ModelProfileRouteDecision {
  selected: ModelProfileEntry | null;
  selectedIndex: number;
  shouldSwitch: boolean;
  moveKind: ModelProfileMoveKind;
  entryStatuses: ModelProfileEntryStatus[];
  fallbackSource?: ModelProfileFallbackSource | undefined;
}

export interface ComputedQuotaRemaining {
  remainingPercent: number | null;
  allReset: boolean;
  resetsAt: number | null;
}

function clampPercent(value: number): number {
  return Math.max(0, Math.min(100, value));
}

function selectScopeWindows(
  reading: ModelProfileQuotaReading | null,
  scope: ModelProfileWindowScope,
): AccountUsageWindow[] {
  if (!reading) return [];
  if (scope === "primary") return reading.primary ? [reading.primary] : [];
  if (scope === "secondary") return reading.secondary ? [reading.secondary] : [];
  return [reading.primary, reading.secondary].filter(
    (window): window is AccountUsageWindow => window !== null && window !== undefined,
  );
}

export function computeQuotaRemaining(
  reading: ModelProfileQuotaReading | null,
  scope: ModelProfileWindowScope,
  nowSeconds: number,
): ComputedQuotaRemaining {
  const windows = selectScopeWindows(reading, scope);
  if (windows.length === 0) {
    return { remainingPercent: null, allReset: false, resetsAt: null };
  }

  let minRemaining = 100;
  let allReset = true;
  let earliestReset: number | null = null;

  for (const window of windows) {
    const hasReset = window.resetsAt !== null && window.resetsAt <= nowSeconds;
    const remaining = hasReset ? 100 : 100 - clampPercent(window.usedPercent);
    if (!hasReset) {
      allReset = false;
      if (window.resetsAt !== null) {
        earliestReset = earliestReset === null ? window.resetsAt : Math.min(earliestReset, window.resetsAt);
      }
    }
    if (remaining < minRemaining) {
      minRemaining = remaining;
    }
  }

  return {
    remainingPercent: minRemaining,
    allReset,
    resetsAt: earliestReset,
  };
}

export interface ModelProfileWindowQuota {
  window: ModelProfileWindow;
  remainingPercent: number;
  hasReset: boolean;
  resetsAt: number | null;
  threshold: number;
  belowThreshold: boolean;
  passesReturn: boolean;
}

export interface ModelProfileQuotaEvaluation {
  windows: ModelProfileWindowQuota[];
  /** Remaining percent that matters: the window below its threshold, else the one that blocks a return, else the lowest. */
  remainingPercent: number | null;
  belowThreshold: boolean;
  passesReturn: boolean;
  limitingWindow: ModelProfileWindow | null;
  resetsAt: number | null;
}

function windowsInScope(
  reading: ModelProfileQuotaReading | null,
  scope: ModelProfileWindowScope,
): Array<{ window: ModelProfileWindow; usage: AccountUsageWindow }> {
  if (!reading) return [];
  const result: Array<{ window: ModelProfileWindow; usage: AccountUsageWindow }> = [];
  if (scope !== "secondary" && reading.primary) result.push({ window: "primary", usage: reading.primary });
  if (scope !== "primary" && reading.secondary) result.push({ window: "secondary", usage: reading.secondary });
  return result;
}

/**
 * Checks each usage window in scope against its own threshold.
 * - Below threshold: any window has `remaining <= its threshold` (a window whose reset time passed counts as full).
 * - Return (hysteresis): every window has reset or has `remaining >= its threshold + buffer`, so a fallback does
 *   not bounce back while one window still sits just above its threshold.
 */
export function evaluateModelProfileQuota(
  reading: ModelProfileQuotaReading | null,
  scope: ModelProfileWindowScope,
  thresholds: ModelProfileWindowThresholds,
  nowSeconds: number,
): ModelProfileQuotaEvaluation {
  const windows = windowsInScope(reading, scope).map(({ window, usage }): ModelProfileWindowQuota => {
    const hasReset = usage.resetsAt !== null && usage.resetsAt <= nowSeconds;
    const remainingPercent = hasReset ? 100 : 100 - clampPercent(usage.usedPercent);
    const threshold = thresholds[window];
    const returnThreshold = Math.min(100, threshold + MODEL_PROFILE_HYSTERESIS_BUFFER_PERCENT);
    return {
      window,
      remainingPercent,
      hasReset,
      resetsAt: hasReset ? null : usage.resetsAt,
      threshold,
      belowThreshold: remainingPercent <= threshold,
      passesReturn: hasReset || remainingPercent >= returnThreshold,
    };
  });
  if (windows.length === 0) {
    return {
      windows,
      remainingPercent: null,
      belowThreshold: false,
      passesReturn: true,
      limitingWindow: null,
      resetsAt: null,
    };
  }
  const lowest = (items: ModelProfileWindowQuota[]) =>
    items.reduce<ModelProfileWindowQuota | null>(
      (best, item) => (best === null || item.remainingPercent < best.remainingPercent ? item : best),
      null,
    );
  const below = windows.filter((item) => item.belowThreshold);
  const blocking = windows.filter((item) => !item.passesReturn);
  const limiting = lowest(below) ?? lowest(blocking);
  const deciding = limiting ?? lowest(windows);
  const resetTimes = (limiting ? [limiting] : windows)
    .map((item) => item.resetsAt)
    .filter((value): value is number => value !== null);
  return {
    windows,
    remainingPercent: deciding?.remainingPercent ?? null,
    belowThreshold: below.length > 0,
    passesReturn: blocking.length === 0,
    limitingWindow: limiting?.window ?? null,
    resetsAt: resetTimes.length > 0 ? Math.min(...resetTimes) : null,
  };
}

interface EvaluatedEntry {
  input: ModelProfileEntryEvaluationInput;
  remainingPercent: number | null;
  resetsAt: number | null;
  windows: ModelProfileWindowQuota[];
  limitingWindow: ModelProfileWindow | null;
  hardUnavailable: boolean;
  belowThreshold: boolean;
  passesReturn: boolean;
  reason: ModelProfileEntryStatusReason;
}

function evaluateEntry(
  input: ModelProfileEntryEvaluationInput,
  currentIndex: number,
  autoReturn: boolean,
  nowSeconds: number,
): EvaluatedEntry {
  const { entry, index, reportsUsage, reading, providerAvailable, workspaceBlocked, usageLimited, providerFailed } =
    input;
  const evaluation = reportsUsage
    ? evaluateModelProfileQuota(reading, entry.windowScope, modelProfileWindowThresholds(entry), nowSeconds)
    : null;
  const quota = {
    remainingPercent: evaluation?.remainingPercent ?? null,
    resetsAt: evaluation?.resetsAt ?? null,
    windows: evaluation?.windows ?? [],
    limitingWindow: evaluation?.limitingWindow ?? null,
  };

  if (workspaceBlocked) {
    return {
      input,
      ...quota,
      hardUnavailable: true,
      belowThreshold: false,
      passesReturn: false,
      reason: "workspace-only",
    };
  }
  if (!providerAvailable) {
    return {
      input,
      ...quota,
      hardUnavailable: true,
      belowThreshold: false,
      passesReturn: false,
      reason: "provider-unavailable",
    };
  }
  if (usageLimited) {
    return {
      input,
      ...quota,
      hardUnavailable: true,
      belowThreshold: true,
      passesReturn: false,
      reason: "usage-limited",
    };
  }
  if (providerFailed) {
    return {
      input,
      ...quota,
      hardUnavailable: true,
      belowThreshold: false,
      passesReturn: false,
      reason: "provider-error",
    };
  }

  if (evaluation === null || evaluation.remainingPercent === null) {
    return {
      input,
      ...quota,
      hardUnavailable: false,
      belowThreshold: false,
      passesReturn: true,
      reason: "unreported-quota",
    };
  }

  const { belowThreshold, passesReturn } = evaluation;

  let reason: ModelProfileEntryStatusReason;
  if (belowThreshold) {
    reason = "below-threshold";
  } else if (currentIndex >= 0 && index < currentIndex && autoReturn && !passesReturn) {
    reason = "hysteresis-wait";
  } else {
    reason = "ready";
  }

  return {
    input,
    ...quota,
    hardUnavailable: false,
    belowThreshold,
    passesReturn,
    reason,
  };
}

function entryWindowStatus(
  item: EvaluatedEntry,
): Pick<
  ModelProfileEntryStatus,
  | "remainingPercent"
  | "minRemainingPercent"
  | "primaryRemainingPercent"
  | "secondaryRemainingPercent"
  | "primaryMinRemainingPercent"
  | "secondaryMinRemainingPercent"
  | "limitingWindow"
> {
  const thresholds = modelProfileWindowThresholds(item.input.entry);
  const scope = item.input.entry.windowScope;
  const remaining = (window: ModelProfileWindow) =>
    item.windows.find((quota) => quota.window === window)?.remainingPercent ?? null;
  return {
    remainingPercent: item.remainingPercent,
    minRemainingPercent: item.limitingWindow ? thresholds[item.limitingWindow] : item.input.entry.minRemainingPercent,
    ...(scope !== "secondary"
      ? { primaryRemainingPercent: remaining("primary"), primaryMinRemainingPercent: thresholds.primary }
      : {}),
    ...(scope !== "primary"
      ? { secondaryRemainingPercent: remaining("secondary"), secondaryMinRemainingPercent: thresholds.secondary }
      : {}),
    ...(item.limitingWindow ? { limitingWindow: item.limitingWindow } : {}),
  };
}

function pickBestSoftFallback(evaluated: readonly EvaluatedEntry[], excludeIndex: number): EvaluatedEntry | undefined {
  let best: EvaluatedEntry | undefined;
  let bestScore = -1;
  for (const item of evaluated) {
    if (item.input.index === excludeIndex || item.hardUnavailable) continue;
    const score = item.remainingPercent ?? 100;
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }
  return best;
}

export function evaluateModelProfileRoute(input: ModelProfileRouteInput): ModelProfileRouteDecision {
  const { profile, entries, current, nowSeconds, currentHardBlocked = false } = input;
  const currentIndex = input.restart ? -1 : entries.findIndex((item) => sameAgentModelChoice(item.entry, current));
  const evaluated = entries.map((item) => evaluateEntry(item, currentIndex, profile.autoReturn, nowSeconds));

  const entryStatuses: ModelProfileEntryStatus[] = evaluated.map((item) => ({
    index: item.input.index,
    provider: item.input.entry.provider,
    model: item.input.entry.model,
    ...(item.input.entry.providerAccountId !== undefined
      ? { providerAccountId: item.input.entry.providerAccountId }
      : {}),
    ...entryWindowStatus(item),
    windowScope: item.input.entry.windowScope,
    available: !item.hardUnavailable && !item.belowThreshold && item.reason !== "hysteresis-wait",
    reason: item.reason,
    resetsAt: item.resetsAt,
  }));

  const buildResult = (selectedIndex: number, moveKind: ModelProfileMoveKind): ModelProfileRouteDecision => {
    const selected = selectedIndex >= 0 ? (evaluated[selectedIndex]?.input.entry ?? null) : null;
    const shouldSwitch = selected !== null && !sameAgentModelChoice(selected, current);
    const primary = evaluated[0];
    const fallbackSource: ModelProfileFallbackSource | undefined =
      selected !== null && selectedIndex > 0 && primary
        ? {
            entryIndex: 0,
            provider: primary.input.entry.provider,
            model: primary.input.entry.model,
            remainingPercent: primary.remainingPercent,
            reason: primary.reason,
          }
        : undefined;
    return {
      selected,
      selectedIndex,
      shouldSwitch,
      moveKind,
      entryStatuses,
      ...(fallbackSource ? { fallbackSource } : {}),
    };
  };

  if (evaluated.length === 0) {
    return buildResult(-1, "none");
  }

  if (currentIndex >= 0) {
    // 1. If autoReturn is enabled, check higher-priority entries that satisfy hysteresis or reset.
    if (profile.autoReturn) {
      for (let i = 0; i < currentIndex; i++) {
        const candidate = evaluated[i];
        if (candidate && !candidate.hardUnavailable && !candidate.belowThreshold && candidate.passesReturn) {
          return buildResult(i, "return");
        }
      }
    }

    // 2. If current entry is still healthy and above threshold, stay on it.
    const currentEval = evaluated[currentIndex];
    if (currentEval && !currentEval.hardUnavailable && !currentHardBlocked && !currentEval.belowThreshold) {
      return buildResult(currentIndex, "stay");
    }

    // 3. Current entry is below threshold or hard-blocked: look for the first healthy entry after current.
    for (let i = currentIndex + 1; i < evaluated.length; i++) {
      const candidate = evaluated[i];
      if (candidate && !candidate.hardUnavailable && !candidate.belowThreshold) {
        return buildResult(i, "fallback");
      }
    }

    // 4. If none after current, look for any healthy entry before current.
    for (let i = 0; i < currentIndex; i++) {
      const candidate = evaluated[i];
      if (candidate && !candidate.hardUnavailable && !candidate.belowThreshold) {
        return buildResult(i, "return");
      }
    }

    // 5. All entries are below threshold or hard-unavailable.
    // If current is not hard-blocked, stay on current to avoid thrashing.
    if (currentEval && !currentEval.hardUnavailable && !currentHardBlocked) {
      return buildResult(currentIndex, "stay");
    }

    // Current IS hard-blocked: pick the best non-hard-unavailable fallback if any exists.
    const softFallback = pickBestSoftFallback(evaluated, currentIndex);
    if (softFallback) {
      return buildResult(softFallback.input.index, "fallback");
    }

    return buildResult(-1, "none");
  }

  // Agent is not currently on any entry in the profile: pick the first healthy entry.
  const firstHealthy = evaluated.find((item) => !item.hardUnavailable && !item.belowThreshold);
  if (firstHealthy) {
    return buildResult(firstHealthy.input.index, "initial");
  }

  const bestAvailable = pickBestSoftFallback(evaluated, -1);
  if (bestAvailable) {
    return buildResult(bestAvailable.input.index, "initial");
  }

  return buildResult(-1, "none");
}

export function buildAgentModelProfileState(
  agentId: string,
  profile: ModelProfile,
  decision: ModelProfileRouteDecision,
): AgentModelProfileState {
  return {
    agentId,
    profileId: profile.id,
    profileName: profile.name,
    activeEntryIndex: decision.selectedIndex,
    primaryEntryIndex: 0,
    isFallback: decision.selectedIndex > 0,
    ...(decision.fallbackSource
      ? {
          fallbackReason: decision.fallbackSource.reason,
          fallbackSourceProvider: decision.fallbackSource.provider,
          fallbackSourceModel: decision.fallbackSource.model,
          fallbackSourceRemainingPercent: decision.fallbackSource.remainingPercent,
        }
      : {}),
    entries: decision.entryStatuses,
  };
}
