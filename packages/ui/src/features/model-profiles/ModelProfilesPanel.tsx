import { ProviderLogo } from "@openbot/brand";
import {
  type AccountUsage,
  type AgentModelId,
  type AgentProviderId,
  type AgentReasoningEffort,
  type AgentStatus,
  type ApplyModelProfileInput,
  type ApplyModelProfileResult,
  agentProviderName,
  type ClientAgentModelOption,
  type CreateModelProfileInput,
  type CustomAgentSummary,
  type CustomProviderSummary,
  DEFAULT_PROVIDER_ACCOUNT_ID,
  defaultProviderModel,
  isKnownAgentProvider,
  MODEL_PROFILE_DEFAULT_MIN_REMAINING_PERCENT,
  MODEL_PROFILE_DEFAULT_WINDOW_SCOPE,
  MODEL_PROFILE_DESCRIPTION_MAX,
  MODEL_PROFILE_ENTRY_LIMIT,
  MODEL_PROFILE_NAME_MAX,
  MODEL_PROFILE_WINDOW_SCOPES,
  type ModelProfile,
  type ModelProfileEntry,
  type ModelProfileEntryInput,
  type ModelProfileSectionDefaults,
  type ModelProfileWindow,
  type ModelProfileWindowScope,
  modelProfileWindowThresholds,
  type ProviderRuntimeStatus,
  type UpdateModelProfileInput,
} from "@openbot/contracts/ipc";
import type { AppTextKey } from "@openbot/i18n";
import {
  ArrowLeft,
  Badge,
  Button,
  buttonVariants,
  ChevronDown,
  ChevronUp,
  ConfirmDialog,
  Copy,
  DropdownMenu,
  Ellipsis,
  ErrorReference,
  Folder,
  IconButton,
  Input,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
  Layers,
  Pencil,
  Plus,
  Progress,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SettingsSection,
  Switch,
  Text,
  Trash2,
} from "@openbot/ui";
import { errorReference, type UserErrorDetails } from "@openbot/user-errors";
import { createEffect, createSignal, createStore, For, Show } from "solid-js";
import { ProviderModelPicker } from "../../components/ProviderModelPicker";
import { findModelOption } from "../../components/provider-accounts";
import { useText } from "../../text";
import { toast } from "../../toast";
import { ApplyModelProfileDialog, type ApplyModelProfileDialogSection } from "./ApplyModelProfileDialog";
import { type ModelProfileEntryQuota, resolveModelProfileEntryQuota } from "./model-profile-quota";

export interface ModelProfilesDetail {
  title: string;
  back: () => void;
}

/** Folder ("group") support: apply a profile to a sidebar folder. */
export interface ModelProfilesGroupOptions {
  sections: readonly ApplyModelProfileDialogSection[];
  sectionDefaults?: ModelProfileSectionDefaults | undefined;
  onApply: (input: ApplyModelProfileInput) => Promise<ApplyModelProfileResult>;
  onApplied?: ((result: ApplyModelProfileResult) => void) | undefined;
}

export interface ModelProfilesPanelProps {
  profiles: readonly ModelProfile[] | undefined;
  loading?: boolean | undefined;
  agentStatus: AgentStatus;
  modelOptions: ClientAgentModelOption[];
  accountUsage?: AccountUsage | null | undefined;
  runtimeStatuses?: Partial<Record<AgentProviderId, ProviderRuntimeStatus>> | undefined;
  customProviders?: readonly CustomProviderSummary[] | undefined;
  customAgents?: readonly CustomAgentSummary[] | undefined;
  agentCount?: ((profileId: string) => number) | undefined;
  groups?: ModelProfilesGroupOptions | undefined;
  onCreate: (input: CreateModelProfileInput) => Promise<ModelProfile>;
  onUpdate: (input: UpdateModelProfileInput) => Promise<ModelProfile>;
  onDelete: (id: string) => Promise<void>;
  onDetailChange?: ((detail: ModelProfilesDetail | null) => void) | undefined;
  menuMount?: HTMLElement | undefined;
}

interface EditorDraft {
  mode: "create" | "edit";
  id: string | null;
  name: string;
  description: string;
  autoReturn: boolean;
  entries: ModelProfileEntry[];
}

const WINDOW_SCOPE_LABEL: Record<ModelProfileWindowScope, AppTextKey> = {
  any: "modelProfiles.windowScope.any",
  primary: "modelProfiles.windowScope.primary",
  secondary: "modelProfiles.windowScope.secondary",
};

