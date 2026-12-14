import type { ModelProfile } from "@openbot/contracts/ipc";
import {
  Button,
  Layers,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@openbot/ui";
import { Show } from "solid-js";
import { useText } from "../../text";

export type ModelProfileSelectChoice = string;

const NONE_CHOICE = "__none__";

export interface ModelProfileSelectProps {
  value: string | null | undefined;
  profiles: readonly ModelProfile[] | undefined;
  disabled?: boolean | undefined;
  onChange: (profileId: string | null) => void;
  onManage?: ((trigger: HTMLElement) => void) | undefined;
}

export function ModelProfileSelect(props: ModelProfileSelectProps) {
  const { t } = useText();

  const selectedValue = (): ModelProfileSelectChoice => props.value ?? NONE_CHOICE;

  const choices = (): ModelProfileSelectChoice[] => {
    const ids = (props.profiles ?? []).map((profile) => profile.id);
    const current = props.value;
    const missing = current && !ids.includes(current) ? [current] : [];
    return [NONE_CHOICE, ...ids, ...missing];
  };

  const labelOf = (choice: ModelProfileSelectChoice): string => {
    if (choice === NONE_CHOICE) return t("agentSettings.modelProfile.none");
    const found = props.profiles?.find((profile) => profile.id === choice);
    return found ? found.name : t("agentSettings.modelProfile.missing");
  };

  const tierCountOf = (choice: ModelProfileSelectChoice): number | null => {
    if (choice === NONE_CHOICE) return null;
    const found = props.profiles?.find((profile) => profile.id === choice);
    return found ? found.entries.length : null;
  };

  return (
    <div class="model-profile-select-row">
      <Select<ModelProfileSelectChoice>
        class="agent-settings-runtime-select model-profile-select"
        options={choices()}
        value={selectedValue()}
        disabled={props.disabled}
        onChange={(next) => {
          if (!next || next === selectedValue()) return;
          props.onChange(next === NONE_CHOICE ? null : next);
        }}
        itemComponent={(item) => {
          const count = () => tierCountOf(item.item.rawValue);
          return (
            <SelectItem item={item.item}>
              <span class="model-profile-select-option">
                <span class="model-profile-select-option-name">{labelOf(item.item.rawValue)}</span>
                <Show when={count() !== null}>
                  <span class="model-profile-select-option-meta">
                    {t("modelProfiles.entryCount", { count: count() ?? 0 })}
                  </span>
                </Show>
              </span>
            </SelectItem>
          );
        }}
      >
        <SelectTrigger class="agent-settings-runtime-row" aria-label={t("agentSettings.modelProfile.label")}>
          <span class="settings-link-icon">
            <Layers aria-hidden="true" />
          </span>
          <span class="agent-settings-runtime-label">{t("agentSettings.modelProfile.label")}</span>
          <SelectValue<ModelProfileSelectChoice>>
            {(state) => labelOf(state.selectedOption() ?? selectedValue())}
          </SelectValue>
        </SelectTrigger>
        <SelectContent />
      </Select>
      <Show when={props.onManage}>
        {(manage) => (
          <Button
            type="button"
            variant="ghost"
            size="xs"
            class="model-profile-select-manage"
            onClick={(event) => manage()(event.currentTarget)}
          >
            {t("agentSettings.modelProfile.manage")}
          </Button>
        )}
      </Show>
    </div>
  );
}
