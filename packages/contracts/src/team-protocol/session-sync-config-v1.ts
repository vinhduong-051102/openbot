import { isDynamicRecord, isOneOf } from "../runtime-values";
import { adminRoute } from "./admin-wire";
import { isSessionRepository } from "./session-sync-v1";

export const SESSION_CONFIG_CAPABILITY = "session-sync-config-v1";
export const SESSION_CONFIG_ROUTE = "/v1/instance-transfer/session-sync-config";
export const SESSION_CONFIG_ERRORS = [
  "missing",
  "repository",
  "public",
  "empty",
  "signIn",
  "write",
  "key",
  "backup",
  "network",
  "keyRequired",
  "keyNotSaved",
  "tokenRequired",
  "locked",
  "storage",
] as const;
export type SessionConfigError = (typeof SESSION_CONFIG_ERRORS)[number];
export type SessionLink = { mode: "github"; userId: number } | { mode: "token"; token?: string };
export type SessionConfigTarget = { link: SessionLink; repository: string; recoveryKey?: string };
export type SessionConfigRequest =
  | { action: "status" | "repositories" | "removeFile" }
  | { action: "reconnect"; link?: SessionLink }
  | ({ action: "test" } & SessionConfigTarget)
  | ({ action: "save"; keySaved: boolean } & SessionConfigTarget);

export type SessionAccountState = "connected" | "expired" | "removed";
export type SessionAccount = { userId: number; login: string; state: SessionAccountState };
export type SessionRepositoryChoice = { fullName: string; userId: number; login: string };
export type SessionConfigStatus = {
  source: "none" | "screen" | "file";
  mode: "github" | "token" | null;
  repository: string;
  account: SessionAccount | null;
  accounts: SessionAccount[];
  hasToken: boolean;
  hasKey: boolean;
  locked: boolean;
  oldFile: boolean;
  needsReconnect: boolean;
  agentAccess: boolean;
  canStore: boolean;
};
export type SessionConfigResult = {
  status: SessionConfigStatus;
  error: SessionConfigError | null;
  hasBackup: boolean | null;
  repositories: SessionRepositoryChoice[] | null;
  moreRepositories: boolean;
};

const MAX_ACCOUNTS = 100;
const MAX_REPOSITORIES = 5000;
const ACCOUNT_STATES = ["connected", "expired", "removed"] as const;

function userId(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}
function login(value: unknown): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= 100;
}
export function isSessionToken(value: unknown): value is string {
  return typeof value === "string" && /^[\x21-\x7e]{20,2048}$/.test(value);
}
export function isSessionRecoveryKey(value: unknown): value is string {
  return typeof value === "string" && /^[a-zA-Z0-9+/]{43}=$/.test(value);
}
export function createSessionRecoveryKey(): string {
  return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))));
}

function parseLink(value: unknown): SessionLink {
  if (isDynamicRecord(value)) {
    if (value.mode === "github" && userId(value.userId)) return { mode: "github", userId: value.userId };
    if (value.mode === "token") {
      if (value.token === undefined) return { mode: "token" };
      if (isSessionToken(value.token)) return { mode: "token", token: value.token };
    }
  }
  throw new Error("Invalid sync connection.");
}
function parseTarget(value: unknown): SessionConfigTarget {
  if (!isDynamicRecord(value)) throw new Error("Invalid sync target.");
  const { repository, recoveryKey } = value;
  if (!isSessionRepository(repository)) throw new Error("Invalid sync repository.");
  const link = parseLink(value.link);
  if (recoveryKey === undefined) return { link, repository };
  if (!isSessionRecoveryKey(recoveryKey)) throw new Error("Invalid sync recovery key.");
  return { link, repository, recoveryKey };
}
export function parseSessionConfigRequest(value: unknown): SessionConfigRequest {
  if (isDynamicRecord(value)) {
    const action = value.action;
    if (isOneOf(["status", "repositories", "removeFile"] as const, action)) return { action };
    if (action === "reconnect") return value.link === undefined ? { action } : { action, link: parseLink(value.link) };
    if (action === "test") return { action, ...parseTarget(value) };
    if (action === "save" && typeof value.keySaved === "boolean")
      return { action, keySaved: value.keySaved, ...parseTarget(value) };
  }
  throw new Error("Invalid sync settings request.");
}

function decodeAccount(value: unknown): SessionAccount {
  if (isDynamicRecord(value) && userId(value.userId) && login(value.login) && isOneOf(ACCOUNT_STATES, value.state))
    return { userId: value.userId, login: value.login, state: value.state };
  throw new Error("Invalid sync account.");
}
function decodeRepository(value: unknown): SessionRepositoryChoice {
  if (isDynamicRecord(value) && isSessionRepository(value.fullName) && userId(value.userId) && login(value.login))
    return { fullName: value.fullName, userId: value.userId, login: value.login };
  throw new Error("Invalid sync repository.");
}
function decodeConfigStatus(value: unknown): SessionConfigStatus {
  if (
    isDynamicRecord(value) &&
    isOneOf(["none", "screen", "file"] as const, value.source) &&
    (value.mode === null || isOneOf(["github", "token"] as const, value.mode)) &&
    (value.repository === "" || isSessionRepository(value.repository)) &&
    Array.isArray(value.accounts) &&
    value.accounts.length <= MAX_ACCOUNTS &&
    typeof value.hasToken === "boolean" &&
    typeof value.hasKey === "boolean" &&
    typeof value.locked === "boolean" &&
    typeof value.oldFile === "boolean" &&
    typeof value.needsReconnect === "boolean" &&
    typeof value.agentAccess === "boolean" &&
    typeof value.canStore === "boolean"
  )
    return {
      source: value.source,
      mode: value.mode,
      repository: value.repository,
      account: value.account === null ? null : decodeAccount(value.account),
      accounts: value.accounts.map(decodeAccount),
      hasToken: value.hasToken,
      hasKey: value.hasKey,
      locked: value.locked,
      oldFile: value.oldFile,
      needsReconnect: value.needsReconnect,
      agentAccess: value.agentAccess,
      canStore: value.canStore,
    };
  throw new Error("Invalid sync settings.");
}
export function decodeSessionConfigResult(value: unknown): SessionConfigResult {
  if (
    isDynamicRecord(value) &&
    (value.error === null || isOneOf(SESSION_CONFIG_ERRORS, value.error)) &&
    (value.hasBackup === null || typeof value.hasBackup === "boolean") &&
    (value.repositories === null ||
      (Array.isArray(value.repositories) && value.repositories.length <= MAX_REPOSITORIES)) &&
    typeof value.moreRepositories === "boolean"
  )
    return {
      status: decodeConfigStatus(value.status),
      error: value.error,
      hasBackup: value.hasBackup,
      repositories: value.repositories === null ? null : value.repositories.map(decodeRepository),
      moreRepositories: value.moreRepositories,
    };
  throw new Error("Invalid sync settings response.");
}
export const SESSION_CONFIG_CODEC = adminRoute(parseSessionConfigRequest, decodeSessionConfigResult);
