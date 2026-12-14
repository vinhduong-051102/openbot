import {
  type CreateModelProfileInput,
  type DeleteModelProfileInput,
  isModelProfileId,
  modelProfileDescription,
  modelProfileName,
  normalizeModelProfileEntries,
  type UpdateModelProfileInput,
} from "@openbot/contracts/ipc";
import { isBoolean } from "@openbot/contracts/runtime-values";
import { isObject, requireString } from "./validation";

export function parseCreateModelProfileInput(value: unknown): CreateModelProfileInput {
  if (!isObject(value)) throw new Error("Invalid model profile payload.");
  const name = modelProfileName(value.name);
  if (name === null) throw new Error("Invalid model profile name.");
  const description = modelProfileDescription(value.description);
  if (description === null) throw new Error("Invalid model profile description.");
  if (value.autoReturn !== undefined && !isBoolean(value.autoReturn)) {
    throw new Error("Invalid model profile autoReturn flag.");
  }
  const entries = normalizeModelProfileEntries(value.entries);
  return {
    name,
    ...(description !== undefined ? { description } : {}),
    ...(value.autoReturn !== undefined ? { autoReturn: value.autoReturn } : {}),
    entries,
  };
}

export function parseUpdateModelProfileInput(value: unknown): UpdateModelProfileInput {
  if (!isObject(value)) throw new Error("Invalid model profile update payload.");
  if (!isModelProfileId(value.id)) throw new Error("Invalid model profile id.");
  const result: UpdateModelProfileInput = { id: value.id };
  if (value.name !== undefined) {
    const name = modelProfileName(value.name);
    if (name === null) throw new Error("Invalid model profile name.");
    result.name = name;
  }
  if (value.description !== undefined) {
    if (value.description === null) {
      result.description = null;
    } else {
      const description = modelProfileDescription(value.description);
      if (description === null) throw new Error("Invalid model profile description.");
      result.description = description === undefined ? null : description;
    }
  }
  if (value.autoReturn !== undefined) {
    if (!isBoolean(value.autoReturn)) throw new Error("Invalid model profile autoReturn flag.");
    result.autoReturn = value.autoReturn;
  }
  if (value.entries !== undefined) {
    result.entries = normalizeModelProfileEntries(value.entries);
  }
  return result;
}

export function parseDeleteModelProfileInput(value: unknown): DeleteModelProfileInput {
  if (!isObject(value) || !isModelProfileId(value.id)) {
    throw new Error("Invalid model profile id.");
  }
  return { id: value.id };
}

export function parseModelProfileAgentId(value: unknown): string {
  return requireString(value, "agentId");
}
