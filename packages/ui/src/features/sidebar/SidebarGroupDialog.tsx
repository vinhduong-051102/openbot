import { INPUT_LIMITS } from "@openbot/contracts/input-limits";
import {
  Alert,
  AlertContent,
  AlertDescription,
  AlertIcon,
  Badge,
  Button,
  Check,
  Checkbox,
  Dialog,
  Input,
  TriangleAlert,
} from "@openbot/ui";
import { Dynamic } from "@solidjs/web";
import { createEffect, createMemo, createSignal, createUniqueId, For, Show } from "solid-js";
import { useText } from "../../text";
import { AgentAvatar } from "../agents/AgentAvatar";
import { ChannelAvatar } from "../channels/ChannelAvatar";
import { useSidebarScope } from "./sidebar-scope";
import {
  SIDEBAR_SECTION_COLOR_LABEL,
  SIDEBAR_SECTION_COLORS,
  SIDEBAR_SECTION_ICON_COMPONENTS,
  SIDEBAR_SECTION_ICON_LABEL,
  SIDEBAR_SECTION_ICONS,
  type SidebarSectionColor,
  type SidebarSectionIcon,
  sidebarSectionColorToken,
} from "./sidebar-section-styles";

type MemberFilter = "all" | "unassigned" | "selected";

interface GroupableChat {
  id: string;
  kind: "agent" | "channel";
  name: string;
  role: string;
  sectionId: string | null;
}

