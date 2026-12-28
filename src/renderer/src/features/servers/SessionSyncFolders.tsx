import type {
  SessionFoldersRequest,
  SessionFoldersResult,
} from "@openbot/contracts/team-protocol/session-sync-folders-v1";
import { Button, Item, ItemActions, ItemContent, ItemDescription, ItemTitle, Switch } from "@openbot/ui";
import { useText } from "@openbot/ui/text";
import { createStore, For, onSettled, Show } from "solid-js";
import type { ServerTransferCalls } from "./server-transfer-store";

export function SessionSyncFolders(props: {
  serverId: string;
  calls: Pick<ServerTransferCalls, "sessionFolders">;
  disabled?: boolean | undefined;
}) {
  const { t, format, sourceText } = useText();
  const [state, set] = createStore<{ result: SessionFoldersResult | null; pending: boolean; failed: boolean }>({
    result: null,
    pending: false,
    failed: false,
  });
  async function run(input: SessionFoldersRequest) {
    if (state.pending) return;
    set((s) => {
      s.pending = true;
      s.failed = false;
    });
    try {
      const result = await props.calls.sessionFolders(input, props.serverId);
      set((s) => {
        s.result = result;
      });
    } catch {
      set((s) => {
        s.failed = true;
      });
    } finally {
      set((s) => {
        s.pending = false;
      });
    }
  }
  onSettled(() => {
    void run({ action: "list" });
  });
  const problem = () => {
    if (state.failed) return t("settings.session.folders.failed");
    return state.result?.error ? sourceText(state.result.error) : null;
  };
  const sizes = () => (state.result && !state.result.error ? state.result : null);
  return (
    <>
      <Item aria-busy={state.pending ? "true" : undefined}>
        <ItemContent>
          <ItemTitle>{t("settings.session.folders.title")}</ItemTitle>
          <ItemDescription>{t("settings.session.folders.description")}</ItemDescription>
          <ItemContent role="status">
            <Show when={state.pending}>
              <ItemDescription>{t("settings.session.folders.working")}</ItemDescription>
            </Show>
            <Show when={problem()}>{(text) => <ItemDescription>{text()}</ItemDescription>}</Show>
            <Show when={sizes()}>
              {(result) => (
                <>
                  <ItemDescription>
                    {t("settings.session.folders.estimate", {
                      size: format.fileSize(result().bytes),
                      limit: format.fileSize(result().limit),
                    })}
                  </ItemDescription>
                  <Show when={result().bytes > result().limit}>
                    <ItemDescription>{t("settings.session.folders.over")}</ItemDescription>
                  </Show>
                </>
              )}
            </Show>
          </ItemContent>
        </ItemContent>
        <ItemActions>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={state.pending}
            onClick={() => void run({ action: "list" })}
          >
            {t("settings.session.folders.refresh")}
          </Button>
        </ItemActions>
      </Item>
      <For each={sizes()?.folders ?? []} keyed={(folder) => folder.id}>
        {(folder) => (
          <Item>
            <ItemContent>
              <ItemTitle>{`${folder().owner} / ${folder().name}`}</ItemTitle>
              <ItemDescription>
                {t("settings.session.folders.size", {
                  size: format.fileSize(folder().bytes),
                  count: folder().files,
                })}
              </ItemDescription>
            </ItemContent>
            <ItemActions>
              <Switch
                checked={!folder().excluded}
                disabled={props.disabled || state.pending}
                aria-label={t("settings.session.folders.sync", { name: `${folder().owner} / ${folder().name}` })}
                onChange={(synced: boolean) => void run({ action: "set", id: folder().id, excluded: !synced })}
              />
            </ItemActions>
          </Item>
        )}
      </For>
      <Show when={sizes()?.moreFolders}>
        {(count) => (
          <Item>
            <ItemContent>
              <ItemDescription>{t("settings.session.folders.more", { count: count() })}</ItemDescription>
            </ItemContent>
          </Item>
        )}
      </Show>
    </>
  );
}
