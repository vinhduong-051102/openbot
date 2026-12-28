import { isDynamicRecord, isOneOf } from "../runtime-values";
import { adminRoute } from "./admin-wire";

export const SESSION_SYNC_CAPABILITY = "session-sync-v1";
export const SESSION_SYNC_ROUTE = "/v1/instance-transfer/session-sync";
export const SESSION_PHASES = [
  "off",
  "active",
  "standby",
  "sending",
  "receiving",
  "review",
  "restart",
  "failed",
] as const;
export const SESSION_ERRORS = [
  "config",
  "private",
  "network",
  "conflict",
  "integrity",
  "busy",
  "limit",
  "incomplete",
  "changed",
  "local",
] as const;
export type SessionPhase = (typeof SESSION_PHASES)[number];
export type SessionError = (typeof SESSION_ERRORS)[number];
export type SessionRequest =
  | { action: "status" | "list" | "start" | "save" | "handoff" | "resume" | "accept" | "pauseAuto" | "auto" | "fresh" }
  | { action: "preview" | "restore"; id: string };

export type SessionVersion = {
  id: string;
  date: string;
  bytes: number;
  agents: number;
  channels: number;
  profiles: number;
  warnings: string[];
};
export type SessionStatus = {
  phase: SessionPhase;
  repository: string;
  automatic: boolean;
  lastSaved: string | null;
  error: SessionError | null;
  versions: SessionVersion[];
  preview: string | null;
  warnings: string[];
  occupied: boolean;
  locked: boolean;
};

function id(value: unknown): value is string {
  return typeof value === "string" && /^[a-f0-9-]{36}$/.test(value);
}
function date(value: unknown): value is string {
  return typeof value === "string" && value.length === 24 && Number.isFinite(Date.parse(value));
}
function warnings(value: unknown): value is string[] {
  return Array.isArray(value) && value.length <= 100 && value.every((v) => typeof v === "string" && v.length <= 512);
}
export function isSessionRepository(value: unknown): value is string {
  return typeof value === "string" && /^[a-z\d][a-z\d-]{0,38}\/[a-z\d_-][a-z\d_.-]{0,99}$/i.test(value);
}
export function parseSessionRequest(value: unknown): SessionRequest {
  if (isDynamicRecord(value)) {
    const action = value.action;
    if (
      isOneOf(
        ["status", "list", "start", "save", "handoff", "resume", "accept", "pauseAuto", "auto", "fresh"] as const,
        action,
      )
    )
      return { action };
    if ((action === "preview" || action === "restore") && id(value.id)) return { action, id: value.id };
  }
  throw new Error("Invalid sync request.");
}
export function isSessionVersion(value: unknown): value is SessionVersion {
  return (
    isDynamicRecord(value) &&
    id(value.id) &&
    date(value.date) &&
    warnings(value.warnings) &&
    [value.bytes, value.agents, value.channels, value.profiles].every(
      (n) => typeof n === "number" && Number.isSafeInteger(n) && n >= 0,
    )
  );
}
export function decodeSessionStatus(value: unknown): SessionStatus {
  if (
    isDynamicRecord(value) &&
    isOneOf(SESSION_PHASES, value.phase) &&
    (value.repository === "" || isSessionRepository(value.repository)) &&
    typeof value.automatic === "boolean" &&
    typeof value.occupied === "boolean" &&
    typeof value.locked === "boolean" &&
    (value.lastSaved === null || date(value.lastSaved)) &&
    (value.error === null || isOneOf(SESSION_ERRORS, value.error)) &&
    Array.isArray(value.versions) &&
    value.versions.length <= 1 &&
    value.versions.every(isSessionVersion) &&
    (value.preview === null || id(value.preview)) &&
    warnings(value.warnings)
  ) {
    return {
      phase: value.phase,
      repository: value.repository,
      automatic: value.automatic,
      lastSaved: value.lastSaved,
      error: value.error,
      versions: value.versions.map(({ id, date, bytes, agents, channels, profiles, warnings }) => ({
        id,
        date,
        bytes,
        agents,
        channels,
        profiles,
        warnings,
      })),
      preview: value.preview,
      warnings: value.warnings,
      occupied: value.occupied,
      locked: value.locked,
    };
  }
  throw new Error("Invalid sync response.");
}
export const SESSION_SYNC_CODEC = adminRoute(parseSessionRequest, decodeSessionStatus);
