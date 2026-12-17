import {
  type AccountUsage,
  type AccountUsageLimit,
  type AccountUsageWindow,
  type AgentModelProfileState,
  type AgentProviderId,
  type AgentStatus,
  agentProviderDescriptor,
  agentProviderName,
  type ClientAgentModelOption,
  DEFAULT_PROVIDER_ACCOUNT_ID,
  type ModelProfileEntry,
  type ModelProfileWindow,
  type ModelProfileWindowScope,
  modelProfileWindowThresholds,
} from "@openbot/contracts/ipc";
import type { AppTranslate } from "@openbot/i18n";
import { type PlanLimitTone, usageRemainingPercent, usageTone } from "@openbot/team-client/plan-limits";
import { findModelOption } from "../../components/provider-accounts";

export type ModelProfileQuotaState =
  | "ready"
  | "below-threshold"
  | "exhausted"
  | "unreported"
  | "unavailable"
  | "read-failed";

export interface ModelProfileEntryQuota {
  state: ModelProfileQuotaState;
  remainingPercent: number | null;
  primaryPercent: number | null;
  secondaryPercent: number | null;
  tone: PlanLimitTone;
  /** Below threshold: the window at or below its own threshold, and that threshold. */
  limitingWindow?: ModelProfileWindow | undefined;
  threshold?: number | undefined;
}

function windowRemainingPercent(window: AccountUsageWindow | null | undefined, nowMs: number): number | null {
  if (!window) return null;
  if (window.resetsAt !== null && window.resetsAt * 1_000 <= nowMs) return 100;
  return usageRemainingPercent(window.usedPercent);
}

function findUsageLimit(
  usage: AccountUsage | null | undefined,
  provider: AgentProviderId,
  accountId: string | undefined,
): AccountUsageLimit | undefined {
  const limits = usage?.limits;
  if (!limits?.length) return undefined;
  const targetAccount = accountId ?? DEFAULT_PROVIDER_ACCOUNT_ID;
  return (
    limits.find(
      (limit) => limit.id === provider && (limit.accountId ?? DEFAULT_PROVIDER_ACCOUNT_ID) === targetAccount,
    ) ??
    (targetAccount === DEFAULT_PROVIDER_ACCOUNT_ID
      ? limits.find((limit) => limit.id === provider && limit.accountId === undefined)
      : undefined)
  );
}

function scopedRemainingPercent(
  primaryPercent: number | null,
  secondaryPercent: number | null,
  scope: ModelProfileWindowScope,
): number | null {
  if (scope === "primary") return primaryPercent;
  if (scope === "secondary") return secondaryPercent;
  if (primaryPercent !== null && secondaryPercent !== null) return Math.min(primaryPercent, secondaryPercent);
  return primaryPercent ?? secondaryPercent;
}

