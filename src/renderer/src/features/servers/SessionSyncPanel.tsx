import {
  parseSessionRequest,
  type SessionRequest,
  type SessionStatus,
} from "@openbot/contracts/team-protocol/session-sync-v1";
import { Button, Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@openbot/ui";
import { useText } from "@openbot/ui/text";
import { createStore, For, onSettled, Show, untrack } from "solid-js";
import { SessionSyncFolders } from "./SessionSyncFolders";
import { SessionSyncSetup } from "./SessionSyncSetup";
import type { ServerTransferCalls } from "./server-transfer-store";

import { createSessionSyncSetupStore } from "./session-sync-setup-store";

const ACTION_KEYS = {
  list: "settings.session.list",
  start: "settings.session.start",
  preview: "settings.session.preview",
  save: "settings.session.save",
  handoff: "settings.session.handoff",
  restore: "settings.session.restore",
  auto: "settings.session.auto",
  pauseAuto: "settings.session.pauseAuto",
  resume: "settings.session.resume",
  accept: "settings.session.accept",
  fresh: "settings.session.fresh",
} as const satisfies Record<Exclude<SessionRequest["action"], "status">, string>;

const PHASE_KEYS = {
  off: "settings.session.phase.off",
  active: "settings.session.phase.active",
  standby: "settings.session.phase.standby",
  review: "settings.session.phase.review",
  sending: "settings.session.phase.sending",
  receiving: "settings.session.phase.receiving",
  failed: "settings.session.phase.failed",
  restart: "settings.session.phase.restart",
} as const satisfies Record<SessionStatus["phase"], string>;

const ERROR_KEYS = {
  network: "settings.session.error.network",
  private: "settings.session.error.private",
  busy: "settings.session.error.busy",
  conflict: "settings.session.error.conflict",
  integrity: "settings.session.error.integrity",
  limit: "settings.session.error.limit",
  incomplete: "settings.session.error.incomplete",
  changed: "settings.session.error.changed",
  local: "settings.session.error.local",
  config: "settings.session.error.config",
} as const satisfies Record<NonNullable<SessionStatus["error"]>, string>;

export function SessionSyncPanel(props: {
  serverId: string;
  calls: Pick<ServerTransferCalls, "session" | "sessionConfig" | "sessionFolders">;
  config?: boolean | undefined;
  folders?: boolean | undefined;
  menuMount?: Element | undefined;
}) {
  const { t, sourceText } = useText();
  const [state, set] = createStore<{
    status: SessionStatus | null;
    busy: boolean;
    failed: boolean;
    confirm: SessionRequest | null;
    revision: number;
  }>({ status: null, busy: false, failed: false, confirm: null, revision: 0 });
  const setup = createSessionSyncSetupStore({
    serverId: untrack(() => props.serverId),
    calls: untrack(() => props.calls),
    onSaved: applySaved,
  });
  const stopped = () =>
    !!props.config && (setup.state.status?.needsReconnect === true || state.status?.error === "config");
  let pending = false;
  let saved = false;
  async function run(input: SessionRequest) {
    if (pending) return;
    pending = true;
    set((s) => {
      s.busy = input.action !== "status";
      s.failed = false;
      s.confirm = null;
    });
    try {
      const status = await props.calls.session(parseSessionRequest(input), props.serverId);
      set((s) => {
        s.status = status;
      });
    } catch {
      set((s) => {
        s.failed = true;
      });
    } finally {
      pending = false;
      set((s) => {
        s.busy = false;
        s.revision += 1;
      });
      if (saved) applySaved();
    }
  }
  function applySaved() {
    saved = pending;
    if (!pending) void run({ action: "list" });
  }
  function errorCode() {
    if (state.failed) return "network";
    const error = state.status?.error ?? null;
    return props.config && error === "config" ? null : error;
  }
  onSettled(() => {
    void run({ action: "status" });
    const timer = setInterval(() => {
      if (!state.confirm && !pending) void run({ action: "status" });
    }, 20000);
    return () => clearInterval(timer);
  });
  function label(name: SessionRequest["action"]) {
    return name === "status" ? null : t(ACTION_KEYS[name]);
  }
  function action(
    input: Exclude<SessionRequest, { action: "preview" | "restore" }>["action"] | "restore" | "preview",
    id?: string,
  ) {
    if (input === "status") return null;
    const request: SessionRequest =
      input === "preview" || input === "restore" ? { action: input, id: id ?? "" } : { action: input };
    return (
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={state.busy || !!state.confirm}
        onClick={() => {
          if (["fresh", "handoff", "start", "restore", "accept", "resume"].includes(input))
            set((s) => {
              s.confirm = request;
            });
          else void run(request);
        }}
      >
        {t(ACTION_KEYS[input])}
      </Button>
    );
  }
  return (
    <section class="instance-transfer" aria-busy={state.busy ? "true" : undefined}>
      <ItemGroup class="settings-modal-card">
        <Item>
          <ItemContent>
            <ItemTitle>{t("settings.session.title")}</ItemTitle>
            <ItemDescription>
              {state.status?.repository || t(props.config ? "settings.session.config.setup" : "settings.session.setup")}
            </ItemDescription>
            <Show when={state.status}>
              {(status) => (
                <>
                  <Show when={!stopped() || status().phase === "off"}>
                    <ItemDescription>{t(PHASE_KEYS[status().phase])}</ItemDescription>
                  </Show>
                  <Show when={status().lastSaved}>
                    {(saved) => (
                      <ItemDescription>
                        {t("settings.session.saved", { date: new Date(saved()).toLocaleString() })}
                      </ItemDescription>
                    )}
                  </Show>
                  <Show when={status().phase === "standby" && status().lastSaved && !status().error}>
                    <ItemDescription>{t("settings.session.released")}</ItemDescription>
                  </Show>
                  <Show when={status().locked}>
                    <ItemDescription>{t("settings.session.locked")}</ItemDescription>
                  </Show>
                  <Show when={!stopped() && status().phase === "active" && status().automatic}>
                    <ItemDescription>{t("settings.session.automatic")}</ItemDescription>
                  </Show>
                  <Show when={status().phase === "off" && status().repository}>
                    <ItemDescription>{t("settings.session.scope")}</ItemDescription>
                  </Show>
                </>
              )}
            </Show>
            <div role="status">
              <Show when={state.busy}>{t("settings.session.working")}</Show>
              <Show when={errorCode()}>{(error) => <ItemDescription>{t(ERROR_KEYS[error()])}</ItemDescription>}</Show>
            </div>
          </ItemContent>
          <Show when={!stopped() && (!props.config || state.status?.repository)}>
            <ItemActions>{action("list")}</ItemActions>
          </Show>
        </Item>
        <Show when={!stopped() && state.status}>
          {(status) => (
            <>
              <Show when={status().repository && !status().locked}>
                <Show
                  when={
                    (status().phase === "off" || status().phase === "standby") &&
                    status().occupied &&
                    !status().versions.length
                  }
                >
                  <Item>
                    <ItemActions>{action("start")}</ItemActions>
                  </Item>
                </Show>
                <Show when={status().phase === "active"}>
                  <Item>
                    <ItemActions>
                      {action("save")}
                      {action(status().automatic ? "pauseAuto" : "auto")}
                      {action("handoff")}
                    </ItemActions>
                  </Item>
                </Show>
                <Show when={status().phase === "sending"}>
                  <Item>
                    <ItemActions>
                      {action("resume")}
                      {action("handoff")}
                    </ItemActions>
                  </Item>
                </Show>
              </Show>
              <Show when={status().warnings.length > 0}>
                <Item>
                  <ItemContent>
                    <ItemTitle>{t("settings.session.check")}</ItemTitle>
                    <For each={status().warnings}>
                      {(warning) => <ItemDescription>{sourceText(warning)}</ItemDescription>}
                    </For>
                  </ItemContent>
                </Item>
              </Show>
              <Show
                when={
                  props.folders &&
                  status().repository &&
                  ["off", "active", "standby", "sending", "failed"].includes(status().phase)
                }
              >
                <SessionSyncFolders serverId={props.serverId} calls={props.calls} disabled={state.busy} />
              </Show>
              <Show when={status().phase === "review"}>
                <Item>
                  <ItemActions>{action("accept")}</ItemActions>
                </Item>
              </Show>
              <Show
                when={
                  status().preview && !status().locked && !["active", "sending", "restart"].includes(status().phase)
                }
              >
                <Item>
                  <ItemContent>
                    <ItemTitle>{t("settings.session.verified")}</ItemTitle>
                    <Show when={status().versions.find((v) => v.id === status().preview)}>
                      {(v) => <ItemDescription>{new Date(v().date).toLocaleString()}</ItemDescription>}
                    </Show>
                    <Show when={status().occupied}>
                      <ItemDescription>{t("settings.session.occupied")}</ItemDescription>
                    </Show>
                  </ItemContent>
                  <ItemActions>
                    {status().occupied ? action("fresh") : action("restore", status().preview ?? "")}
                  </ItemActions>
                </Item>
              </Show>
              <Show when={state.confirm}>
                {(confirm) => (
                  <Item>
                    <ItemContent>
                      <ItemTitle>{t("settings.session.confirm")}</ItemTitle>
                      <ItemDescription>{label(confirm().action)}</ItemDescription>
                    </ItemContent>
                    <ItemActions>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() =>
                          set((s) => {
                            s.confirm = null;
                          })
                        }
                      >
                        {t("settings.session.cancel")}
                      </Button>
                      <Button type="button" onClick={() => void run(confirm())}>
                        {t("settings.session.confirm")}
                      </Button>
                    </ItemActions>
                  </Item>
                )}
              </Show>
              <Show when={status().versions[0]}>
                {(v) => (
                  <Item>
                    <ItemContent>
                      <ItemTitle>{new Date(v().date).toLocaleString()}</ItemTitle>
                      <ItemDescription>
                        {t("settings.session.counts", {
                          agents: v().agents,
                          channels: v().channels,
                          profiles: v().profiles,
                          size: (v().bytes / 1048576).toFixed(2),
                        })}
                      </ItemDescription>
                    </ItemContent>
                    <Show when={!["review", "active", "sending", "restart"].includes(status().phase)}>
                      <ItemActions>{action("preview", v().id)}</ItemActions>
                    </Show>
                  </Item>
                )}
              </Show>
            </>
          )}
        </Show>
      </ItemGroup>
      <Show when={props.config}>
        <SessionSyncSetup
          setup={setup}
          revision={state.revision}
          stopped={state.status?.error === "config"}
          menuMount={props.menuMount}
        />
      </Show>
    </section>
  );
}