const WINDOW_THRESHOLD_LABEL: Record<ModelProfileWindow, AppTextKey> = {
  primary: "modelProfiles.thresholdPrimaryLabel",
  secondary: "modelProfiles.thresholdSecondaryLabel",
};

const WINDOW_THRESHOLD_HINT: Record<ModelProfileWindow, AppTextKey> = {
  primary: "modelProfiles.thresholdPrimaryHint",
  secondary: "modelProfiles.thresholdSecondaryHint",
};

const WINDOW_SHORT_LABEL: Record<ModelProfileWindow, AppTextKey> = {
  primary: "modelProfiles.windowShort.primary",
  secondary: "modelProfiles.windowShort.secondary",
};

/** Windows whose threshold matters for the entry's window scope. */
function scopedWindows(scope: ModelProfileWindowScope): ModelProfileWindow[] {
  return scope === "any" ? ["primary", "secondary"] : [scope];
}

function moveItem<T>(list: readonly T[], index: number, delta: -1 | 1): T[] {
  const target = index + delta;
  if (index < 0 || index >= list.length || target < 0 || target >= list.length) return [...list];
  const copy = [...list];
  const [item] = copy.splice(index, 1);
  if (item === undefined) return copy;
  copy.splice(target, 0, item);
  return copy;
}

function defaultEntry(
  modelOptions: readonly ClientAgentModelOption[],
  agentStatus: AgentStatus,
  existing: readonly ModelProfileEntry[],
): ModelProfileEntry {
  const usedProviders = new Set(existing.map((entry) => entry.provider));
  const usedKeys = new Set(existing.map((entry) => `${entry.provider}\u0000${entry.model}`));
  const availableProviders = new Set(
    (agentStatus.providers ?? [])
      .filter((provider) => provider.off !== true && provider.state === "available")
      .map((provider) => provider.id),
  );

  const pick =
    modelOptions.find(
      (option) =>
        option.listing !== "kept" &&
        isKnownAgentProvider(option.provider) &&
        availableProviders.has(option.provider) &&
        !usedProviders.has(option.provider),
    ) ??
    modelOptions.find(
      (option) =>
        option.listing !== "kept" &&
        isKnownAgentProvider(option.provider) &&
        availableProviders.has(option.provider) &&
        !usedKeys.has(`${option.provider}\u0000${option.id}`),
    ) ??
    modelOptions.find((option) => option.listing !== "kept" && isKnownAgentProvider(option.provider));

  if (pick && isKnownAgentProvider(pick.provider)) {
    return {
      provider: pick.provider,
      model: pick.id,
      reasoningEffort: pick.defaultReasoningEffort,
      minRemainingPercent: MODEL_PROFILE_DEFAULT_MIN_REMAINING_PERCENT,
      windowScope: MODEL_PROFILE_DEFAULT_WINDOW_SCOPE,
    };
  }

  const fallbackProvider: AgentProviderId = "claude";
  return {
    provider: fallbackProvider,
    model: defaultProviderModel(fallbackProvider),
    minRemainingPercent: MODEL_PROFILE_DEFAULT_MIN_REMAINING_PERCENT,
    windowScope: MODEL_PROFILE_DEFAULT_WINDOW_SCOPE,
  };
}

function clampPercent(raw: string): number {
  const parsed = Number.parseInt(raw, 10);
  if (!Number.isFinite(parsed)) return 0;
  return Math.max(0, Math.min(99, parsed));
}

function quotaBadgeVariant(
  quota: ModelProfileEntryQuota,
): "success-light" | "warning-light" | "destructive-light" | "secondary" {
  if (quota.state === "exhausted" || quota.tone === "critical") return "destructive-light";
  if (quota.state === "below-threshold" || quota.tone === "warning") return "warning-light";
  if (quota.state === "ready") return "success-light";
  return "secondary";
}

