import {
  type AgentModelProfileState,
  decodeAgentModelProfileState,
  decodeModelProfile,
  decodeModelProfiles,
  type ModelProfile,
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
