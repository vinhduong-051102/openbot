import type { SessionRepositoryChoice } from "@openbot/contracts/team-protocol/session-sync-config-v1";
import type { AppTextKey } from "@openbot/i18n";
import {
  Alert,
  AlertActions,
  AlertContent,
  AlertDescription,
  Button,
  Checkbox,
  ConfirmDialog,
  CopyButton,
  Field,
  Input,
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemGroup,
  ItemTitle,
  SearchSelect,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SlidingTabs,
  Text,
} from "@openbot/ui";
import { useText } from "@openbot/ui/text";
import { createEffect, createMemo, createSignal, createUniqueId, Show, untrack } from "solid-js";
import type { createSessionSyncSetupStore, SessionSetupError } from "./session-sync-setup-store";

const SESSION_FILE_NAME = "session-sync.json";
const ERROR_TEXT = {
  failed: "settings.session.config.failed",
  missing: "settings.session.config.error.missing",
  repository: "settings.session.config.error.repository",
  public: "settings.session.config.error.public",
  empty: "settings.session.config.error.empty",
  signIn: "settings.session.config.error.signIn",
  write: "settings.session.config.error.write",
  key: "settings.session.config.error.key",
  backup: "settings.session.config.error.backup",
  network: "settings.session.config.error.network",
  keyRequired: "settings.session.config.error.keyRequired",
  keyNotSaved: "settings.session.config.error.keyNotSaved",
  tokenRequired: "settings.session.config.error.tokenRequired",
  locked: "settings.session.config.error.locked",
  storage: "settings.session.config.error.storage",
} as const satisfies Record<SessionSetupError, AppTextKey>;

export interface SessionSyncSetupProps {
  setup: ReturnType<typeof createSessionSyncSetupStore>;
  revision: number;
  stopped: boolean;
  menuMount?: Element | undefined;
}