function EntryQuotaIndicator(props: {
  entry: ModelProfileEntry;
  agentStatus: AgentStatus;
  accountUsage: AccountUsage | null | undefined;
  compact?: boolean | undefined;
}) {
  const { t } = useText();
  const quota = () => resolveModelProfileEntryQuota(props.entry, props.agentStatus, props.accountUsage);

  const label = () => {
    const info = quota();
    switch (info.state) {
      case "exhausted":
        return t("modelProfiles.quotaExhausted");
      case "below-threshold":
        return t("modelProfiles.quotaBelowThreshold", {
          percent: info.remainingPercent ?? 0,
          threshold: info.threshold ?? props.entry.minRemainingPercent,
        });
      case "ready":
        return t("modelProfiles.quotaRemaining", { percent: info.remainingPercent ?? 0 });
      case "unavailable":
        return t("modelProfiles.quotaUnavailable");
      case "read-failed":
        return t("modelProfiles.quotaReadFailed");
      default:
        return t("modelProfiles.quotaUnreported");
    }
  };

  return (
    <Show
      when={!props.compact}
      fallback={
        <Badge variant={quotaBadgeVariant(quota())} class="model-profile-quota-chip">
          {quota().remainingPercent !== null
            ? t("modelProfiles.quotaRemaining", { percent: quota().remainingPercent ?? 0 })
            : quota().state === "unavailable"
              ? t("modelProfiles.quotaUnavailable")
              : t("modelProfiles.quotaUnreported")}
        </Badge>
      }
    >
      <div class="model-profile-entry-quota" data-state={quota().state} data-tone={quota().tone}>
        <div class="model-profile-entry-quota-head">
          <Badge variant={quotaBadgeVariant(quota())} class="model-profile-quota-chip">
            {label()}
          </Badge>
          <Show when={quota().primaryPercent !== null && quota().secondaryPercent !== null}>
            <span class="model-profile-entry-quota-windows">
              {t("modelProfiles.quotaPrimaryShort", { percent: quota().primaryPercent ?? 0 })}
              {" · "}
              {t("modelProfiles.quotaSecondaryShort", { percent: quota().secondaryPercent ?? 0 })}
            </span>
          </Show>
        </div>
        <Show when={quota().remainingPercent !== null}>
          <Progress
            class="model-profile-quota-progress"
            value={quota().remainingPercent ?? 0}
            minValue={0}
            maxValue={100}
            aria-label={label()}
          />
        </Show>
      </div>
    </Show>
  );
}

