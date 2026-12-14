import type { AgentModelProfileState, AgentStatus, ClientAgentModelOption } from "@openbot/contracts/ipc";
import { ArrowLeftRight, Badge, Text } from "@openbot/ui";
import { Show } from "solid-js";
import { useText } from "../../text";
import { formatModelProfileFallbackReason } from "./model-profile-quota";

export interface ModelProfileFallbackStatusProps {
  state: AgentModelProfileState | null | undefined;
  modelOptions?: readonly ClientAgentModelOption[] | undefined;
  providers?: AgentStatus["providers"] | undefined;
  variant?: "banner" | "badge" | undefined;
  includeProfileName?: boolean | undefined;
}

export function ModelProfileFallbackStatus(props: ModelProfileFallbackStatusProps) {
  const { t } = useText();
  const reason = () => {
    const state = props.state;
    if (!state || !state.isFallback) return null;
    return formatModelProfileFallbackReason(state, {
      modelOptions: props.modelOptions,
      providers: props.providers,
      includeProfileName: props.includeProfileName,
      t,
    });
  };

  return (
    <Show when={reason()}>
      {(text) => (
        <Show
          when={props.variant === "badge"}
          fallback={
            <div class="model-profile-fallback-banner" role="status">
              <span class="model-profile-fallback-icon" aria-hidden="true">
                <ArrowLeftRight />
              </span>
              <div class="model-profile-fallback-copy">
                <span class="model-profile-fallback-title">{t("modelProfiles.fallback.badge")}</span>
                <Text as="p" variant="caption" tone="secondary" class="model-profile-fallback-reason">
                  {text()}
                </Text>
              </div>
            </div>
          }
        >
          <Badge variant="warning-light" class="model-profile-fallback-badge" role="status" title={text()}>
            <ArrowLeftRight aria-hidden="true" />
            <span class="model-profile-fallback-badge-text">{text()}</span>
          </Badge>
        </Show>
      )}
    </Show>
  );
}
