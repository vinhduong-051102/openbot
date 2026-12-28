import { createHash } from "node:crypto";
import { GOOGLE_APPS_DEFAULT_LIMIT } from "@openbot/contracts/google-apps-usage";
import {
  DEFAULT_AGENT_DEFAULTS,
  DEFAULT_AGENT_MEMORY_LIMIT,
  DEFAULT_AGENT_SKILL_LIMIT,
  DEFAULT_APP_STUDIO,
  DEFAULT_BACKGROUND_COMPACTION,
  DEFAULT_BROWSING_MEMORY_PREFERENCE,
  DEFAULT_BUSY_MESSAGE_MODE,
  DEFAULT_CACHE_EXPIRY_COMPACTION,
  DEFAULT_CLAUDE_COMPACT_WINDOW,
  DEFAULT_CLAUDE_USER_SETUP,
  DEFAULT_MACHINE_ALERT_SETTINGS,
  DEFAULT_MEDIA_APPROVAL_CREDITS_SETTING,
  DEFAULT_MEMORY_REVIEW_INTERVAL,
  DEFAULT_PROMPT_CACHE_TTL,
  DEFAULT_PROMPT_SUGGESTIONS,
  DEFAULT_RESPONSE_STYLE,
  DEFAULT_SKILL_LEARNING_MODE,
  EMPTY_HOST_SHARED_INSTRUCTIONS,
} from "@openbot/contracts/ipc";
import { isDynamicRecord } from "@openbot/contracts/runtime-values";
import { sourceText } from "@openbot/i18n/source";
import { redactSecretBlocks } from "@openbot/logging";
import { SERVER_PREFERENCE_KEYS, type TransferServerPreferencePort } from "./instance-transfer-server-preferences";

type PreferenceKey = keyof TransferServerPreferencePort;

/** Setting key to the digest of the value that this computer and the backup last had in common. */
export type SessionSettingsBase = Readonly<Record<string, string>>;
export type SessionSettingValues = ReadonlyMap<string, unknown>;

const MEMBER = "member:";
const SETTING_KEY = /^(?:member:[a-f0-9]{64}|[a-zA-Z]{1,40})$/;
const DIGEST = /^[a-f0-9]{64}$/;

const DEFAULTS = {
  timezone: null,
  personality: { responseStyle: DEFAULT_RESPONSE_STYLE },
  sharedInstructions: EMPTY_HOST_SHARED_INSTRUCTIONS,
  busyMessageMode: { mode: DEFAULT_BUSY_MESSAGE_MODE },
  agentDefaults: DEFAULT_AGENT_DEFAULTS,
  memoryLimit: { limit: DEFAULT_AGENT_MEMORY_LIMIT },
  skillLimit: { limit: DEFAULT_AGENT_SKILL_LIMIT },
  memoryReview: { interval: DEFAULT_MEMORY_REVIEW_INTERVAL },
  skillLearning: { mode: DEFAULT_SKILL_LEARNING_MODE },
  promptCacheTtl: DEFAULT_PROMPT_CACHE_TTL.ttl,
  ownerNotificationLevel: null,
  browsingMemory: DEFAULT_BROWSING_MEMORY_PREFERENCE,
  claudeUserSetup: DEFAULT_CLAUDE_USER_SETUP.enabled,
  cacheExpiryCompaction: DEFAULT_CACHE_EXPIRY_COMPACTION.enabled,
  backgroundCompaction: DEFAULT_BACKGROUND_COMPACTION.enabled,
  appStudio: DEFAULT_APP_STUDIO.enabled,
  promptSuggestions: DEFAULT_PROMPT_SUGGESTIONS.enabled,
  mediaApprovalCredits: DEFAULT_MEDIA_APPROVAL_CREDITS_SETTING,
  claudeCompactWindow: DEFAULT_CLAUDE_COMPACT_WINDOW.tokens,
  contextCompactionSizes: [],
  machineAlerts: { ...DEFAULT_MACHINE_ALERT_SETTINGS, responsibleMemberId: null },
  modelVisibility: [],
  turnLimits: { turnLimit: null, agentTaskLimit: null },
  googleAppsUsage: { limitCredits: GOOGLE_APPS_DEFAULT_LIMIT },
} satisfies { [Key in PreferenceKey]: unknown };