export function resolveModelProfileEntryQuota(
  entry: Pick<
    ModelProfileEntry,
    | "provider"
    | "providerAccountId"
    | "minRemainingPercent"
    | "primaryMinRemainingPercent"
    | "secondaryMinRemainingPercent"
    | "windowScope"
  >,
  agentStatus: AgentStatus | undefined,
  usage: AccountUsage | null | undefined,
  nowMs = Date.now(),
): ModelProfileEntryQuota {
  const providerStatus = agentStatus?.providers?.find((status) => status.id === entry.provider);
  const accountId = entry.providerAccountId ?? DEFAULT_PROVIDER_ACCOUNT_ID;
  const accounts = providerStatus?.accounts;
  const account = accounts?.find((item) => item.id === accountId);
  const providerReady =
    providerStatus !== undefined &&
    providerStatus.off !== true &&
    providerStatus.state === "available" &&
    (accounts === undefined ? accountId === DEFAULT_PROVIDER_ACCOUNT_ID : account?.state === "connected");

  if (!providerReady) {
    return {
      state: "unavailable",
      remainingPercent: null,
      primaryPercent: null,
      secondaryPercent: null,
      tone: "neutral",
    };
  }

  const descriptor = agentProviderDescriptor(entry.provider);
  if (!descriptor.reportsUsage) {
    return {
      state: "unreported",
      remainingPercent: null,
      primaryPercent: null,
      secondaryPercent: null,
      tone: "neutral",
    };
  }

  const limit = findUsageLimit(usage, entry.provider, entry.providerAccountId);
  if (!limit) {
    return {
      state: "unreported",
      remainingPercent: null,
      primaryPercent: null,
      secondaryPercent: null,
      tone: "neutral",
    };
  }

  const primaryPercent = windowRemainingPercent(limit.primary, nowMs);
  const secondaryPercent = windowRemainingPercent(limit.secondary, nowMs);
  const remainingPercent = scopedRemainingPercent(primaryPercent, secondaryPercent, entry.windowScope);

  if (remainingPercent === null) {
    return {
      state: limit.readFailed ? "read-failed" : "unreported",
      remainingPercent: null,
      primaryPercent,
      secondaryPercent,
      tone: "neutral",
    };
  }

  const rounded = Math.round(remainingPercent);
  const tone = usageTone(rounded);
  if (rounded <= 0) {
    return {
      state: "exhausted",
      remainingPercent: 0,
      primaryPercent: primaryPercent === null ? null : Math.round(primaryPercent),
      secondaryPercent: secondaryPercent === null ? null : Math.round(secondaryPercent),
      tone: "critical",
    };
  }

  const thresholds = modelProfileWindowThresholds(entry);
  const below = (["primary", "secondary"] as const)
    .filter((window) => entry.windowScope === "any" || entry.windowScope === window)
    .map((window) => ({
      window,
      percent: window === "primary" ? primaryPercent : secondaryPercent,
      threshold: thresholds[window],
    }))
    .filter(
      (item): item is { window: ModelProfileWindow; percent: number; threshold: number } =>
        item.percent !== null && item.threshold > 0 && Math.round(item.percent) <= item.threshold,
    )
    .sort((left, right) => left.percent - right.percent)[0];
  if (below) {
    return {
      state: "below-threshold",
      remainingPercent: Math.round(below.percent),
      primaryPercent: primaryPercent === null ? null : Math.round(primaryPercent),
      secondaryPercent: secondaryPercent === null ? null : Math.round(secondaryPercent),
      tone: tone === "neutral" ? "warning" : tone,
      limitingWindow: below.window,
      threshold: below.threshold,
    };
  }

  return {
    state: "ready",
    remainingPercent: rounded,
    primaryPercent: primaryPercent === null ? null : Math.round(primaryPercent),
    secondaryPercent: secondaryPercent === null ? null : Math.round(secondaryPercent),
    tone,
  };
}

export function formatModelProfileFallbackReason(
  state: AgentModelProfileState,
  options: {
    modelOptions?: readonly ClientAgentModelOption[] | undefined;
    providers?: AgentStatus["providers"] | undefined;
    includeProfileName?: boolean | undefined;
    t: AppTranslate;
  },
): string {
  const { t, modelOptions, providers, includeProfileName = true } = options;
  const activeEntry = state.entries[state.activeEntryIndex];
  const activeModelName = activeEntry
    ? (findModelOption(modelOptions ?? [], providers, activeEntry.provider, activeEntry.model)?.name ??
      agentProviderName(activeEntry.provider))
    : "";
  const activeProviderName = activeEntry ? agentProviderName(activeEntry.provider) : "";
  const toLabel =
    activeEntry && activeModelName !== activeProviderName
      ? `${activeProviderName} (${activeModelName})`
      : activeProviderName || activeModelName;

  const sourceProvider = state.fallbackSourceProvider ?? state.entries[state.primaryEntryIndex]?.provider;
  const fromName = sourceProvider ? agentProviderName(sourceProvider) : "";
  const remaining =
    state.fallbackSourceRemainingPercent !== undefined && state.fallbackSourceRemainingPercent !== null
      ? Math.round(state.fallbackSourceRemainingPercent)
      : null;

  if (
    fromName &&
    toLabel &&
    remaining !== null &&
    (state.fallbackReason === "below-threshold" || state.fallbackReason === "hysteresis-wait")
  ) {
    return includeProfileName && state.profileName
      ? t("modelProfiles.fallback.withPercentNamed", {
          from: fromName,
          percent: remaining,
          to: toLabel,
          profile: state.profileName,
        })
      : t("modelProfiles.fallback.withPercent", {
          from: fromName,
          percent: remaining,
          to: toLabel,
        });
  }

  if (fromName && toLabel) {
    return includeProfileName && state.profileName
      ? t("modelProfiles.fallback.limitOrErrorNamed", {
          from: fromName,
          to: toLabel,
          profile: state.profileName,
        })
      : t("modelProfiles.fallback.limitOrError", {
          from: fromName,
          to: toLabel,
        });
  }

  return t("modelProfiles.fallback.generic", {
    to: toLabel || String(state.activeEntryIndex + 1),
    tier: state.activeEntryIndex + 1,
    profile: state.profileName,
  });
}