export function SidebarGroupDialog() {
  const { customSectionById, pending, closeGroupDialog, saveGroupDialog, props, sectionLabel } = useSidebarScope();
  const { t } = useText();
  const id = `sidebar-group-${createUniqueId()}`;
  const dialogState = () => pending.groupDialog;
  const isEdit = () => dialogState()?.mode === "edit";
  const editSectionId = () => {
    const state = dialogState();
    return state?.mode === "edit" ? state.sectionId : null;
  };

  const [name, setName] = createSignal("");
  const [color, setColor] = createSignal<SidebarSectionColor | null>(null);
  const [icon, setIcon] = createSignal<SidebarSectionIcon>("folder");
  const [selectedIds, setSelectedIds] = createSignal<ReadonlySet<string>>(new Set());
  const [query, setQuery] = createSignal("");
  const [filter, setFilter] = createSignal<MemberFilter>("all");
  const [localError, setLocalError] = createSignal<string | null>(null);

  let nameInput: HTMLInputElement | undefined;

  const hiddenAgentIds = createMemo(() => new Set((props.userHiddenAgents ?? []).map((entry) => entry.agentId)));

  const allChats = createMemo<GroupableChat[]>(() => {
    const sections = customSectionById();
    const resolveSection = (chatId: string): string | null => {
      const assigned = props.layout.agentAssignments[chatId];
      return assigned && sections.has(assigned) ? assigned : null;
    };
    const agents: GroupableChat[] = props.agents
      .filter((agent) => !hiddenAgentIds().has(agent.id))
      .map((agent) => ({
        id: agent.id,
        kind: "agent",
        name: agent.name,
        role: agent.title.trim(),
        sectionId: resolveSection(agent.id),
      }));
    const channels: GroupableChat[] = (props.channels ?? [])
      .filter((channel) => !channel.archived)
      .map((channel) => ({
        id: channel.id,
        kind: "channel",
        name: channel.name,
        role: channel.title.trim(),
        sectionId: resolveSection(channel.id),
      }));
    return [...agents, ...channels];
  });

  const agentById = createMemo(() => new Map(props.agents.map((agent) => [agent.id, agent])));
  const channelById = createMemo(() => new Map((props.channels ?? []).map((channel) => [channel.id, channel])));

  createEffect(dialogState, (state) => {
    if (!state) return;
    setQuery("");
    setFilter("all");
    setLocalError(null);
    if (state.mode === "edit") {
      const section = customSectionById().get(state.sectionId);
      const style = props.sectionStyles?.[state.sectionId];
      setName(section?.name ?? "");
      setColor(style?.color ?? null);
      setIcon(style?.icon ?? "folder");
      const currentMembers = allChats()
        .filter((chat) => chat.sectionId === state.sectionId)
        .map((chat) => chat.id);
      setSelectedIds(new Set(currentMembers));
    } else {
      setName("");
      setColor(null);
      setIcon("folder");
      setSelectedIds(new Set(state.initialChatIds));
    }
  });

  const visibleChats = createMemo(() => {
    const text = query().trim().toLocaleLowerCase();
    const activeFilter = filter();
    const selected = selectedIds();
    const editingId = editSectionId();
    return allChats().filter((chat) => {
      if (activeFilter === "selected" && !selected.has(chat.id)) return false;
      if (activeFilter === "unassigned" && chat.sectionId !== null && chat.sectionId !== editingId) return false;
      if (!text) return true;
      return chat.name.toLocaleLowerCase().includes(text) || chat.role.toLocaleLowerCase().includes(text);
    });
  });

  const selectedCount = () => selectedIds().size;
  const saving = () => dialogState()?.saving === true;
  const error = () => localError() ?? dialogState()?.error ?? null;

  function toggleChat(chatId: string): void {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (next.has(chatId)) next.delete(chatId);
      else next.add(chatId);
      return next;
    });
  }

  function selectAllVisible(): void {
    setSelectedIds((current) => {
      const next = new Set(current);
      for (const chat of visibleChats()) next.add(chat.id);
      return next;
    });
  }

  function clearSelection(): void {
    setSelectedIds(new Set<string>());
  }

  async function submit(): Promise<void> {
    if (saving()) return;
    const trimmed = name().trim();
    if (!trimmed) {
      setLocalError(t("sidebar.section.nameRequired"));
      nameInput?.focus();
      return;
    }
    const editingId = editSectionId();
    const duplicate = props.layout.sections.some(
      (section) => section.name.toLocaleLowerCase() === trimmed.toLocaleLowerCase() && section.id !== editingId,
    );
    if (duplicate) {
      setLocalError(t("sidebar.section.nameUnique"));
      nameInput?.focus();
      return;
    }
    setLocalError(null);
    await saveGroupDialog({
      name: trimmed,
      color: color(),
      icon: icon() === "folder" ? null : icon(),
      chatIds: [...selectedIds()],
    });
  }

  const previewIcon = () => SIDEBAR_SECTION_ICON_COMPONENTS[icon()];

  return (
    <Show when={dialogState()}>
      <Dialog.Root
        open
        modal
        onOpenChange={(open) => {
          if (!open && !saving()) closeGroupDialog();
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay class="ui-dialog-overlay">
            <Dialog.Content
              as="section"
              class="ui-dialog-content ui-confirm-dialog sidebar-group-dialog"
              onOpenAutoFocus={(event) => {
                event.preventDefault();
                nameInput?.focus();
                if (isEdit()) nameInput?.select();
              }}
            >
              <div class="sidebar-group-dialog-header">
                <span
                  class="sidebar-group-dialog-preview"
                  data-group-color={sidebarSectionColorToken(color())}
                  aria-hidden="true"
                >
                  <Dynamic component={previewIcon()} class="size-4" aria-hidden="true" />
                </span>
                <Dialog.Title as="h2" class="ui-confirm-dialog-title">
                  {isEdit() ? t("sidebar.group.dialog.editTitle") : t("sidebar.group.dialog.createTitle")}
                </Dialog.Title>
              </div>

              <div class="sidebar-group-dialog-body">
                <div class="sidebar-group-field">
                  <label class="sidebar-group-field-label" for={`${id}-name`}>
                    {t("sidebar.group.dialog.nameLabel")}
                  </label>
                  <Input
                    ref={(element: HTMLInputElement) => {
                      nameInput = element;
                    }}
                    id={`${id}-name`}
                    value={name()}
                    maxlength={INPUT_LIMITS.sidebarSectionName}
                    placeholder={t("sidebar.group.dialog.namePlaceholder")}
                    disabled={saving()}
                    aria-invalid={error() ? "true" : undefined}
                    onValueChange={(value) => {
                      setName(value);
                      setLocalError(null);
                    }}
                    onKeyDown={(event) => {
                      if (event.isComposing || event.keyCode === 229) return;
                      if (event.key === "Enter") {
                        event.preventDefault();
                        void submit();
                      }
                    }}
                  />
                </div>

                <div class="sidebar-group-field">
                  <span class="sidebar-group-field-label">{t("sidebar.group.dialog.colorLabel")}</span>
                  <div
                    class="sidebar-group-swatches"
                    role="radiogroup"
                    aria-label={t("sidebar.group.dialog.colorLabel")}
                  >
                    <Button
                      type="button"
                      variant="ghost"
                      class={["sidebar-group-swatch sidebar-group-swatch-default", { "is-selected": color() === null }]}
                      role="radio"
                      aria-checked={color() === null ? "true" : "false"}
                      aria-label={t("sidebar.group.dialog.colorDefault")}
                      title={t("sidebar.group.dialog.colorDefault")}
                      disabled={saving()}
                      onClick={() => setColor(null)}
                    >
                      <Show when={color() === null}>
                        <Check class="size-3.5" aria-hidden="true" />
                      </Show>
                    </Button>
                    <For each={SIDEBAR_SECTION_COLORS}>
                      {(option) => (
                        <Button
                          type="button"
                          variant="ghost"
                          class={["sidebar-group-swatch", { "is-selected": color() === option }]}
                          data-group-color={sidebarSectionColorToken(option)}
                          role="radio"
                          aria-checked={color() === option ? "true" : "false"}
                          aria-label={t(SIDEBAR_SECTION_COLOR_LABEL[option])}
                          title={t(SIDEBAR_SECTION_COLOR_LABEL[option])}
                          disabled={saving()}
                          onClick={() => setColor(option)}
                        >
                          <Show when={color() === option}>
                            <Check class="size-3.5" aria-hidden="true" />
                          </Show>
                        </Button>
                      )}
                    </For>
                  </div>
                </div>

                <div class="sidebar-group-field">
                  <span class="sidebar-group-field-label">{t("sidebar.group.dialog.iconLabel")}</span>
                  <div class="sidebar-group-icons" role="radiogroup" aria-label={t("sidebar.group.dialog.iconLabel")}>
                    <For each={SIDEBAR_SECTION_ICONS}>
                      {(option) => (
                        <Button
                          type="button"
                          variant="ghost"
                          class={["sidebar-group-icon-option", { "is-selected": icon() === option }]}
                          data-group-color={icon() === option ? sidebarSectionColorToken(color()) : undefined}
                          role="radio"
                          aria-checked={icon() === option ? "true" : "false"}
                          aria-label={t(SIDEBAR_SECTION_ICON_LABEL[option])}
                          title={t(SIDEBAR_SECTION_ICON_LABEL[option])}
                          disabled={saving()}
                          onClick={() => setIcon(option)}
                        >
                          <Dynamic
                            component={SIDEBAR_SECTION_ICON_COMPONENTS[option]}
                            class="size-4"
                            aria-hidden="true"
                          />
                        </Button>
                      )}
                    </For>
                  </div>
                </div>

                <div class="sidebar-group-field sidebar-group-members-field">
                  <div class="sidebar-group-members-header">
                    <span class="sidebar-group-field-label">{t("sidebar.group.dialog.membersLabel")}</span>
                    <span class="sidebar-group-members-count">
                      {t("sidebar.group.dialog.membersCount", { count: selectedCount() })}
                    </span>
                  </div>

                  <div class="sidebar-group-members-toolbar">
                    <Input
                      type="search"
                      value={query()}
                      placeholder={t("sidebar.group.dialog.searchPlaceholder")}
                      aria-label={t("sidebar.group.dialog.searchPlaceholder")}
                      disabled={saving()}
                      onValueChange={setQuery}
                    />
                    <div class="sidebar-group-filter-row">
                      <div class="sidebar-group-filter-pills">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          class={["sidebar-group-filter-pill", { "is-active": filter() === "all" }]}
                          onClick={() => setFilter("all")}
                        >
                          {t("sidebar.group.dialog.filterAll")}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          class={["sidebar-group-filter-pill", { "is-active": filter() === "unassigned" }]}
                          onClick={() => setFilter("unassigned")}
                        >
                          {t("sidebar.group.dialog.filterUnassigned")}
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          class={["sidebar-group-filter-pill", { "is-active": filter() === "selected" }]}
                          onClick={() => setFilter("selected")}
                        >
                          {t("sidebar.group.dialog.filterSelected")}
                        </Button>
                      </div>
                      <div class="sidebar-group-bulk-actions">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          class="sidebar-group-bulk-btn"
                          disabled={saving() || visibleChats().length === 0}
                          onClick={selectAllVisible}
                        >
                          {t("sidebar.group.dialog.selectAll")}
                        </Button>
                        <Show when={selectedCount() > 0}>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            class="sidebar-group-bulk-btn"
                            disabled={saving()}
                            onClick={clearSelection}
                          >
                            {t("sidebar.group.dialog.clearSelection")}
                          </Button>
                        </Show>
                      </div>
                    </div>
                  </div>

                  <ul class="sidebar-group-member-list" aria-label={t("sidebar.group.dialog.membersLabel")}>
                    <For
                      each={visibleChats()}
                      fallback={<li class="sidebar-group-member-empty">{t("sidebar.group.dialog.empty")}</li>}
                    >
                      {(chat) => {
                        const checked = () => selectedIds().has(chat.id);
                        const otherSection = () =>
                          chat.sectionId && chat.sectionId !== editSectionId() ? sectionLabel(chat.sectionId) : null;
                        const agent = () => (chat.kind === "agent" ? agentById().get(chat.id) : undefined);
                        const channel = () => (chat.kind === "channel" ? channelById().get(chat.id) : undefined);
                        return (
                          <li>
                            <label
                              class={["sidebar-group-member-row", { "is-checked": checked() }]}
                              for={`${id}-member-${chat.id}`}
                            >
                              <Checkbox
                                id={`${id}-member-${chat.id}`}
                                checked={checked()}
                                disabled={saving()}
                                onChange={() => toggleChat(chat.id)}
                              />
                              <span class="sidebar-group-member-avatar" aria-hidden="true">
                                <Show when={agent()}>{(item) => <AgentAvatar agent={item()} motion="idle" />}</Show>
                                <Show when={channel()}>
                                  {(item) => (
                                    <ChannelAvatar
                                      members={item().members}
                                      agents={props.agents}
                                      icon={item().icon}
                                      imageUrl={item().imageUrl}
                                    />
                                  )}
                                </Show>
                              </span>
                              <span class="sidebar-group-member-copy">
                                <span class="sidebar-group-member-name" dir="auto">
                                  {chat.name}
                                </span>
                                <Show when={chat.role}>
                                  <span class="sidebar-group-member-role" dir="auto">
                                    {chat.role}
                                  </span>
                                </Show>
                              </span>
                              <Show when={otherSection()}>
                                {(section) => (
                                  <Badge variant="secondary" class="sidebar-group-member-badge">
                                    {t("sidebar.group.dialog.inSection", { section: section() })}
                                  </Badge>
                                )}
                              </Show>
                            </label>
                          </li>
                        );
                      }}
                    </For>
                  </ul>
                </div>

                <Show when={error()}>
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

              <footer class="ui-confirm-dialog-actions">
                <Button variant="ghost" type="button" disabled={saving()} onClick={closeGroupDialog}>
                  {t("common.cancel")}
                </Button>
                <Button
                  variant="default"
                  type="button"
                  loading={saving()}
                  loadingLabel={t("sidebar.group.dialog.saving")}
                  onClick={() => void submit()}
                >
                  {isEdit() ? t("sidebar.group.dialog.saveAction") : t("sidebar.group.dialog.createAction")}
                </Button>
              </footer>
            </Dialog.Content>
          </Dialog.Overlay>
        </Dialog.Portal>
      </Dialog.Root>
    </Show>
  );
}
