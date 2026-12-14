import { type AgentProviderId, isAgentProvider } from "./agent-providers";
import {
  type AgentModelId,
  type AgentReasoningEffort,
  isAgentModel,
  isReasoningEffort,
} from "./ipc-agent-identity";
import { isProviderAccountId } from "./ipc-agent-status";
import { integerInRange, isBoundedString, isIdentifier } from "./ipc-bounded-values";
import { isBoolean, isDynamicRecord, isNumber, isOneOf, isString } from "./runtime-values";

export const MODEL_PROFILE_ENTRY_LIMIT = 8;
export const MODEL_PROFILE_LIMIT = 100;
export const MODEL_PROFILE_NAME_MAX = 80;
export const MODEL_PROFILE_DESCRIPTION_MAX = 280;
export const MODEL_PROFILE_DEFAULT_MIN_REMAINING_PERCENT = 15;
export const MODEL_PROFILE_HYSTERESIS_BUFFER_PERCENT = 10;

export const MODEL_PROFILE_WINDOW_SCOPES = ["primary", "secondary", "any"] as const;
export type ModelProfileWindowScope = (typeof MODEL_PROFILE_WINDOW_SCOPES)[number];
export const MODEL_PROFILE_DEFAULT_WINDOW_SCOPE: ModelProfileWindowScope = "any";

export const MODEL_PROFILE_ENTRY_STATUS_REASONS = [
  "ready",
  "below-threshold",
  "hysteresis-wait",
  "usage-limited",
  "provider-error",
  "provider-unavailable",
  "workspace-only",
  "unreported-quota",
] as const;
export type ModelProfileEntryStatusReason = (typeof MODEL_PROFILE_ENTRY_STATUS_REASONS)[number];

const MODEL_PROFILE_ID_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/u;
const ISO_TIMESTAMP_MAX = 64;

export interface ModelProfileEntry {
  provider: AgentProviderId;
  model: AgentModelId;
  providerAccountId?: string | undefined;
  reasoningEffort?: AgentReasoningEffort | undefined;
  minRemainingPercent: number;
  windowScope: ModelProfileWindowScope;
}

export interface ModelProfileEntryInput {
  provider: AgentProviderId;
  model: AgentModelId;
  providerAccountId?: string | undefined;
  reasoningEffort?: AgentReasoningEffort | undefined;
  minRemainingPercent?: number | undefined;
  windowScope?: ModelProfileWindowScope | undefined;
}