export function SessionSyncSetup(props: SessionSyncSetupProps) {
  const { t } = useText();
  const setup = untrack(() => props.setup);
  const { state, draft } = setup;
  const [removing, setRemoving] = createSignal(false);
  const accountLabelId = `session-account-${createUniqueId()}`;
  const repositoryLabelId = `session-repository-${createUniqueId()}`;
  const repositoryValueId = `session-repository-value-${createUniqueId()}`;
  const keyStoredId = `session-key-stored-${createUniqueId()}`;
  const accountKey = createMemo(() =>
    (state.status?.accounts ?? [])
      .filter((account) => account.state === "connected")
      .map(({ userId }) => userId)
      .join(","),
  );
  const accountIds = createMemo(() => (accountKey() ? accountKey().split(",").map(Number) : []));
  const choices = createMemo(() => state.repositories?.filter(({ userId }) => userId === setup.accountId()) ?? []);
  const locked = () => state.status?.locked === true;
  const busy = () => state.busy !== null;
  const lost = () => state.status?.needsReconnect === true || (props.stopped && state.status?.hasKey === true);
  const canSave = () => !busy() && state.status?.canStore === true && (!setup.mustStoreKey() || draft.keySaved);
  const listed = () =>
    draft.mode === "github" && !locked() && !draft.manual && !state.listFailed && accountIds().length > 0;

  createEffect(
    () => props.revision,
    () => {
      untrack(() => void setup.refresh());
    },
  );
  createEffect(
    () => state.open && listed() && state.repositories === null && !state.listing,
    (wanted) => {
      if (wanted) untrack(() => void setup.loadRepositories());
    },
  );

  function login(userId: number) {
    return state.status?.accounts.find((account) => account.userId === userId)?.login ?? "";
  }
  function source() {
    const status = state.status;
    if (status?.source === "file") return t("settings.session.config.viaFile");
    if (status?.account) return t("settings.session.config.viaAccount", { login: status.account.login });
    return status?.mode === "token" ? t("settings.session.config.viaToken") : "";
  }
  function selectedRepository(): SessionRepositoryChoice | null {
    const name = draft.repository;
    if (!name) return null;
    return (
      choices().find(({ fullName }) => fullName.toLowerCase() === name.toLowerCase()) ?? {
        fullName: name,
        userId: setup.accountId() ?? 0,
        login: "",
      }
    );
  }
  function repositoryHint() {
    if (locked()) return t("settings.session.config.fixed");
    if (!listed()) return t("settings.session.config.repositoryFormat");
    return state.moreRepositories ? t("settings.session.config.moreRepositories") : undefined;
  }
  function keyHint() {
    if (draft.createdKey) return t("settings.session.config.keyOnce");
    if (locked() && state.status?.hasKey) return t("settings.session.config.fixed");
    return t(state.status?.hasKey ? "settings.session.config.saved" : "settings.session.config.keyHint");
  }
  function repositoryLabel() {
    if (state.listing) return t("common.loading");
    return draft.repository || t("settings.session.config.choose");
  }
  function toggleList() {
    if (listed()) setup.change({ manual: true });
    else {
      setup.change({ manual: false });
      void setup.loadRepositories();
    }
  }
  async function removeFile() {
    await setup.removeFile();
    setRemoving(false);
  }

  return (
    <>
      <Show when={lost()}>
        <Alert role="alert" tone="warning" report={false}>
          <AlertContent>
            <AlertDescription>{t("settings.session.config.lost")}</AlertDescription>
          </AlertContent>
          <Show when={!state.open}>
            <AlertActions>
              <Button
                type="button"
                size="sm"
                variant="outline"
                loading={state.busy === "reconnect"}
                loadingLabel={t("common.loading")}
                onClick={() => void setup.reconnect()}
              >
                {t("settings.session.config.reconnect")}
              </Button>
            </AlertActions>
          </Show>
        </Alert>
      </Show>
      <Show when={state.status}>
        <Alert tone="warning" report={false}>
          <AlertContent>
            <AlertDescription>
              <Show when={state.status?.agentAccess}>{t("settings.session.config.agentsReach")} </Show>
              {t("settings.session.config.agents")}
            </AlertDescription>
          </AlertContent>
        </Alert>
      </Show>
      <ItemGroup class="settings-modal-card" aria-busy={busy() ? "true" : undefined}>
        <Item class="session-sync-row">
          <ItemContent>
            <ItemTitle>{t("settings.session.config.title")}</ItemTitle>
            <Show when={!state.open && state.status?.repository}>
              {(repository) => <ItemDescription>{repository()}</ItemDescription>}
            </Show>
            <Show when={source()}>{(text) => <ItemDescription>{text()}</ItemDescription>}</Show>
          </ItemContent>
          <Show when={state.status && !state.open}>
            <ItemActions>
              <Button type="button" size="sm" variant="outline" disabled={busy()} onClick={() => setup.edit()}>
                {t("common.edit")}
              </Button>
            </ItemActions>
          </Show>
        </Item>
        <Show when={state.open}>
          <SlidingTabs.Root
            class="session-sync-form"
            value={draft.mode}
            disabled={busy()}
            onChange={(value) => {
              if ((value === "github" || value === "token") && value !== draft.mode) setup.change({ mode: value });
            }}
          >
            <SlidingTabs.List aria-label={t("settings.session.config.title")}>
              <SlidingTabs.Trigger value="github">{t("settings.session.config.account")}</SlidingTabs.Trigger>
              <SlidingTabs.Trigger value="token">{t("settings.session.config.token")}</SlidingTabs.Trigger>
            </SlidingTabs.List>
            <SlidingTabs.Panel value={draft.mode} class="session-sync-fields">
              <Show when={draft.mode === "github" && accountIds().length === 0}>
                <Text variant="caption" role="status">
                  {t("settings.session.config.noAccount")}
                </Text>
              </Show>
              <Show when={draft.mode === "github" && accountIds().length > 1}>
                <Field label={<span id={accountLabelId}>{t("settings.session.config.account")}</span>}>
                  <Select<number>
                    options={accountIds()}
                    value={setup.accountId()}
                    disabled={busy()}
                    onChange={(userId) => {
                      if (userId === null || userId === setup.accountId()) return;
                      setup.change(locked() ? { userId } : { userId, repository: "" });
                    }}
                    itemComponent={(item) => <SelectItem item={item.item}>{login(item.item.rawValue)}</SelectItem>}
                  >
                    <SelectTrigger aria-labelledby={accountLabelId}>
                      <SelectValue<number>>{() => login(setup.accountId() ?? 0)}</SelectValue>
                    </SelectTrigger>
                    <SelectContent mount={props.menuMount} />
                  </Select>
                </Field>
              </Show>
              <Show when={draft.mode === "token"}>
                <Field
                  label={t("settings.session.config.token")}
                  description={t(
                    state.status?.hasToken ? "settings.session.config.saved" : "settings.session.config.tokenHint",
                  )}
                >
                  <Input
                    type="password"
                    autocomplete="off"
                    spellcheck={false}
                    value={draft.token}
                    disabled={busy()}
                    onValueChange={(token) => setup.change({ token })}
                  />
                </Field>
              </Show>
              <Field
                label={<span id={repositoryLabelId}>{t("settings.session.config.repository")}</span>}
                description={repositoryHint()}
              >
                <div class="session-sync-input-row">
                  <Show
                    when={listed()}
                    fallback={
                      <Input
                        aria-labelledby={repositoryLabelId}
                        autocomplete="off"
                        spellcheck={false}
                        value={draft.repository}
                        disabled={busy() || locked()}
                        onValueChange={(repository) => setup.change({ repository })}
                      />
                    }
                  >
                    <SearchSelect<SessionRepositoryChoice>
                      options={choices()}
                      value={selectedRepository()}
                      label={(choice) => choice.fullName}
                      optionValue={(choice) => choice.fullName}
                      disabled={busy() || state.listing}
                      mount={props.menuMount}
                      aria-labelledby={`${repositoryLabelId} ${repositoryValueId}`}
                      onChange={({ fullName }) => {
                        if (fullName !== draft.repository) setup.change({ repository: fullName });
                      }}
                    >
                      <span id={repositoryValueId} class="ui-select-value">
                        {repositoryLabel()}
                      </span>
                    </SearchSelect>
                  </Show>
                  <Show when={draft.mode === "github" && !locked() && accountIds().length > 0}>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={busy() || state.listing}
                      onClick={toggleList}
                    >
                      {t(listed() ? "settings.session.config.enterName" : "settings.session.config.showList")}
                    </Button>
                  </Show>
                </div>
              </Field>
              <Field label={t("settings.session.config.key")} description={keyHint()}>
                <div class="session-sync-input-row">
                  <Show
                    when={draft.createdKey}
                    fallback={
                      <Input
                        type="password"
                        autocomplete="off"
                        spellcheck={false}
                        value={draft.recoveryKey}
                        disabled={busy() || (locked() && state.status?.hasKey === true)}
                        onValueChange={(recoveryKey) => setup.typeKey(recoveryKey)}
                      />
                    }
                  >
                    <code class="session-sync-key">{draft.recoveryKey}</code>
                    <CopyButton value={draft.recoveryKey} iconOnly />
                  </Show>
                  <Show when={!locked()}>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={busy()}
                      onClick={() => (draft.createdKey ? setup.dropKey() : setup.createKey())}
                    >
                      {t(draft.createdKey ? "common.cancel" : "settings.session.config.createKey")}
                    </Button>
                  </Show>
                </div>
              </Field>
              <Show when={setup.mustStoreKey()}>
                <label class="session-sync-confirm" for={keyStoredId}>
                  <Checkbox
                    id={keyStoredId}
                    checked={draft.keySaved}
                    disabled={busy()}
                    onChange={(event) => setup.confirmKey(event.currentTarget.checked)}
                  />
                  <span>{t("settings.session.config.keyStored")}</span>
                </label>
              </Show>
              <div class="session-sync-actions">
                <Show when={state.status?.hasKey}>
                  <Button type="button" size="sm" variant="ghost" disabled={busy()} onClick={() => setup.cancel()}>
                    {t("common.cancel")}
                  </Button>
                </Show>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={busy()}
                  loading={state.busy === "check"}
                  loadingLabel={t("common.loading")}
                  onClick={() => void setup.check()}
                >
                  {t("settings.session.config.check")}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={!canSave()}
                  loading={state.busy === "save"}
                  loadingLabel={t("common.saving")}
                  onClick={() => void setup.save()}
                >
                  {t("common.save")}
                </Button>
              </div>
            </SlidingTabs.Panel>
          </SlidingTabs.Root>
        </Show>
        <Show when={state.status?.source === "screen" && state.status.oldFile}>
          <Item class="session-sync-row">
            <ItemContent>
              <ItemTitle>{SESSION_FILE_NAME}</ItemTitle>
              <ItemDescription>{t("settings.session.config.oldFile")}</ItemDescription>
            </ItemContent>
            <ItemActions>
              <Button type="button" size="sm" variant="outline" disabled={busy()} onClick={() => setRemoving(true)}>
                {t("settings.session.config.removeFile")}
              </Button>
            </ItemActions>
          </Item>
        </Show>
      </ItemGroup>
      <Show when={state.error}>
        {(error) => (
          <Alert role="alert" tone="danger" report={false}>
            <AlertContent>
              <AlertDescription>{t(ERROR_TEXT[error()])}</AlertDescription>
            </AlertContent>
            <Show when={!state.status}>
              <AlertActions>
                <Button type="button" size="sm" variant="outline" onClick={() => void setup.refresh()}>
                  {t("common.tryAgain")}
                </Button>
              </AlertActions>
            </Show>
          </Alert>
        )}
      </Show>
      <Show when={!state.error && state.hasBackup !== null}>
        <Alert role="status" tone="success" report={false}>
          <AlertContent>
            <AlertDescription>
              {t(state.hasBackup ? "settings.session.config.hasBackup" : "settings.session.config.noBackup")}
            </AlertDescription>
          </AlertContent>
        </Alert>
      </Show>
      <Show when={state.status?.canStore === false && state.error !== "storage"}>
        <Alert role="alert" tone="danger" report={false}>
          <AlertContent>
            <AlertDescription>{t("settings.session.config.error.storage")}</AlertDescription>
          </AlertContent>
        </Alert>
      </Show>
      <ConfirmDialog
        open={removing()}
        title={t("settings.session.config.removeTitle")}
        description={t("settings.session.config.removeBody")}
        confirmLabel={t("settings.session.config.removeFile")}
        pending={state.busy === "removeFile"}
        onCancel={() => setRemoving(false)}
        onConfirm={removeFile}
      />
    </>
  );
}