export function ModelProfilesPanel(props: ModelProfilesPanelProps) {
  const { t, errorMessage } = useText();
  const [editor, setEditor] = createSignal<EditorDraft | null>(null);
  const [deleting, setDeleting] = createSignal<ModelProfile | null>(null);
  const [applyingToGroup, setApplyingToGroup] = createSignal<ModelProfile | null>(null);
  const groupNames = (profileId: string): string[] => {
    const groups = props.groups;
    if (!groups?.sectionDefaults) return [];
    const labels = new Map(groups.sections.map((section) => [section.id, section.label]));
    return Object.entries(groups.sectionDefaults).flatMap(([sectionId, value]) => {
      const label = labels.get(sectionId);
      return value.profileId === profileId && label !== undefined ? [label] : [];
    });
  };
  const [status, setStatus] = createStore<{ busy: boolean; failure: UserErrorDetails | null }>({
    busy: false,
    failure: null,
  });

  function clearFailure(): void {
    setStatus((state) => {
      state.failure = null;
    });
  }

  function setBusy(busy: boolean): void {
    setStatus((state) => {
      state.busy = busy;
    });
  }

  function setFailure(failure: UserErrorDetails | null): void {
    setStatus((state) => {
      state.failure = failure;
    });
  }

  createEffect(
    () => {
      const current = editor();
      if (!current) return null;
      return current.mode === "create" ? t("modelProfiles.createTitle") : t("modelProfiles.editTitle");
    },
    (title) => {
      if (title === null) return;
      props.onDetailChange?.({
        title,
        back: () => {
          clearFailure();
          setEditor(null);
        },
      });
      return () => props.onDetailChange?.(null);
    },
  );

  function openCreate(): void {
    clearFailure();
    setEditor({
      mode: "create",
      id: null,
      name: "",
      description: "",
      autoReturn: true,
      entries: [defaultEntry(props.modelOptions, props.agentStatus, [])],
    });
  }

  function openEdit(profile: ModelProfile): void {
    clearFailure();
    setEditor({
      mode: "edit",
      id: profile.id,
      name: profile.name,
      description: profile.description ?? "",
      autoReturn: profile.autoReturn,
      entries: profile.entries.map((entry) => ({ ...entry })),
    });
  }

  async function duplicateProfile(profile: ModelProfile): Promise<void> {
    if (status.busy) return;
    setStatus((state) => {
      state.busy = true;
      state.failure = null;
    });
    try {
      const copyName = t("modelProfiles.duplicateName", { name: profile.name }).slice(0, MODEL_PROFILE_NAME_MAX);
      const created = await props.onCreate({
        name: copyName,
        ...(profile.description ? { description: profile.description } : {}),
        autoReturn: profile.autoReturn,
        entries: profile.entries.map((entry) => ({ ...entry })),
      });
      toast.success(t("modelProfiles.duplicated", { name: created.name }));
    } catch (error) {
      setFailure({
        message: errorMessage(error, t("modelProfiles.saveFailed")),
        reference: errorReference(error),
      });
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete(): Promise<void> {
    const target = deleting();
    if (!target || status.busy) return;
    setStatus((state) => {
      state.busy = true;
      state.failure = null;
    });
    try {
      await props.onDelete(target.id);
      setDeleting(null);
      toast.success(t("modelProfiles.deleted", { name: target.name }));
    } catch (error) {
      setFailure({
        message: errorMessage(error, t("modelProfiles.deleteFailed")),
        reference: errorReference(error),
      });
    } finally {
      setBusy(false);
    }
  }

  function updateEditor(updater: (current: EditorDraft) => EditorDraft): void {
    setEditor((current) => (current ? updater(current) : current));
  }

  function updateEntry(index: number, patch: Partial<ModelProfileEntry>): void {
    updateEditor((current) => ({
      ...current,
      entries: current.entries.map((entry, position) => (position === index ? { ...entry, ...patch } : entry)),
    }));
  }

  function addEntry(): void {
    updateEditor((current) => {
      if (current.entries.length >= MODEL_PROFILE_ENTRY_LIMIT) return current;
      return {
        ...current,
        entries: [...current.entries, defaultEntry(props.modelOptions, props.agentStatus, current.entries)],
      };
    });
  }

  function removeEntry(index: number): void {
    updateEditor((current) => {
      if (current.entries.length <= 1) return current;
      return {
        ...current,
        entries: current.entries.filter((_, position) => position !== index),
      };
    });
  }

  function reorderEntry(index: number, delta: -1 | 1): void {
    updateEditor((current) => ({
      ...current,
      entries: moveItem(current.entries, index, delta),
    }));
  }

  function entryPicked(
    index: number,
    entry: ModelProfileEntry,
    model: AgentModelId,
    provider: AgentProviderId,
    accountId: string | null | undefined,
    effort: AgentReasoningEffort | undefined,
  ): void {
    const resolvedAccount =
      accountId === undefined ? (provider === entry.provider ? entry.providerAccountId : undefined) : accountId;
    const option = findModelOption(props.modelOptions, props.agentStatus.providers, provider, model);
    const nextEffort =
      effort ??
      (entry.reasoningEffort && option?.supportedReasoningEfforts.includes(entry.reasoningEffort)
        ? entry.reasoningEffort
        : option?.defaultReasoningEffort);

    updateEntry(index, {
      provider,
      model,
      providerAccountId:
        resolvedAccount === null || resolvedAccount === undefined || resolvedAccount === DEFAULT_PROVIDER_ACCOUNT_ID
          ? undefined
          : resolvedAccount,
      reasoningEffort: nextEffort,
    });
  }

  async function saveEditor(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    const current = editor();
    if (!current || status.busy) return;
    const name = current.name.trim();
    if (!name) {
      setFailure({ message: t("modelProfiles.nameRequired"), reference: null });
      return;
    }
    if (current.entries.length === 0) {
      setFailure({ message: t("modelProfiles.entriesRequired"), reference: null });
      return;
    }

    const description = current.description.trim();
    const entries: ModelProfileEntryInput[] = current.entries.map((entry) => {
      const thresholds = modelProfileWindowThresholds(entry);
      return {
        provider: entry.provider,
        model: entry.model,
        ...(entry.providerAccountId ? { providerAccountId: entry.providerAccountId } : {}),
        ...(entry.reasoningEffort ? { reasoningEffort: entry.reasoningEffort } : {}),
        // The shared value stays for older app versions; each window keeps its own threshold.
        minRemainingPercent: Math.min(thresholds.primary, thresholds.secondary),
        primaryMinRemainingPercent: thresholds.primary,
        secondaryMinRemainingPercent: thresholds.secondary,
        windowScope: entry.windowScope,
      };
    });

    setStatus((state) => {
      state.busy = true;
      state.failure = null;
    });
    try {
      if (current.mode === "create" || !current.id) {
        const created = await props.onCreate({
          name,
          ...(description ? { description } : {}),
          autoReturn: current.autoReturn,
          entries,
        });
        toast.success(t("modelProfiles.created", { name: created.name }));
      } else {
        const updated = await props.onUpdate({
          id: current.id,
          name,
          description: description || null,
          autoReturn: current.autoReturn,
          entries,
        });
        toast.success(t("modelProfiles.updated", { name: updated.name }));
      }
      setEditor(null);
    } catch (error) {
      setFailure({
        message: errorMessage(error, t("modelProfiles.saveFailed")),
        reference: errorReference(error),
      });
    } finally {
      setBusy(false);
    }
  }

  const modelDisplayName = (entry: ModelProfileEntry) =>
    findModelOption(props.modelOptions, props.agentStatus.providers, entry.provider, entry.model)?.name ?? entry.model;

  return (
    <div class="model-profiles-panel">
      <Show when={status.failure}>
        {(failure) => (
          <div class="model-profiles-error" role="alert">
            <span>{failure().message}</span>
            <ErrorReference reference={failure().reference} />
          </div>
        )}
      </Show>

      <Show
        when={editor()}
        fallback={
          <>
            <div class="model-profiles-toolbar">
              <Text as="p" variant="body-sm" tone="secondary" class="model-profiles-subtitle">
                {t("modelProfiles.subtitle")}
              </Text>
              <Button type="button" size="sm" onClick={openCreate} disabled={status.busy}>
                <Plus aria-hidden="true" />
                {t("modelProfiles.create")}
              </Button>
            </div>

            <Show
              when={!props.loading}
              fallback={
                <Text as="p" variant="body-sm" tone="muted" class="model-profiles-empty">
                  {t("modelProfiles.loading")}
                </Text>
              }
            >
              <Show
                when={(props.profiles?.length ?? 0) > 0}
                fallback={
                  <div class="model-profiles-empty-card settings-modal-card">
                    <div class="model-profiles-empty-icon" aria-hidden="true">
                      <Layers />
                    </div>
                    <Text as="p" variant="body" class="model-profiles-empty-title">
                      {t("modelProfiles.emptyTitle")}
                    </Text>
                    <Text as="p" variant="body-sm" tone="secondary" class="model-profiles-empty-desc">
                      {t("modelProfiles.emptyDescription")}
                    </Text>
                    <Button type="button" size="sm" onClick={openCreate}>
                      <Plus aria-hidden="true" />
                      {t("modelProfiles.create")}
                    </Button>
                  </div>
                }
              >
                <SettingsSection title={t("modelProfiles.title")}>
                  <ItemGroup class="settings-modal-card model-profiles-list">
                    <For each={props.profiles ?? []}>
                      {(profile) => {
                        const usedBy = () => props.agentCount?.(profile.id) ?? 0;
                        const groupsUsing = () => groupNames(profile.id);
                        return (
                          <Item class="model-profile-item">
                            <ItemContent class="model-profile-item-content">
                              <div class="model-profile-item-header">
                                <ItemTitle class="model-profile-item-title">{profile.name}</ItemTitle>
                                <div class="model-profile-item-badges">
                                  <Badge variant={profile.autoReturn ? "info-light" : "secondary"}>
                                    {t(
                                      profile.autoReturn ? "modelProfiles.autoReturnOn" : "modelProfiles.autoReturnOff",
                                    )}
                                  </Badge>
                                  <Badge variant="secondary">
                                    {t("modelProfiles.entryCount", { count: profile.entries.length })}
                                  </Badge>
                                  <Show when={usedBy() > 0}>
                                    <Badge variant="secondary">
                                      {t("modelProfiles.agentCount", { count: usedBy() })}
                                    </Badge>
                                  </Show>
                                  <Show when={groupsUsing().length > 0}>
                                    <Badge variant="secondary" class="model-profile-group-badge">
                                      {t("modelProfiles.usedByGroups", { groups: groupsUsing().join(", ") })}
                                    </Badge>
                                  </Show>
                                </div>
                              </div>
                              <Show when={profile.description}>
                                {(desc) => <ItemDescription>{desc()}</ItemDescription>}
                              </Show>
                              <ol class="model-profile-chain" aria-label={t("modelProfiles.entriesListLabel")}>
                                <For each={profile.entries}>
                                  {(entry, index) => (
                                    <li class="model-profile-chain-step">
                                      <span class="model-profile-chain-index" aria-hidden="true">
                                        {index() + 1}
                                      </span>
                                      <span class="model-profile-chain-logo" aria-hidden="true">
                                        <ProviderLogo provider={entry.provider} />
                                      </span>
                                      <span class="model-profile-chain-model">
                                        {agentProviderName(entry.provider)} · {modelDisplayName(entry)}
                                      </span>
                                      <span class="model-profile-chain-threshold">
                                        {scopedWindows(entry.windowScope)
                                          .map((window) => {
                                            const percent = modelProfileWindowThresholds(entry)[window];
                                            return `${t(WINDOW_SHORT_LABEL[window])} ${
                                              percent === 0
                                                ? t("modelProfiles.thresholdZero")
                                                : t("modelProfiles.thresholdValue", { percent })
                                            }`;
                                          })
                                          .join(" · ")}
                                      </span>
                                      <EntryQuotaIndicator
                                        entry={entry}
                                        agentStatus={props.agentStatus}
                                        accountUsage={props.accountUsage}
                                        compact
                                      />
                                    </li>
                                  )}
                                </For>
                              </ol>
                            </ItemContent>
                            <ItemActions class="model-profile-item-actions">
                              <Button
                                type="button"
                                size="xs"
                                variant="ghost"
                                disabled={status.busy}
                                onClick={() => openEdit(profile)}
                              >
                                <Pencil aria-hidden="true" />
                                {t("modelProfiles.edit")}
                              </Button>
                              <Show when={props.groups}>
                                <Button
                                  type="button"
                                  size="xs"
                                  variant="ghost"
                                  disabled={status.busy}
                                  onClick={() => setApplyingToGroup(profile)}
                                >
                                  <Folder aria-hidden="true" />
                                  {t("modelProfiles.applyToGroup")}
                                </Button>
                              </Show>
                              <DropdownMenu.Root>
                                <DropdownMenu.Trigger
                                  type="button"
                                  class={buttonVariants({ variant: "ghost", size: "icon-xs" })}
                                  aria-label={t("modelProfiles.actions", { name: profile.name })}
                                  disabled={status.busy}
                                >
                                  <Ellipsis aria-hidden="true" />
                                </DropdownMenu.Trigger>
                                <DropdownMenu.Portal mount={props.menuMount}>
                                  <DropdownMenu.Content>
                                    <DropdownMenu.Item onSelect={() => openEdit(profile)}>
                                      <Pencil aria-hidden="true" />
                                      {t("modelProfiles.edit")}
                                    </DropdownMenu.Item>
                                    <DropdownMenu.Item onSelect={() => void duplicateProfile(profile)}>
                                      <Copy aria-hidden="true" />
                                      {t("modelProfiles.duplicate")}
                                    </DropdownMenu.Item>
                                    <DropdownMenu.Separator />
                                    <DropdownMenu.Item
                                      class="ui-dropdown-item-danger"
                                      onSelect={() => setDeleting(profile)}
                                    >
                                      <Trash2 aria-hidden="true" />
                                      {t("modelProfiles.delete")}
                                    </DropdownMenu.Item>
                                  </DropdownMenu.Content>
                                </DropdownMenu.Portal>
                              </DropdownMenu.Root>
                            </ItemActions>
                          </Item>
                        );
                      }}
                    </For>
                  </ItemGroup>
                </SettingsSection>
              </Show>
            </Show>
          </>
        }
      >
        {(draft) => (
          <form class="model-profile-editor" onSubmit={(event) => void saveEditor(event)}>
            <Show when={!props.onDetailChange}>
              <div class="model-profile-editor-header">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={status.busy}
                  onClick={() => {
                    clearFailure();
                    setEditor(null);
                  }}
                >
                  <ArrowLeft aria-hidden="true" />
                  {t("common.back")}
                </Button>
                <Text as="p" variant="body" class="model-profile-editor-title">
                  {draft().mode === "create" ? t("modelProfiles.createTitle") : t("modelProfiles.editTitle")}
                </Text>
              </div>
            </Show>

            <div class="settings-modal-card model-profile-editor-basics">
              <label class="model-profile-field">
                <span class="model-profile-field-label">{t("modelProfiles.nameLabel")}</span>
                <Input
                  value={draft().name}
                  maxlength={MODEL_PROFILE_NAME_MAX}
                  placeholder={t("modelProfiles.namePlaceholder")}
                  disabled={status.busy}
                  onInput={(event) => {
                    const value = event.currentTarget.value;
                    updateEditor((current) => ({ ...current, name: value }));
                  }}
                />
              </label>

              <label class="model-profile-field">
                <span class="model-profile-field-label">{t("modelProfiles.descriptionLabel")}</span>
                <Input
                  value={draft().description}
                  maxlength={MODEL_PROFILE_DESCRIPTION_MAX}
                  placeholder={t("modelProfiles.descriptionPlaceholder")}
                  disabled={status.busy}
                  onInput={(event) => {
                    const value = event.currentTarget.value;
                    updateEditor((current) => ({ ...current, description: value }));
                  }}
                />
              </label>

              <div class="model-profile-switch-row">
                <div class="model-profile-switch-copy">
                  <strong>{t("modelProfiles.autoReturnLabel")}</strong>
                  <Text as="p" variant="caption" tone="muted">
                    {t("modelProfiles.autoReturnDescription")}
                  </Text>
                </div>
                <Switch
                  size="sm"
                  aria-label={t("modelProfiles.autoReturnLabel")}
                  checked={draft().autoReturn}
                  disabled={status.busy}
                  onChange={(checked) => updateEditor((current) => ({ ...current, autoReturn: checked }))}
                />
              </div>
            </div>

            <SettingsSection
              title={t("modelProfiles.entriesTitle")}
              description={t("modelProfiles.entriesDescription", { max: MODEL_PROFILE_ENTRY_LIMIT })}
            >
              <div class="settings-modal-card model-profile-entries-card">
                <ol class="model-profile-entries-list" aria-label={t("modelProfiles.entriesListLabel")}>
                  <For each={draft().entries} keyed={false}>
                    {(entry, index) => (
                      <li class="model-profile-entry-row">
                        <div class="model-profile-entry-top">
                          <span class="model-profile-entry-rank" aria-hidden="true">
                            {index + 1}
                          </span>
                          <div class="model-profile-entry-picker">
                            <ProviderModelPicker
                              variant="field"
                              portal
                              portalMount={props.menuMount}
                              ariaLabel={t("modelProfiles.tierLabel", { position: index + 1 })}
                              provider={entry().provider}
                              value={entry().model}
                              agentStatus={props.agentStatus}
                              modelOptions={props.modelOptions}
                              runtimeStatuses={props.runtimeStatuses}
                              customProviders={props.customProviders}
                              customAgents={props.customAgents}
                              accountUsage={props.accountUsage}
                              accountChoice
                              providerAccountId={entry().providerAccountId ?? null}
                              reasoningEffort={
                                entry().reasoningEffort ??
                                findModelOption(
                                  props.modelOptions,
                                  props.agentStatus.providers,
                                  entry().provider,
                                  entry().model,
                                )?.defaultReasoningEffort ??
                                "medium"
                              }
                              onReasoningEffortChange={(effort) => updateEntry(index, { reasoningEffort: effort })}
                              onChange={(model, provider, accountId, effort) =>
                                entryPicked(index, entry(), model, provider, accountId, effort)
                              }
                            />
                          </div>
                          <div class="model-profile-entry-actions">
                            <IconButton
                              type="button"
                              variant="ghost"
                              size="icon-xs"
                              label={t("modelProfiles.moveUp", { position: index + 1 })}
                              disabled={status.busy || index === 0}
                              onClick={() => reorderEntry(index, -1)}
                            >
                              <ChevronUp />
                            </IconButton>
                            <IconButton
                              type="button"
                              variant="ghost"
                              size="icon-xs"
                              label={t("modelProfiles.moveDown", { position: index + 1 })}
                              disabled={status.busy || index === draft().entries.length - 1}
                              onClick={() => reorderEntry(index, 1)}
                            >
                              <ChevronDown />
                            </IconButton>
                            <IconButton
                              type="button"
                              variant="ghost"
                              size="icon-xs"
                              label={t("modelProfiles.removeEntry", { position: index + 1 })}
                              disabled={status.busy || draft().entries.length <= 1}
                              onClick={() => removeEntry(index)}
                            >
                              <Trash2 />
                            </IconButton>
                          </div>
                        </div>

                        <div class="model-profile-entry-controls">
                          <For each={scopedWindows(entry().windowScope)}>
                            {(window) => (
                              <label class="model-profile-control" title={t(WINDOW_THRESHOLD_HINT[window])}>
                                <span class="model-profile-control-label">{t(WINDOW_THRESHOLD_LABEL[window])}</span>
                                <div class="model-profile-threshold-input">
                                  <Input
                                    type="number"
                                    min={0}
                                    max={99}
                                    step={1}
                                    value={String(modelProfileWindowThresholds(entry())[window])}
                                    disabled={status.busy}
                                    aria-label={t(WINDOW_THRESHOLD_LABEL[window])}
                                    onWheel={(event) => {
                                      // Let the page scroll instead of stepping a focused number input.
                                      if (event.deltaY && !event.ctrlKey && !event.shiftKey) event.currentTarget.blur();
                                    }}
                                    onInput={(event) =>
                                      updateEntry(
                                        index,
                                        window === "primary"
                                          ? { primaryMinRemainingPercent: clampPercent(event.currentTarget.value) }
                                          : { secondaryMinRemainingPercent: clampPercent(event.currentTarget.value) },
                                      )
                                    }
                                  />
                                  <span class="model-profile-threshold-suffix" aria-hidden="true">
                                    %
                                  </span>
                                </div>
                              </label>
                            )}
                          </For>

                          <div class="model-profile-control" title={t("modelProfiles.windowScopeHint")}>
                            <span class="model-profile-control-label">{t("modelProfiles.windowScopeLabel")}</span>
                            <Select<ModelProfileWindowScope>
                              class="model-profile-scope-select"
                              options={[...MODEL_PROFILE_WINDOW_SCOPES]}
                              value={entry().windowScope}
                              disabled={status.busy}
                              onChange={(scope) => {
                                if (scope) updateEntry(index, { windowScope: scope });
                              }}
                              itemComponent={(item) => (
                                <SelectItem item={item.item}>{t(WINDOW_SCOPE_LABEL[item.item.rawValue])}</SelectItem>
                              )}
                            >
                              <SelectTrigger aria-label={t("modelProfiles.windowScopeLabel")}>
                                <SelectValue<ModelProfileWindowScope>>
                                  {(state) => t(WINDOW_SCOPE_LABEL[state.selectedOption() ?? entry().windowScope])}
                                </SelectValue>
                              </SelectTrigger>
                              <SelectContent mount={props.menuMount} />
                            </Select>
                          </div>

                          <EntryQuotaIndicator
                            entry={entry()}
                            agentStatus={props.agentStatus}
                            accountUsage={props.accountUsage}
                          />
                        </div>
                      </li>
                    )}
                  </For>
                </ol>

                <div class="model-profile-entries-footer">
                  <Show
                    when={draft().entries.length < MODEL_PROFILE_ENTRY_LIMIT}
                    fallback={
                      <Text as="p" variant="caption" tone="muted">
                        {t("modelProfiles.maxEntriesReached", { max: MODEL_PROFILE_ENTRY_LIMIT })}
                      </Text>
                    }
                  >
                    <Button type="button" variant="outline" size="sm" disabled={status.busy} onClick={addEntry}>
                      <Plus aria-hidden="true" />
                      {t("modelProfiles.addEntry")}
                    </Button>
                  </Show>
                  <Text as="p" variant="caption" tone="muted">
                    {t("modelProfiles.thresholdHint")}
                  </Text>
                </div>
              </div>
            </SettingsSection>

            <div class="model-profile-editor-footer">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={status.busy}
                onClick={() => {
                  clearFailure();
                  setEditor(null);
                }}
              >
                {t("common.cancel")}
              </Button>
              <Button type="submit" size="sm" loading={status.busy} loadingLabel={t("common.saving")}>
                {t("common.save")}
              </Button>
            </div>
          </form>
        )}
      </Show>

      <Show when={props.groups}>
        {(groups) => (
          <ApplyModelProfileDialog
            open={applyingToGroup() !== null}
            onClose={() => setApplyingToGroup(null)}
            profiles={props.profiles ?? []}
            sections={groups().sections}
            sectionDefaults={groups().sectionDefaults}
            profileId={applyingToGroup()?.id ?? null}
            onApply={groups().onApply}
            onApplied={groups().onApplied}
          />
        )}
      </Show>

      <ConfirmDialog
        open={deleting() !== null}
        onCancel={() => {
          if (!status.busy) setDeleting(null);
        }}
        title={t("modelProfiles.deleteTitle", { name: deleting()?.name ?? "" })}
        description={t("modelProfiles.deleteDescription")}
        confirmLabel={t("modelProfiles.deleteConfirm")}
        cancelLabel={t("common.cancel")}
        tone="destructive"
        pending={status.busy}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