export interface ModelProfile {
  id: string;
  name: string;
  description?: string | undefined;
  autoReturn: boolean;
  entries: ModelProfileEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateModelProfileInput {
  name: string;
  description?: string | undefined;
  autoReturn?: boolean | undefined;
  entries: ModelProfileEntryInput[];
}

export interface UpdateModelProfileInput {
  id: string;
  name?: string | undefined;
  description?: string | null | undefined;
  autoReturn?: boolean | undefined;
  entries?: ModelProfileEntryInput[] | undefined;
}

export interface DeleteModelProfileInput {
  id: string;
}

export interface ModelProfileEntryStatus {
  index: number;
  provider: AgentProviderId;
  model: AgentModelId;
  providerAccountId?: string | undefined;
  remainingPercent: number | null;
  minRemainingPercent: number;
  windowScope: ModelProfileWindowScope;
  available: boolean;
  reason: ModelProfileEntryStatusReason;
  resetsAt: number | null;
}

export interface AgentModelProfileState {
  agentId: string;
  profileId: string;
  profileName: string;
  activeEntryIndex: number;
  primaryEntryIndex: number;
  isFallback: boolean;
  fallbackReason?: ModelProfileEntryStatusReason | undefined;
  fallbackSourceProvider?: AgentProviderId | undefined;
  fallbackSourceModel?: AgentModelId | undefined;
  fallbackSourceRemainingPercent?: number | null | undefined;
  entries: ModelProfileEntryStatus[];
}

export function isModelProfileId(value: unknown): value is string {
  return isString(value) && MODEL_PROFILE_ID_PATTERN.test(value);
}

export function isModelProfileWindowScope(value: unknown): value is ModelProfileWindowScope {
  return isOneOf(MODEL_PROFILE_WINDOW_SCOPES, value);
}

export function isModelProfileEntryStatusReason(value: unknown): value is ModelProfileEntryStatusReason {
  return isOneOf(MODEL_PROFILE_ENTRY_STATUS_REASONS, value);
}

export function isModelProfileMinRemainingPercent(value: unknown): value is number {
  return integerInRange(value, 0, 99);
}

export function modelProfileName(value: unknown): string | null {
  if (!isString(value)) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 && trimmed.length <= MODEL_PROFILE_NAME_MAX ? trimmed : null;
}

export function modelProfileDescription(value: unknown): string | undefined | null {
  if (value === undefined) return undefined;
  if (!isString(value)) return null;
  const trimmed = value.trim();
  if (trimmed.length === 0) return undefined;
  return trimmed.length <= MODEL_PROFILE_DESCRIPTION_MAX ? trimmed : null;
}

export function isModelProfileEntry(value: unknown): value is ModelProfileEntry {
  return (
    isDynamicRecord(value) &&
    isAgentProvider(value.provider) &&
    isAgentModel(value.model) &&
    (value.providerAccountId === undefined || isProviderAccountId(value.providerAccountId)) &&
    (value.reasoningEffort === undefined || isReasoningEffort(value.reasoningEffort)) &&
    isModelProfileMinRemainingPercent(value.minRemainingPercent) &&
    isModelProfileWindowScope(value.windowScope)
  );
}

export function normalizeModelProfileEntry(value: unknown): ModelProfileEntry {
  if (!isDynamicRecord(value)) throw new Error("Invalid model profile entry.");
  if (!isAgentProvider(value.provider)) throw new Error("Invalid model profile provider.");
  if (!isAgentModel(value.model) || value.model.trim().length === 0) throw new Error("Invalid model profile model.");
  if (value.providerAccountId !== undefined && !isProviderAccountId(value.providerAccountId)) {
    throw new Error("Invalid model profile provider account.");
  }
  if (value.reasoningEffort !== undefined && !isReasoningEffort(value.reasoningEffort)) {
    throw new Error("Invalid model profile reasoning effort.");
  }
  const minRemainingPercent =
    value.minRemainingPercent === undefined ? MODEL_PROFILE_DEFAULT_MIN_REMAINING_PERCENT : value.minRemainingPercent;
  if (!isModelProfileMinRemainingPercent(minRemainingPercent)) {
    throw new Error("Invalid model profile minimum remaining percent (expected integer 0-99).");
  }
  const windowScope = value.windowScope === undefined ? MODEL_PROFILE_DEFAULT_WINDOW_SCOPE : value.windowScope;
  if (!isModelProfileWindowScope(windowScope)) {
    throw new Error("Invalid model profile window scope.");
  }
  return {
    provider: value.provider,
    model: value.model,
    ...(value.providerAccountId !== undefined ? { providerAccountId: value.providerAccountId } : {}),
    ...(value.reasoningEffort !== undefined ? { reasoningEffort: value.reasoningEffort } : {}),
    minRemainingPercent,
    windowScope,
  };
}

export function normalizeModelProfileEntries(value: unknown): ModelProfileEntry[] {
  if (!Array.isArray(value) || value.length === 0 || value.length > MODEL_PROFILE_ENTRY_LIMIT) {
    throw new Error(`Model profile must have between 1 and ${MODEL_PROFILE_ENTRY_LIMIT} entries.`);
  }
  return value.map(normalizeModelProfileEntry);
}

export function isModelProfile(value: unknown): value is ModelProfile {
  return (
    isDynamicRecord(value) &&
    isModelProfileId(value.id) &&
    modelProfileName(value.name) !== null &&
    (value.description === undefined || isBoundedString(value.description, MODEL_PROFILE_DESCRIPTION_MAX)) &&
    isBoolean(value.autoReturn) &&
    Array.isArray(value.entries) &&
    value.entries.length >= 1 &&
    value.entries.length <= MODEL_PROFILE_ENTRY_LIMIT &&
    value.entries.every(isModelProfileEntry) &&
    isBoundedString(value.createdAt, ISO_TIMESTAMP_MAX) &&
    isBoundedString(value.updatedAt, ISO_TIMESTAMP_MAX)
  );
}

export function decodeModelProfile(value: unknown): ModelProfile {
  if (!isModelProfile(value)) throw new Error("Invalid model profile.");
  return {
    id: value.id,
    name: value.name.trim(),
    ...(value.description !== undefined && value.description.trim().length > 0
      ? { description: value.description.trim() }
      : {}),
    autoReturn: value.autoReturn,
    entries: value.entries.map((entry) => ({
      provider: entry.provider,
      model: entry.model,
      ...(entry.providerAccountId !== undefined ? { providerAccountId: entry.providerAccountId } : {}),
      ...(entry.reasoningEffort !== undefined ? { reasoningEffort: entry.reasoningEffort } : {}),
      minRemainingPercent: entry.minRemainingPercent,
      windowScope: entry.windowScope,
    })),
    createdAt: value.createdAt,
    updatedAt: value.updatedAt,
  };
}

export function decodeModelProfiles(value: unknown): ModelProfile[] {
  if (!Array.isArray(value) || value.length > MODEL_PROFILE_LIMIT) {
    throw new Error("Invalid model profile list.");
  }
  return value.map(decodeModelProfile);
}

export function decodeModelProfileEntryStatus(value: unknown): ModelProfileEntryStatus {
  if (
    !isDynamicRecord(value) ||
    !integerInRange(value.index, 0, MODEL_PROFILE_ENTRY_LIMIT - 1) ||
    !isAgentProvider(value.provider) ||
    !isAgentModel(value.model) ||
    (value.providerAccountId !== undefined && !isProviderAccountId(value.providerAccountId)) ||
    (value.remainingPercent !== null &&
      (!isNumber(value.remainingPercent) || !Number.isFinite(value.remainingPercent))) ||
    !isModelProfileMinRemainingPercent(value.minRemainingPercent) ||
    !isModelProfileWindowScope(value.windowScope) ||
    !isBoolean(value.available) ||
    !isModelProfileEntryStatusReason(value.reason) ||
    (value.resetsAt !== null && (!isNumber(value.resetsAt) || !Number.isFinite(value.resetsAt)))
  ) {
    throw new Error("Invalid model profile entry status.");
  }
  return {
    index: value.index,
    provider: value.provider,
    model: value.model,
    ...(value.providerAccountId !== undefined ? { providerAccountId: value.providerAccountId } : {}),
    remainingPercent: value.remainingPercent,
    minRemainingPercent: value.minRemainingPercent,
    windowScope: value.windowScope,
    available: value.available,
    reason: value.reason,
    resetsAt: value.resetsAt,
  };
}

export function decodeAgentModelProfileState(value: unknown): AgentModelProfileState | null {
  if (value === null) return null;
  if (
    !isDynamicRecord(value) ||
    !isIdentifier(value.agentId) ||
    !isModelProfileId(value.profileId) ||
    modelProfileName(value.profileName) === null ||
    !integerInRange(value.activeEntryIndex, -1, MODEL_PROFILE_ENTRY_LIMIT - 1) ||
    !integerInRange(value.primaryEntryIndex, 0, MODEL_PROFILE_ENTRY_LIMIT - 1) ||
    !isBoolean(value.isFallback) ||
    (value.fallbackReason !== undefined && !isModelProfileEntryStatusReason(value.fallbackReason)) ||
    (value.fallbackSourceProvider !== undefined && !isAgentProvider(value.fallbackSourceProvider)) ||
    (value.fallbackSourceModel !== undefined && !isAgentModel(value.fallbackSourceModel)) ||
    (value.fallbackSourceRemainingPercent !== undefined &&
      value.fallbackSourceRemainingPercent !== null &&
      (!isNumber(value.fallbackSourceRemainingPercent) || !Number.isFinite(value.fallbackSourceRemainingPercent))) ||
    !Array.isArray(value.entries) ||
    value.entries.length > MODEL_PROFILE_ENTRY_LIMIT
  ) {
    throw new Error("Invalid agent model profile state.");
  }
  return {
    agentId: value.agentId,
    profileId: value.profileId,
    profileName: (value.profileName as string).trim(),
    activeEntryIndex: value.activeEntryIndex,
    primaryEntryIndex: value.primaryEntryIndex,
    isFallback: value.isFallback,
    ...(value.fallbackReason !== undefined ? { fallbackReason: value.fallbackReason } : {}),
    ...(value.fallbackSourceProvider !== undefined ? { fallbackSourceProvider: value.fallbackSourceProvider } : {}),
    ...(value.fallbackSourceModel !== undefined ? { fallbackSourceModel: value.fallbackSourceModel } : {}),
    ...(value.fallbackSourceRemainingPercent !== undefined
      ? { fallbackSourceRemainingPercent: value.fallbackSourceRemainingPercent }
      : {}),
    entries: value.entries.map(decodeModelProfileEntryStatus),
  };
}
