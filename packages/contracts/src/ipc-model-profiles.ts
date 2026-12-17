import { type AgentProviderId, isAgentProvider } from "./agent-providers";
import { type AgentModelId, type AgentReasoningEffort, isAgentModel, isReasoningEffort } from "./ipc-agent-identity";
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
/** A single usage window: `primary` is the short one (5 hours), `secondary` the long one (weekly). */
export type ModelProfileWindow = Exclude<ModelProfileWindowScope, "any">;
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
  /** Shared threshold. Older profiles only have this one; it is the default for both windows. */
  minRemainingPercent: number;
  /** Threshold for the short (5-hour) window. Absent: `minRemainingPercent`. */
  primaryMinRemainingPercent?: number | undefined;
  /** Threshold for the long (weekly) window. Absent: `minRemainingPercent`. */
  secondaryMinRemainingPercent?: number | undefined;
  windowScope: ModelProfileWindowScope;
}

export interface ModelProfileEntryInput {
  provider: AgentProviderId;
  model: AgentModelId;
  providerAccountId?: string | undefined;
  reasoningEffort?: AgentReasoningEffort | undefined;
  minRemainingPercent?: number | undefined;
  primaryMinRemainingPercent?: number | undefined;
  secondaryMinRemainingPercent?: number | undefined;
  windowScope?: ModelProfileWindowScope | undefined;
}

export interface ModelProfileWindowThresholds {
  primary: number;
  secondary: number;
}

/** The switch threshold of each window: its own value, else the shared `minRemainingPercent`. */
export function modelProfileWindowThresholds(
  entry: Pick<ModelProfileEntry, "minRemainingPercent" | "primaryMinRemainingPercent" | "secondaryMinRemainingPercent">,
): ModelProfileWindowThresholds {
  return {
    primary: entry.primaryMinRemainingPercent ?? entry.minRemainingPercent,
    secondary: entry.secondaryMinRemainingPercent ?? entry.minRemainingPercent,
  };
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
  /** Threshold of the window that decides (`limitingWindow`), else the shared threshold. */
  minRemainingPercent: number;
  windowScope: ModelProfileWindowScope;
  primaryRemainingPercent?: number | null | undefined;
  secondaryRemainingPercent?: number | null | undefined;
  primaryMinRemainingPercent?: number | undefined;
  secondaryMinRemainingPercent?: number | undefined;
  /** The window at or below its threshold (or the one that blocks the return). */
  limitingWindow?: ModelProfileWindow | undefined;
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
  /** Whether the profile is the agent's own choice or comes from a folder default. */
  source?: AgentModelProfileSource | undefined;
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
    (value.primaryMinRemainingPercent === undefined ||
      isModelProfileMinRemainingPercent(value.primaryMinRemainingPercent)) &&
    (value.secondaryMinRemainingPercent === undefined ||
      isModelProfileMinRemainingPercent(value.secondaryMinRemainingPercent)) &&
    isModelProfileWindowScope(value.windowScope)
  );
}