const LABELS = {
  timezone: "error.import.sessionSetting.timezone",
  personality: "error.import.sessionSetting.personality",
  sharedInstructions: "error.import.sessionSetting.sharedInstructions",
  busyMessageMode: "error.import.sessionSetting.busyMessageMode",
  agentDefaults: "error.import.sessionSetting.agentDefaults",
  memoryLimit: "error.import.sessionSetting.memoryLimit",
  skillLimit: "error.import.sessionSetting.skillLimit",
  memoryReview: "error.import.sessionSetting.memoryReview",
  skillLearning: "error.import.sessionSetting.skillLearning",
  promptCacheTtl: "error.import.sessionSetting.promptCacheTtl",
  ownerNotificationLevel: "error.import.sessionSetting.ownerNotificationLevel",
  browsingMemory: "error.import.sessionSetting.browsingMemory",
  claudeUserSetup: "error.import.sessionSetting.claudeUserSetup",
  cacheExpiryCompaction: "error.import.sessionSetting.cacheExpiryCompaction",
  backgroundCompaction: "error.import.sessionSetting.backgroundCompaction",
  appStudio: "error.import.sessionSetting.appStudio",
  promptSuggestions: "error.import.sessionSetting.promptSuggestions",
  mediaApprovalCredits: "error.import.sessionSetting.mediaApprovalCredits",
  claudeCompactWindow: "error.import.sessionSetting.claudeCompactWindow",
  contextCompactionSizes: "error.import.sessionSetting.contextCompactionSizes",
  machineAlerts: "error.import.sessionSetting.machineAlerts",
  modelVisibility: "error.import.sessionSetting.modelVisibility",
  turnLimits: "error.import.sessionSetting.turnLimits",
  googleAppsUsage: "error.import.sessionSetting.googleAppsUsage",
} as const satisfies { [Key in PreferenceKey]: string };

const MASK = "[redacted]";
const FILE_EXTENSION = /\.[a-z][a-z0-9]{0,4}$/iu;

// A server that saves the file writes the brackets of the mask as "-". Both spellings must give the
// same name, or the comparison after an import sees another file.
function maskedSpelling(name: string) {
  return name.replaceAll("-redacted-", MASK);
}

function maskFileName(name: string) {
  const masked = maskedSpelling(redactSecretBlocks(name));
  const extension = masked.includes(MASK) ? (FILE_EXTENSION.exec(name)?.[0] ?? "") : "";
  return masked.endsWith(extension) ? masked : masked + extension;
}

/** Hides text that looks like a secret, and counts the texts that this changed. */
export function maskSessionText(raw: string): { text: string; masked: number } {
  let masked = 0;
  const mask = function (this: unknown, name: string, item: unknown) {
    if (typeof item !== "string") return item;
    const holder = isDynamicRecord(this) ? this : {};
    const isFile = name === "name" && typeof holder.mimeType === "string";
    const text = /^(?:password|secret|token|apiKey|authorization)$/iu.test(name)
      ? MASK
      : isFile
        ? maskFileName(item)
        : redactSecretBlocks(item);
    // A file list repeats the name from the message, and a chat preview repeats its text.
    const repeated = (isFile && typeof holder.path === "string") || (name === "preview" && Array.isArray(holder.parts));
    if (!repeated && text !== (isFile ? maskedSpelling(item) : item)) masked++;
    return text;
  };
  const text = JSON.stringify(JSON.parse(raw, mask));
  return { text, masked };
}

const [MASK_NOTICE = ""] = sourceText("error.import.sessionMasked", { count: 0 }).split("0");

/** Tells whether this backup, or one that it continues, had text that OpenBot hid. */
export function hasMaskedText(warnings: readonly string[]): boolean {
  const earlier = sourceText("error.import.sessionMaskedBefore");
  return warnings.some((warning) => warning === earlier || warning.startsWith(MASK_NOTICE));
}

export function maskSessionJson(raw: string): string {
  return maskSessionText(raw).text;
}

