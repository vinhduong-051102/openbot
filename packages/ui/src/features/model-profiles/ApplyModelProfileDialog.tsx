import type {
  ApplyModelProfileInput,
  ApplyModelProfileResult,
  ModelProfile,
  ModelProfileSectionDefaults,
} from "@openbot/contracts/ipc";
import {
  Alert,
  AlertContent,
  AlertDescription,
  AlertIcon,
  Button,
  Checkbox,
  Dialog,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Text,
  TriangleAlert,
} from "@openbot/ui";
import { createEffect, createSignal, createUniqueId, Show } from "solid-js";
import { useText } from "../../text";
import { toast } from "../../toast";

export interface ApplyModelProfileDialogSection {
  id: string;
  /** Full folder path, for example "Team / Writers". */
  label: string;
}

export interface ApplyModelProfileDialogProps {
  open: boolean;
  onClose: () => void;
  profiles: readonly ModelProfile[];
  sections: readonly ApplyModelProfileDialogSection[];
  sectionDefaults?: ModelProfileSectionDefaults | undefined;
  /** Opened from a folder menu: the folder is fixed. */
  sectionId?: string | null | undefined;
  /** Opened from a profile row: the profile is preselected. */
  profileId?: string | null | undefined;
  onApply: (input: ApplyModelProfileInput) => Promise<ApplyModelProfileResult>;
  onApplied?: ((result: ApplyModelProfileResult) => void) | undefined;
}

interface PreviewState {
  loading: boolean;
  result: ApplyModelProfileResult | null;
  error: string | null;
}

const EMPTY_PREVIEW: PreviewState = { loading: false, result: null, error: null };

