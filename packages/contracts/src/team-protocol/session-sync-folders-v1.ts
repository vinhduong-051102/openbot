import { isDynamicRecord } from "../runtime-values";
import { adminRoute } from "./admin-wire";

export const SESSION_FOLDERS_CAPABILITY = "session-sync-folders-v1";
export const SESSION_FOLDERS_ROUTE = "/v1/instance-transfer/session-sync-folders";
export const SESSION_FOLDERS_LIMIT = 500;

export type SessionFoldersRequest = { action: "list" } | { action: "set"; id: string; excluded: boolean };
export type SessionFolder = {
  id: string;
  owner: string;
  name: string;
  bytes: number;
  files: number;
  excluded: boolean;
};
export type SessionFoldersResult = {
  folders: SessionFolder[];
  moreFolders: number;
  bytes: number;
  limit: number;
  error: string | null;
};

const MAX_ID = 1024;
const MAX_TEXT = 1024;

function count(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}
function text(value: unknown, limit: number): value is string {
  return typeof value === "string" && value.length <= limit;
}
export function isSessionFolderId(value: unknown): value is string {
  return (
    text(value, MAX_ID) &&
    /^(?:shared|agents\/[^/\\]+)\/[^/\\]+$/u.test(value) &&
    !value.split("/").some((part) => part === "." || part === "..")
  );
}

export function parseSessionFoldersRequest(value: unknown): SessionFoldersRequest {
  if (isDynamicRecord(value)) {
    if (value.action === "list") return { action: "list" };
    if (value.action === "set" && isSessionFolderId(value.id) && typeof value.excluded === "boolean")
      return { action: "set", id: value.id, excluded: value.excluded };
  }
  throw new Error("Invalid sync folders request.");
}

function decodeFolder(value: unknown): SessionFolder {
  if (
    isDynamicRecord(value) &&
    isSessionFolderId(value.id) &&
    text(value.owner, MAX_TEXT) &&
    text(value.name, MAX_TEXT) &&
    count(value.bytes) &&
    count(value.files) &&
    typeof value.excluded === "boolean"
  )
    return {
      id: value.id,
      owner: value.owner,
      name: value.name,
      bytes: value.bytes,
      files: value.files,
      excluded: value.excluded,
    };
  throw new Error("Invalid sync folder.");
}
export function decodeSessionFoldersResult(value: unknown): SessionFoldersResult {
  if (
    isDynamicRecord(value) &&
    Array.isArray(value.folders) &&
    value.folders.length <= SESSION_FOLDERS_LIMIT &&
    count(value.moreFolders) &&
    count(value.bytes) &&
    count(value.limit) &&
    (value.error === null || text(value.error, MAX_TEXT))
  )
    return {
      folders: value.folders.map(decodeFolder),
      moreFolders: value.moreFolders,
      bytes: value.bytes,
      limit: value.limit,
      error: value.error,
    };
  throw new Error("Invalid sync folders response.");
}
export const SESSION_FOLDERS_CODEC = adminRoute(parseSessionFoldersRequest, decodeSessionFoldersResult);
