import type {
  AccountUsage,
  AgentProviderId,
  AgentStatus,
  AgentSummary,
  ClientAgentModelOption,
  CustomAgentSummary,
  CustomProviderSummary,
  ProviderRuntimeStatus,
} from "@openbot/contracts/ipc";
import {
  type ModelProfilesDetail,
  ModelProfilesPanel,
} from "@openbot/ui/features/model-profiles/ModelProfilesPanel";
import { useText } from "@openbot/ui/text";
import { createEffect, createSignal } from "solid-js";
import { actionToast } from "../../action-toast";
import { useModelProfilesState } from "./model-profiles-store";

export interface ServerModelProfilesOptions {
  agentStatus: () => AgentStatus;
  modelOptions: () => ClientAgentModelOption[];
  accountUsage?: () => AccountUsage | null | undefined;
  runtimeStatuses?: () => Partial<Record<AgentProviderId, ProviderRuntimeStatus>> | undefined;
  customProviders?: () => readonly CustomProviderSummary[] | undefined;
  customAgents?: () => readonly CustomAgentSummary[] | undefined;
  listAgents: () => Promise<readonly Pick<AgentSummary, "id" | "modelProfileId">[]>;
}

export function ServerModelProfilesPanel(
  props: ServerModelProfilesOptions & {
    menuMount: HTMLElement | undefined;
    onDetailChange?: ((detail: ModelProfilesDetail | null) => void) | undefined;
  },
) {
  const { t, errorMessage } = useText();
  const store = useModelProfilesState();
  const [agentCounts, setAgentCounts] = createSignal<ReadonlyMap<string, number>>(new Map());

  let request = 0;
  createEffect(
    () => props.listAgents,
    (listAgents) => {
      const current = ++request;
      store.refresh().catch((error: unknown) => {
        actionToast.error(errorMessage(error, t("modelProfiles.loadFailed")));
      });
      listAgents().then(
        (agents) => {
          if (current !== request) return;
          const counts = new Map<string, number>();
          for (const agent of agents) {
            if (agent.modelProfileId) {
              counts.set(agent.modelProfileId, (counts.get(agent.modelProfileId) ?? 0) + 1);
            }
          }
          setAgentCounts(counts);
        },
        () => undefined,
      );
    },
  );

  return (
    <ModelProfilesPanel
      profiles={store.profiles()}
      loading={store.loading() && !store.loaded()}
      agentStatus={props.agentStatus()}
      modelOptions={props.modelOptions()}
      accountUsage={props.accountUsage?.()}
      runtimeStatuses={props.runtimeStatuses?.()}
      customProviders={props.customProviders?.()}
      customAgents={props.customAgents?.()}
      agentCount={(profileId) => agentCounts().get(profileId) ?? 0}
      onCreate={store.create}
      onUpdate={store.update}
      onDelete={store.remove}
      onDetailChange={props.onDetailChange}
      menuMount={props.menuMount}
    />
  );
}
