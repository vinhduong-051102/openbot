import {
  type AgentModelProfileState,
  type ApplyModelProfileResult,
  decodeAgentModelProfileState,
  decodeApplyModelProfileResult,
  decodeModelProfile,
  decodeModelProfileSectionDefaults,
  decodeModelProfiles,
  type ModelProfile,
  type ModelProfileSectionDefaults,
} from "@openbot/contracts/ipc";

export function decodeModelProfilePayload(value: unknown): ModelProfile {
  return decodeModelProfile(value);
}

export function decodeModelProfileList(value: unknown): ModelProfile[] {
  return decodeModelProfiles(value);
}

export function decodeAgentModelProfileStatePayload(value: unknown): AgentModelProfileState | null {
  return decodeAgentModelProfileState(value);
}

export function decodeApplyModelProfileResultPayload(value: unknown): ApplyModelProfileResult {
  return decodeApplyModelProfileResult(value);
}

export function decodeModelProfileSectionDefaultsPayload(value: unknown): ModelProfileSectionDefaults {
  return decodeModelProfileSectionDefaults(value);
}