// Lists in these settings are sets, so neither their order nor the order of object keys is a change.
export function canonicalJson(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).sort().join()}]`;
  if (isDynamicRecord(value))
    return `{${Object.keys(value)
      .filter((key) => value[key] !== undefined)
      .sort()
      .map((key) => `${JSON.stringify(key)}:${canonicalJson(value[key])}`)
      .join()}}`;
  return JSON.stringify(value) ?? "null";
}

function sha256(text: string) {
  return createHash("sha256").update(text).digest("hex");
}

function digest(value: unknown) {
  return sha256(canonicalJson(JSON.parse(maskSessionJson(JSON.stringify(value ?? null)))));
}

export function sessionMemberKey(accountId: string) {
  return `${MEMBER}${sha256(accountId)}`;
}

export function sessionSettingValues(preferences: object | null, members: readonly unknown[]): SessionSettingValues {
  const values = new Map<string, unknown>();
  const saved = new Map<string, unknown>(Object.entries(preferences ?? {}));
  for (const key of SERVER_PREFERENCE_KEYS) {
    const value = saved.get(key);
    if (value === undefined) continue;
    // Calls are a monthly counter that the importer merges. Only the limit is a choice of the owner.
    values.set(
      key,
      key === "googleAppsUsage" && isDynamicRecord(value) ? { limitCredits: value.limitCredits ?? null } : value,
    );
  }
  for (const member of members)
    if (isDynamicRecord(member) && typeof member.accountId === "string")
      values.set(sessionMemberKey(member.accountId), member.server ?? null);
  return values;
}

export function mergeSessionSettings(
  local: SessionSettingValues,
  remote: SessionSettingValues,
  base: SessionSettingsBase,
) {
  const apply = new Set<string>();
  const kept: string[] = [];
  for (const [key, value] of remote) {
    if (!local.has(key)) continue;
    // The importer has no way to clear these two, so an empty value changes nothing.
    if (value === null && (key.startsWith(MEMBER) || key === "claudeCompactWindow")) continue;
    const current = local.get(key);
    const mine = digest(current);
    if (mine === digest(value)) continue;
    const known = base[key] ?? digest(isPreferenceKey(key) ? DEFAULTS[key] : null);
    // A masked secret never left this computer, so the backup cannot stand in for it.
    const unsendable = sha256(canonicalJson(current ?? null)) !== mine;
    if (mine === known && !unsendable) apply.add(key);
    else kept.push(key);
  }
  return { apply, kept };
}

/** Settings that the import had to replace here but that do not hold the value from the backup afterwards. */
export function unappliedSessionSettings(
  expected: ReadonlySet<string>,
  local: SessionSettingValues,
  remote: SessionSettingValues,
): string[] {
  return [...expected].filter((key) => {
    const [mine, theirs] = [local.get(key), remote.get(key)];
    // The importer adds sizes per provider and leaves a provider that the backup does not name.
    if (key === "contextCompactionSizes" && Array.isArray(mine) && Array.isArray(theirs)) {
      const saved = new Set(mine.map(digest));
      return !theirs.every((size) => saved.has(digest(size)));
    }
    return digest(mine) !== digest(theirs);
  });
}

export function sentSessionSettings(base: SessionSettingsBase, sent: SessionSettingValues): SessionSettingsBase {
  return { ...base, ...Object.fromEntries([...sent].map(([key, value]) => [key, digest(value)])) };
}

export function receivedSessionSettings(
  base: SessionSettingsBase,
  local: SessionSettingValues,
  remote: SessionSettingValues,
): SessionSettingsBase {
  return sentSessionSettings(
    base,
    new Map([...remote].filter(([key, value]) => local.has(key) && digest(local.get(key)) === digest(value))),
  );
}

export function isSessionSettingsBase(value: unknown): value is SessionSettingsBase {
  return (
    isDynamicRecord(value) &&
    Object.entries(value).every(
      ([key, saved]) => SETTING_KEY.test(key) && typeof saved === "string" && DIGEST.test(saved),
    )
  );
}

export function sessionSettingWarnings(
  local: SessionSettingValues,
  remote: SessionSettingValues,
  base: SessionSettingsBase,
  ownIdentity: boolean,
): string[] {
  const { kept } = mergeSessionSettings(local, remote, base);
  const warnings = kept.map((key) => {
    const [mine, theirs] = [local.get(key), remote.get(key)];
    if (key === "timezone" && typeof mine === "string" && typeof theirs === "string")
      return sourceText("error.import.sessionTimezoneKept", { local: mine, remote: theirs });
    return sourceText("error.import.sessionSettingKept", {
      detail: settingLabel(key),
    });
  });
  if (ownIdentity) warnings.push(sourceText("error.import.sessionIdentityKept"));
  return [...new Set(warnings)];
}

export function unappliedSettingWarnings(keys: readonly string[]): string[] {
  return [
    ...new Set(keys.map((key) => sourceText("error.import.sessionSettingNotApplied", { detail: settingLabel(key) }))),
  ];
}

function settingLabel(key: string) {
  return sourceText(isPreferenceKey(key) ? LABELS[key] : "error.import.sessionSetting.memberNotifications");
}

export function sessionPreferencePort(
  port: TransferServerPreferencePort,
  kept: readonly string[],
): TransferServerPreferencePort {
  return {
    ...port,
    // The backup never names the responsible member, so keep the one chosen here.
    machineAlerts: {
      get: port.machineAlerts.get,
      set: (settings) =>
        port.machineAlerts.set({ ...settings, responsibleMemberId: port.machineAlerts.get().responsibleMemberId }),
    },
    googleAppsUsage: {
      get: port.googleAppsUsage.get,
      set: (state) =>
        port.googleAppsUsage.set(
          kept.includes("googleAppsUsage")
            ? { ...state, limitCredits: port.googleAppsUsage.get().limitCredits }
            : state,
        ),
    },
  };
}

function isPreferenceKey(key: string): key is PreferenceKey {
  return Object.hasOwn(DEFAULTS, key);
}