function optionalWindowThreshold(value: unknown, name: string): number | undefined {
  if (value === undefined) return undefined;
  if (!isModelProfileMinRemainingPercent(value)) {
    throw new Error(`Invalid model profile ${name} (expected integer 0-99).`);
  }
  return value;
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
  const primaryMinRemainingPercent = optionalWindowThreshold(value.primaryMinRemainingPercent, "5-hour threshold");
  const secondaryMinRemainingPercent = optionalWindowThreshold(value.secondaryMinRemainingPercent, "weekly threshold");
  const ownThresholds = [primaryMinRemainingPercent, secondaryMinRemainingPercent].filter(
    (threshold): threshold is number => threshold !== undefined,
  );
  // Without a shared value, keep the lowest window threshold so older app versions still read a sensible one.
  const minRemainingPercent =
    value.minRemainingPercent !== undefined
      ? value.minRemainingPercent
      : ownThresholds.length > 0
        ? Math.min(...ownThresholds)
        : MODEL_PROFILE_DEFAULT_MIN_REMAINING_PERCENT;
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
    ...(primaryMinRemainingPercent !== undefined ? { primaryMinRemainingPercent } : {}),
    ...(secondaryMinRemainingPercent !== undefined ? { secondaryMinRemainingPercent } : {}),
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
      ...(entry.primaryMinRemainingPercent !== undefined
        ? { primaryMinRemainingPercent: entry.primaryMinRemainingPercent }
        : {}),
      ...(entry.secondaryMinRemainingPercent !== undefined
        ? { secondaryMinRemainingPercent: entry.secondaryMinRemainingPercent }
        : {}),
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

// ---------------------------------------------------------------------------
// Section (sidebar folder) defaults and group apply.
// ---------------------------------------------------------------------------

const SECTION_ID_MAX = 200;
export const MODEL_PROFILE_APPLY_AGENT_LIMIT = 500;

/** Model profile chosen for a sidebar folder ("section"). */
export interface ModelProfileSectionDefault {
  profileId: string;
  /** Assign the profile automatically to agents created in or moved into the folder that have no profile. */
  autoApplyNew: boolean;
  /** The folder default also covers agents in subfolders. Optional on disk; absent means false. */
  includeSubsections?: boolean | undefined;
}

export type ModelProfileSectionDefaults = Record<string, ModelProfileSectionDefault>;

/** On-disk shape of `openbot-model-profiles-v1.json`. `sectionDefaults` is optional so older files still decode. */
export interface ModelProfilesFile {
  version: 1;
  profiles: ModelProfile[];
  sectionDefaults?: ModelProfileSectionDefaults | undefined;
}

export type ApplyModelProfileTarget =
  | { agentIds: string[] }
  | { sectionId: string; includeSubsections?: boolean | undefined }
  | { channelId: string };

export interface ApplyModelProfileInput {
  /** Profile to assign. `null` removes the profile. */
  profileId: string | null;
  target: ApplyModelProfileTarget;
  /** Replace a different profile the agent already has (or remove any profile when `profileId` is null). Default false. */
  overwrite?: boolean | undefined;
  /** Section target only: store or update the folder default's auto-apply flag. */
  autoApplyNew?: boolean | undefined;
  /** Compute the result without changing anything (UI preview). Default false. */
  dryRun?: boolean | undefined;
}

export const APPLY_MODEL_PROFILE_SKIP_REASONS = [
  "already-applied",
  "has-other-profile",
  "no-profile",
  "workflow-builder",
  "not-found",
] as const;
export type ApplyModelProfileSkipReason = (typeof APPLY_MODEL_PROFILE_SKIP_REASONS)[number];

export interface ApplyModelProfileAgentResult {
  agentId: string;
  name?: string | undefined;
  /** Profile the agent had before the call. */
  previousProfileId?: string | null | undefined;
  reason?: ApplyModelProfileSkipReason | undefined;
  /** Error text for failed agents. */
  error?: string | undefined;
}

export interface ApplyModelProfileResult {
  profileId: string | null;
  dryRun: boolean;
  updated: ApplyModelProfileAgentResult[];
  skipped: ApplyModelProfileAgentResult[];
  failed: ApplyModelProfileAgentResult[];
  /** Section target: the stored folder default after the call (`null` = removed). */
  sectionDefault?: (ModelProfileSectionDefault & { sectionId: string }) | null | undefined;
}

export function isModelProfileSectionId(value: unknown): value is string {
  return isString(value) && value.trim().length > 0 && value.length <= SECTION_ID_MAX;
}

export function decodeModelProfileSectionDefault(value: unknown): ModelProfileSectionDefault {
  if (
    !isDynamicRecord(value) ||
    !isModelProfileId(value.profileId) ||
    !isBoolean(value.autoApplyNew) ||
    (value.includeSubsections !== undefined && !isBoolean(value.includeSubsections))
  ) {
    throw new Error("Invalid model profile section default.");
  }
  return {
    profileId: value.profileId,
    autoApplyNew: value.autoApplyNew,
    ...(value.includeSubsections === true ? { includeSubsections: true } : {}),
  };
}

export function decodeModelProfileSectionDefaults(value: unknown): ModelProfileSectionDefaults {
  if (value === undefined || value === null) return {};
  if (!isDynamicRecord(value)) throw new Error("Invalid model profile section defaults.");
  const result: ModelProfileSectionDefaults = {};
  for (const [sectionId, entry] of Object.entries(value)) {
    if (!isModelProfileSectionId(sectionId)) throw new Error("Invalid model profile section id.");
    result[sectionId] = decodeModelProfileSectionDefault(entry);
  }
  return result;
}

/** Decodes the profiles file; accepts files written before `sectionDefaults` existed. Drops defaults for unknown profiles. */
export function decodeModelProfilesFile(value: unknown): ModelProfilesFile {
  if (!isDynamicRecord(value) || value.version !== 1) {
    throw new Error("Invalid model profiles file.");
  }
  const profiles = decodeModelProfiles(value.profiles);
  const known = new Set(profiles.map((profile) => profile.id));
  const sectionDefaults = Object.fromEntries(
    Object.entries(decodeModelProfileSectionDefaults(value.sectionDefaults)).filter(([, entry]) =>
      known.has(entry.profileId),
    ),
  );
  return { version: 1, profiles, sectionDefaults };
}

function parseAgentIdList(value: unknown): string[] {
  if (!Array.isArray(value) || value.length === 0 || value.length > MODEL_PROFILE_APPLY_AGENT_LIMIT) {
    throw new Error(`agentIds must list 1-${MODEL_PROFILE_APPLY_AGENT_LIMIT} agent ids.`);
  }
  const ids: string[] = [];
  for (const id of value) {
    if (!isIdentifier(id)) throw new Error("Invalid agent id.");
    if (!ids.includes(id)) ids.push(id);
  }
  return ids;
}

function optionalFlag(value: unknown, name: string): boolean | undefined {
  if (value === undefined) return undefined;
  if (!isBoolean(value)) throw new Error(`Invalid ${name} flag.`);
  return value;
}

/** Validates the `model-profiles:apply` payload. Exactly one of agentIds, sectionId or channelId must be given. */
export function parseApplyModelProfileInput(value: unknown): ApplyModelProfileInput {
  if (!isDynamicRecord(value)) throw new Error("Invalid model profile apply payload.");
  if (value.profileId !== null && !isModelProfileId(value.profileId)) {
    throw new Error("Invalid model profile id (use null to remove).");
  }
  const target = value.target;
  if (!isDynamicRecord(target)) throw new Error("Missing model profile apply target.");
  const kinds = (["agentIds", "sectionId", "channelId"] as const).filter((key) => target[key] !== undefined);
  if (kinds.length !== 1) throw new Error("Target needs exactly one of agentIds, sectionId or channelId.");
  let parsedTarget: ApplyModelProfileTarget;
  if (kinds[0] === "agentIds") {
    parsedTarget = { agentIds: parseAgentIdList(target.agentIds) };
  } else if (kinds[0] === "sectionId") {
    if (!isModelProfileSectionId(target.sectionId)) throw new Error("Invalid section id.");
    const includeSubsections = optionalFlag(target.includeSubsections, "includeSubsections");
    parsedTarget = {
      sectionId: target.sectionId,
      ...(includeSubsections !== undefined ? { includeSubsections } : {}),
    };
  } else {
    if (!isIdentifier(target.channelId)) throw new Error("Invalid channel id.");
    parsedTarget = { channelId: target.channelId };
  }
  const overwrite = optionalFlag(value.overwrite, "overwrite");
  const autoApplyNew = optionalFlag(value.autoApplyNew, "autoApplyNew");
  const dryRun = optionalFlag(value.dryRun, "dryRun");
  if (autoApplyNew !== undefined && !("sectionId" in parsedTarget)) {
    throw new Error("autoApplyNew only applies to a section target.");
  }
  return {
    profileId: value.profileId,
    target: parsedTarget,
    ...(overwrite !== undefined ? { overwrite } : {}),
    ...(autoApplyNew !== undefined ? { autoApplyNew } : {}),
    ...(dryRun !== undefined ? { dryRun } : {}),
  };
}

function decodeApplyAgentResult(value: unknown): ApplyModelProfileAgentResult {
  if (
    !isDynamicRecord(value) ||
    !isIdentifier(value.agentId) ||
    (value.name !== undefined && !isString(value.name)) ||
    (value.previousProfileId !== undefined &&
      value.previousProfileId !== null &&
      !isModelProfileId(value.previousProfileId)) ||
    (value.reason !== undefined && !isOneOf(APPLY_MODEL_PROFILE_SKIP_REASONS, value.reason)) ||
    (value.error !== undefined && !isString(value.error))
  ) {
    throw new Error("Invalid model profile apply agent result.");
  }
  return {
    agentId: value.agentId,
    ...(value.name !== undefined ? { name: value.name } : {}),
    ...(value.previousProfileId !== undefined ? { previousProfileId: value.previousProfileId } : {}),
    ...(value.reason !== undefined ? { reason: value.reason } : {}),
    ...(value.error !== undefined ? { error: value.error } : {}),
  };
}

export function decodeApplyModelProfileResult(value: unknown): ApplyModelProfileResult {
  if (
    !isDynamicRecord(value) ||
    (value.profileId !== null && !isModelProfileId(value.profileId)) ||
    !isBoolean(value.dryRun) ||
    !Array.isArray(value.updated) ||
    !Array.isArray(value.skipped) ||
    !Array.isArray(value.failed)
  ) {
    throw new Error("Invalid model profile apply result.");
  }
  let sectionDefault: ApplyModelProfileResult["sectionDefault"];
  if (value.sectionDefault === null) sectionDefault = null;
  else if (value.sectionDefault !== undefined) {
    if (!isDynamicRecord(value.sectionDefault) || !isModelProfileSectionId(value.sectionDefault.sectionId)) {
      throw new Error("Invalid model profile apply result.");
    }
    sectionDefault = {
      sectionId: value.sectionDefault.sectionId,
      ...decodeModelProfileSectionDefault(value.sectionDefault),
    };
  }
  return {
    profileId: value.profileId,
    dryRun: value.dryRun,
    updated: value.updated.map(decodeApplyAgentResult),
    skipped: value.skipped.map(decodeApplyAgentResult),
    failed: value.failed.map(decodeApplyAgentResult),
    ...(sectionDefault !== undefined ? { sectionDefault } : {}),
  };
}

/** Where an agent's profile comes from: its own choice or a folder default (`sectionId`). */
export interface AgentModelProfileSource {
  kind: "agent" | "section";
  sectionId?: string | undefined;
}

function optionalStatusPercent(value: unknown): value is number | null | undefined {
  return value === undefined || value === null || (isNumber(value) && Number.isFinite(value));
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
    !optionalStatusPercent(value.primaryRemainingPercent) ||
    !optionalStatusPercent(value.secondaryRemainingPercent) ||
    (value.primaryMinRemainingPercent !== undefined &&
      !isModelProfileMinRemainingPercent(value.primaryMinRemainingPercent)) ||
    (value.secondaryMinRemainingPercent !== undefined &&
      !isModelProfileMinRemainingPercent(value.secondaryMinRemainingPercent)) ||
    (value.limitingWindow !== undefined && !isOneOf(["primary", "secondary"] as const, value.limitingWindow)) ||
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
    ...(value.primaryRemainingPercent !== undefined ? { primaryRemainingPercent: value.primaryRemainingPercent } : {}),
    ...(value.secondaryRemainingPercent !== undefined
      ? { secondaryRemainingPercent: value.secondaryRemainingPercent }
      : {}),
    ...(value.primaryMinRemainingPercent !== undefined
      ? { primaryMinRemainingPercent: value.primaryMinRemainingPercent }
      : {}),
    ...(value.secondaryMinRemainingPercent !== undefined
      ? { secondaryMinRemainingPercent: value.secondaryMinRemainingPercent }
      : {}),
    ...(value.limitingWindow !== undefined ? { limitingWindow: value.limitingWindow } : {}),
    available: value.available,
    reason: value.reason,
    resetsAt: value.resetsAt,
  };
}

export function decodeAgentModelProfileState(value: unknown): AgentModelProfileState | null {
  if (value === null) return null;
  const profileName = isDynamicRecord(value) ? modelProfileName(value.profileName) : null;
  if (
    !isDynamicRecord(value) ||
    !isIdentifier(value.agentId) ||
    !isModelProfileId(value.profileId) ||
    profileName === null ||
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
    profileName,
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
    ...(decodeStateSource(value.source) ?? {}),
  };
}

function decodeStateSource(value: unknown): Pick<AgentModelProfileState, "source"> | null {
  if (value === undefined) return null;
  if (
    !isDynamicRecord(value) ||
    !isOneOf(["agent", "section"] as const, value.kind) ||
    (value.sectionId !== undefined && !isModelProfileSectionId(value.sectionId))
  ) {
    throw new Error("Invalid agent model profile source.");
  }
  return {
    source: { kind: value.kind, ...(value.sectionId !== undefined ? { sectionId: value.sectionId } : {}) },
  };
}