export function ApplyModelProfileDialog(props: ApplyModelProfileDialogProps) {
  const { t, errorMessage } = useText();
  const id = `apply-model-profile-${createUniqueId()}`;
  const [content, setContent] = createSignal<HTMLElement | undefined>(undefined);
  const [sectionId, setSectionId] = createSignal<string | null>(null);
  const [profileId, setProfileId] = createSignal<string | null>(null);
  const [includeSubsections, setIncludeSubsections] = createSignal(false);
  const [overwrite, setOverwrite] = createSignal(false);
  const [autoApplyNew, setAutoApplyNew] = createSignal(true);
  const [preview, setPreview] = createSignal<PreviewState>(EMPTY_PREVIEW);
  const [busy, setBusy] = createSignal<"apply" | "remove" | null>(null);
  const [failure, setFailure] = createSignal<string | null>(null);

  const fixedSection = () => Boolean(props.sectionId);
  const sectionLabel = (sectionIdValue: string | null) =>
    props.sections.find((section) => section.id === sectionIdValue)?.label ?? "";
  const profileName = (profileIdValue: string | null) =>
    props.profiles.find((profile) => profile.id === profileIdValue)?.name ?? "";
  const currentDefault = () => {
    const current = sectionId();
    return current ? props.sectionDefaults?.[current] : undefined;
  };

  // Until the user changes something, follow late-loading profiles and folder defaults.
  let touched = false;
  function touch(): void {
    touched = true;
  }

  function initialize(): void {
    const initialSection = props.sectionId ?? props.sections[0]?.id ?? null;
    const stored = initialSection ? props.sectionDefaults?.[initialSection] : undefined;
    const knownProfile = (value: string | null | undefined) =>
      value && props.profiles.some((profile) => profile.id === value) ? value : null;
    setSectionId(initialSection);
    setProfileId(knownProfile(props.profileId) ?? knownProfile(stored?.profileId) ?? props.profiles[0]?.id ?? null);
    setIncludeSubsections(stored?.includeSubsections === true);
    setAutoApplyNew(stored ? stored.autoApplyNew : true);
    setOverwrite(false);
  }

  createEffect(
    () => props.open,
    (open) => {
      if (!open) return;
      touched = false;
      initialize();
      setFailure(null);
      setBusy(null);
      setPreview(EMPTY_PREVIEW);
    },
  );

  createEffect(
    () => ({
      open: props.open,
      profiles: props.profiles.map((profile) => profile.id).join("\u0000"),
      defaults: props.sectionDefaults,
      sections: props.sections.length,
    }),
    ({ open }) => {
      if (open && !touched) initialize();
    },
  );

  let previewRequest = 0;
  createEffect(
    () => ({
      open: props.open,
      section: sectionId(),
      profile: profileId(),
      includeSubsections: includeSubsections(),
      overwrite: overwrite(),
    }),
    (input) => {
      const request = ++previewRequest;
      if (!input.open || !input.section || !input.profile) {
        setPreview(EMPTY_PREVIEW);
        return;
      }
      setPreview((current) => ({ ...current, loading: true, error: null }));
      props
        .onApply({
          profileId: input.profile,
          target: { sectionId: input.section, includeSubsections: input.includeSubsections },
          overwrite: input.overwrite,
          dryRun: true,
        })
        .then(
          (result) => {
            if (request === previewRequest) setPreview({ loading: false, result, error: null });
          },
          (error: unknown) => {
            if (request === previewRequest) {
              setPreview({
                loading: false,
                result: null,
                error: errorMessage(error, t("modelProfiles.group.previewFailed")),
              });
            }
          },
        );
    },
  );

  const otherProfileCount = () =>
    preview().result?.skipped.filter((agent) => agent.reason === "has-other-profile").length ?? 0;

  function close(): void {
    if (busy()) return;
    props.onClose();
  }

  async function run(mode: "apply" | "remove"): Promise<void> {
    const section = sectionId();
    const profile = profileId();
    if (busy() || !section || (mode === "apply" && !profile)) return;
    setBusy(mode);
    setFailure(null);
    try {
      const result = await props.onApply({
        profileId: mode === "apply" ? profile : null,
        target: { sectionId: section, includeSubsections: includeSubsections() },
        overwrite: overwrite(),
        ...(mode === "apply" ? { autoApplyNew: autoApplyNew() } : {}),
      });
      const group = sectionLabel(section);
      if (mode === "apply") {
        toast.success(
          t("modelProfiles.group.applied", {
            name: profileName(profile),
            group,
            count: result.updated.length,
          }),
        );
      } else {
        toast.success(t("modelProfiles.group.removed", { group, count: result.updated.length }));
      }
      if (result.failed.length > 0) {
        toast.error(t("modelProfiles.group.someFailed", { count: result.failed.length }));
      }
      props.onApplied?.(result);
      setBusy(null);
      props.onClose();
    } catch (error) {
      setFailure(errorMessage(error, t("modelProfiles.group.applyFailed")));
      setBusy(null);
    }
  }

  return (
    <Show when={props.open}>
      <Dialog.Root
        open
        modal
        onOpenChange={(open) => {
          if (!open) close();
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay class="ui-dialog-overlay">
            <Dialog.Content
              as="section"
              class="ui-dialog-content ui-confirm-dialog model-profile-group-dialog"
              aria-describedby={`${id}-description`}
            >
              <div class="model-profile-group-main">
                <Dialog.Title as="h2" class="ui-confirm-dialog-title">
                  {t("modelProfiles.group.title")}
                </Dialog.Title>
                <Text as="p" id={`${id}-description`} variant="body-sm" tone="secondary">
                  {t("modelProfiles.group.description")}
                </Text>

                <div class="model-profile-group-body" ref={(element: HTMLDivElement) => setContent(element)}>
                  <Show
                    when={props.profiles.length > 0}
                    fallback={
                      <Text as="p" variant="body-sm" tone="muted" class="model-profile-group-empty">
                        {t("modelProfiles.group.noProfiles")}
                      </Text>
                    }
                  >
                    <div class="model-profile-field">
                      <span class="model-profile-field-label">{t("modelProfiles.group.folderLabel")}</span>
                      <Show
                        when={!fixedSection()}
                        fallback={
                          <Text as="p" variant="body" class="model-profile-group-folder">
                            {sectionLabel(sectionId())}
                          </Text>
                        }
                      >
                        <Show
                          when={props.sections.length > 0}
                          fallback={
                            <Text as="p" variant="body-sm" tone="muted">
                              {t("modelProfiles.group.noFolders")}
                            </Text>
                          }
                        >
                          <Select<string>
                            options={props.sections.map((section) => section.id)}
                            value={sectionId() ?? undefined}
                            disabled={busy() !== null}
                            onChange={(value) => {
                              if (!value) return;
                              touch();
                              setSectionId(value);
                              const stored = props.sectionDefaults?.[value];
                              setIncludeSubsections(stored?.includeSubsections === true);
                              setAutoApplyNew(stored ? stored.autoApplyNew : true);
                            }}
                            itemComponent={(item) => (
                              <SelectItem item={item.item}>{sectionLabel(item.item.rawValue)}</SelectItem>
                            )}
                          >
                            <SelectTrigger aria-label={t("modelProfiles.group.folderLabel")}>
                              <SelectValue<string>>
                                {(state) => sectionLabel(state.selectedOption() ?? sectionId())}
                              </SelectValue>
                            </SelectTrigger>
                            <SelectContent mount={content()} />
                          </Select>
                        </Show>
                      </Show>
                    </div>

                    <div class="model-profile-field">
                      <span class="model-profile-field-label">{t("modelProfiles.group.profileLabel")}</span>
                      <Select<string>
                        options={props.profiles.map((profile) => profile.id)}
                        value={profileId() ?? undefined}
                        disabled={busy() !== null}
                        onChange={(value) => {
                          if (!value) return;
                          touch();
                          setProfileId(value);
                        }}
                        itemComponent={(item) => (
                          <SelectItem item={item.item}>{profileName(item.item.rawValue)}</SelectItem>
                        )}
                      >
                        <SelectTrigger aria-label={t("modelProfiles.group.profileLabel")}>
                          <SelectValue<string>>
                            {(state) => profileName(state.selectedOption() ?? profileId())}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent mount={content()} />
                      </Select>
                    </div>

                    <Show when={currentDefault()}>
                      {(stored) => (
                        <Text as="p" variant="caption" tone="muted" class="model-profile-group-current">
                          {t("modelProfiles.group.currentDefault", {
                            name: profileName(stored().profileId) || t("agentSettings.modelProfile.missing"),
                          })}
                        </Text>
                      )}
                    </Show>

                    <div class="model-profile-group-options">
                      <label class="model-profile-group-option" for={`${id}-subsections`}>
                        <Checkbox
                          id={`${id}-subsections`}
                          checked={includeSubsections()}
                          disabled={busy() !== null}
                          onChange={(event) => {
                            touch();
                            setIncludeSubsections(event.currentTarget.checked);
                          }}
                        />
                        <span>{t("modelProfiles.group.includeSubsections")}</span>
                      </label>
                      <label class="model-profile-group-option" for={`${id}-overwrite`}>
                        <Checkbox
                          id={`${id}-overwrite`}
                          checked={overwrite()}
                          disabled={busy() !== null}
                          onChange={(event) => {
                            touch();
                            setOverwrite(event.currentTarget.checked);
                          }}
                        />
                        <span>{t("modelProfiles.group.overwrite")}</span>
                      </label>
                      <label class="model-profile-group-option" for={`${id}-auto`}>
                        <Checkbox
                          id={`${id}-auto`}
                          checked={autoApplyNew()}
                          disabled={busy() !== null}
                          onChange={(event) => {
                            touch();
                            setAutoApplyNew(event.currentTarget.checked);
                          }}
                        />
                        <span>{t("modelProfiles.group.autoApplyNew")}</span>
                      </label>
                    </div>

                    <div class="model-profile-group-preview" aria-live="polite">
                      <Show
                        when={!preview().loading}
                        fallback={
                          <Text as="p" variant="body-sm" tone="muted">
                            {t("modelProfiles.group.previewLoading")}
                          </Text>
                        }
                      >
                        <Show when={preview().error}>
                          {(message) => (
                            <Text as="p" variant="body-sm" tone="muted">
                              {message()}
                            </Text>
                          )}
                        </Show>
                        <Show when={preview().result}>
                          {(result) => (
                            <>
                              <Text as="p" variant="body-sm" data-testid="model-profile-group-preview">
                                {t("modelProfiles.group.previewUpdated", { count: result().updated.length })}
                              </Text>
                              <Show when={result().skipped.length > 0}>
                                <Text as="p" variant="caption" tone="muted">
                                  {t("modelProfiles.group.previewSkipped", { count: result().skipped.length })}
                                </Text>
                              </Show>
                              <Show when={!overwrite() && otherProfileCount() > 0}>
                                <Text as="p" variant="caption" tone="muted">
                                  {t("modelProfiles.group.previewOtherProfile", { count: otherProfileCount() })}
                                </Text>
                              </Show>
                            </>
                          )}
                        </Show>
                      </Show>
                    </div>
                  </Show>

                  <Show when={failure()}>
                    {(message) => (
                      <Alert tone="danger" report={false} role="alert">
                        <AlertIcon>
                          <TriangleAlert />
                        </AlertIcon>
                        <AlertContent>
                          <AlertDescription>{message()}</AlertDescription>
                        </AlertContent>
                      </Alert>
                    )}
                  </Show>
                </div>
              </div>

              <footer class="ui-confirm-dialog-actions model-profile-group-actions">
                <Button
                  variant="ghost"
                  type="button"
                  class="model-profile-group-remove"
                  disabled={busy() !== null || !sectionId()}
                  loading={busy() === "remove"}
                  loadingLabel={t("common.saving")}
                  onClick={() => void run("remove")}
                >
                  {t("modelProfiles.group.remove")}
                </Button>
                <Button variant="ghost" type="button" disabled={busy() !== null} onClick={close}>
                  {t("common.cancel")}
                </Button>
                <Button
                  variant="default"
                  type="button"
                  disabled={busy() !== null || !sectionId() || !profileId()}
                  loading={busy() === "apply"}
                  loadingLabel={t("common.saving")}
                  onClick={() => void run("apply")}
                >
                  {t("modelProfiles.group.apply")}
                </Button>
              </footer>
            </Dialog.Content>
          </Dialog.Overlay>
        </Dialog.Portal>
      </Dialog.Root>
    </Show>
  );
}
