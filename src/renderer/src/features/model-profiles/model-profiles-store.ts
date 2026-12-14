import type {
  AgentModelProfileState,
  CreateModelProfileInput,
  ModelProfile,
  OpenBotDesktopApi,
  UpdateModelProfileInput,
} from "@openbot/contracts/ipc";
import { createSignal } from "solid-js";

export type ModelProfilesApi = OpenBotDesktopApi["modelProfiles"];

export function desktopModelProfilesApi(): ModelProfilesApi | undefined {
  return window.openbot?.modelProfiles;
}

const [profilesSignal, setProfilesSignal] = createSignal<ModelProfile[]>([]);
const [loadingSignal, setLoadingSignal] = createSignal(false);
const [loadedSignal, setLoadedSignal] = createSignal(false);

let refreshInFlight: Promise<ModelProfile[]> | null = null;

export async function refreshModelProfiles(): Promise<ModelProfile[]> {
  const api = desktopModelProfilesApi();
  if (!api) return [];
  if (refreshInFlight) return refreshInFlight;
  setLoadingSignal(true);
  refreshInFlight = api
    .list()
    .then((list) => {
      setProfilesSignal(list);
      setLoadedSignal(true);
      return list;
    })
    .finally(() => {
      setLoadingSignal(false);
      refreshInFlight = null;
    });
  return refreshInFlight;
}

export async function createModelProfile(input: CreateModelProfileInput): Promise<ModelProfile> {
  const api = desktopModelProfilesApi();
  if (!api) throw new Error("Model profiles API is unavailable.");
  const created = await api.create(input);
  setProfilesSignal((current) => [...current, created]);
  setLoadedSignal(true);
  return created;
}

export async function updateModelProfile(input: UpdateModelProfileInput): Promise<ModelProfile> {
  const api = desktopModelProfilesApi();
  if (!api) throw new Error("Model profiles API is unavailable.");
  const updated = await api.update(input);
  setProfilesSignal((current) => current.map((item) => (item.id === updated.id ? updated : item)));
  return updated;
}

export async function deleteModelProfile(id: string): Promise<void> {
  const api = desktopModelProfilesApi();
  if (!api) throw new Error("Model profiles API is unavailable.");
  await api.delete({ id });
  setProfilesSignal((current) => current.filter((item) => item.id !== id));
}

export async function getAgentModelProfileState(agentId: string): Promise<AgentModelProfileState | null> {
  const api = desktopModelProfilesApi();
  if (!api) return null;
  try {
    return await api.getAgentState(agentId);
  } catch {
    return null;
  }
}

export function useModelProfilesState() {
  return {
    profiles: profilesSignal,
    loading: loadingSignal,
    loaded: loadedSignal,
    refresh: refreshModelProfiles,
    create: createModelProfile,
    update: updateModelProfile,
    remove: deleteModelProfile,
    getAgentState: getAgentModelProfileState,
  };
}
