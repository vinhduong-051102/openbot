import type {
  AgentModelProfileState,
  ApplyModelProfileInput,
  ApplyModelProfileResult,
  CreateModelProfileInput,
  ModelProfile,
  ModelProfileSectionDefaults,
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
const [sectionDefaultsSignal, setSectionDefaultsSignal] = createSignal<ModelProfileSectionDefaults>({});
const [appliedRevision, setAppliedRevision] = createSignal(0);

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
  setSectionDefaultsSignal((current) =>
    Object.fromEntries(Object.entries(current).filter(([, value]) => value.profileId !== id)),
  );
}

export async function refreshModelProfileSectionDefaults(): Promise<ModelProfileSectionDefaults> {
  const api = desktopModelProfilesApi();
  if (!api) return {};
  const defaults = await api.listSectionDefaults();
  setSectionDefaultsSignal(defaults);
  return defaults;
}

export async function applyModelProfile(input: ApplyModelProfileInput): Promise<ApplyModelProfileResult> {
  const api = desktopModelProfilesApi();
  if (!api) throw new Error("Model profiles API is unavailable.");
  const result = await api.apply(input);
  if (!result.dryRun) {
    if ("sectionId" in input.target && result.sectionDefault !== undefined) {
      const sectionId = input.target.sectionId;
      const stored = result.sectionDefault;
      setSectionDefaultsSignal((current) => {
        const next = { ...current };
        if (stored === null) delete next[sectionId];
        else {
          const { sectionId: _ignored, ...value } = stored;
          next[sectionId] = value;
        }
        return next;
      });
    }
    setAppliedRevision((revision) => revision + 1);
    void refreshModelProfileSectionDefaults().catch(() => undefined);
  }
  return result;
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
    sectionDefaults: sectionDefaultsSignal,
    refreshSectionDefaults: refreshModelProfileSectionDefaults,
    apply: applyModelProfile,
    /** Increments after each real (non dry-run) apply so views can reload agent counts. */
    appliedRevision,
  };
}
