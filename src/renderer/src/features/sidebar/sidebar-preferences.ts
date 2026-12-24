import type {
  SetSidebarPinsInput,
  SidebarLayoutAction,
  SidebarLayoutSnapshot,
  SidebarPin,
  SidebarPinsSnapshot,
} from "@openbot/contracts/ipc";
import {
  normalizeSidebarPinnedItems,
  reownSidebarPinnedItems,
  type SidebarPinnedItem,
  sidebarPinnedItemKey,
} from "@openbot/ui/features/sidebar/sidebar-pins";
import {
  normalizeSidebarSectionStyle,
  type SidebarSectionStyle,
  type SidebarSectionStylesMap,
} from "@openbot/ui/features/sidebar/sidebar-section-styles";
import { createMemo, createSignal } from "solid-js";
import {
  readPendingSidebarPinScopes,
  readSidebarFolderPins,
  readSidebarPins,
  type SidebarPinsByServer,
  writePendingSidebarPinScopes,
  writeSidebarFolderPins,
  writeSidebarPins,
} from "./sidebar-pins-storage";
import { readSidebarSectionStyles, writeSidebarSectionStyles } from "./sidebar-section-styles-storage";
import { readSidebarCollapsed, type SidebarCollapsedByServer, writeSidebarCollapsed } from "./sidebar-sections-storage";
import { readSidebarTabs, type SidebarTabsByServer, writeSidebarTabs } from "./sidebar-tabs-storage";

export function createSidebarPreferences(options: {
  scope: () => string;
  folderPinsSupported: () => boolean;
  layout: () => SidebarLayoutSnapshot;
  sync?: SidebarPinSync;
  sectionStyleSync?: SidebarSectionStyleSync;
}) {
  let pinsByServer = readSidebarPins();
  const [sidebarPinsByServer, setSidebarPinsByServer] = createSignal<SidebarPinsByServer>(pinsByServer);
  let folderPinsByServer = readSidebarFolderPins();
  const [sidebarFolderPinsByServer, setSidebarFolderPinsByServer] =
    createSignal<SidebarPinsByServer>(folderPinsByServer);
  const [sidebarCollapsedByServer, setSidebarCollapsedByServer] = createSignal<SidebarCollapsedByServer>(
    readSidebarCollapsed(),
  );
  const [sidebarTabsByServer, setSidebarTabsByServer] = createSignal<SidebarTabsByServer>(readSidebarTabs());
  const [localSectionStylesByServer, setLocalSectionStylesByServer] = createSignal(readSidebarSectionStyles());
  const seedingSectionStyleScopes = new Set<string>();
  const pendingScopes = readPendingSidebarPinScopes();
  const localChanges = new Map<string, number>();

  const pinnedSidebarItems = createMemo(() => sidebarPinsByServer()[options.scope()] ?? []);
  const folderPinnedSidebarItems = createMemo(() =>
    options.folderPinsSupported() ? (sidebarFolderPinsByServer()[options.scope()] ?? []) : [],
  );
  const collapsedSidebarSectionIds = createMemo(() => sidebarCollapsedByServer()[options.scope()] ?? []);
  const sidebarTabIds = createMemo((): readonly string[] | undefined => sidebarTabsByServer()[options.scope()]);
  const serverSectionStyles = createMemo(() => layoutSectionStyles(options.layout()));
  /** A style from before the server kept them stays visible until the server has one for that section. */
  const sidebarSectionStyles = createMemo<SidebarSectionStylesMap>(() => ({
    ...localSectionStylesByServer()[options.scope()],
    ...serverSectionStyles(),
  }));

  /** Reads the storage first: another window can have moved its styles to the server. */
  function storeLocalSectionStyle(scope: string, sectionId: string, style: SidebarSectionStyle | null): void {
    const next = readSidebarSectionStyles();
    const { [sectionId]: _replaced, ...styles } = next[scope] ?? {};
    if (style) styles[sectionId] = style;
    if (Object.keys(styles).length > 0) next[scope] = styles;
    else delete next[scope];
    writeSidebarSectionStyles(next);
    setLocalSectionStylesByServer(next);
  }

  async function setSidebarSectionStyle(sectionId: string, style: SidebarSectionStyle | null): Promise<void> {
    const scope = options.scope();
    const clean = normalizeSidebarSectionStyle(style);
    const sync = options.sectionStyleSync;
    // A saved frame can show a server style before the connection tells what the host supports.
    if (!sync || !(sync.supports(scope) || serverSectionStyles()[sectionId])) {
      storeLocalSectionStyle(scope, sectionId, clean);
      return;
    }
    await sync.set(scope, setStyleAction(sectionId, clean));
    storeLocalSectionStyle(scope, sectionId, null);
  }

  function forgetSidebarSectionStyle(sectionId: string): void {
    const scope = options.scope();
    if (localSectionStylesByServer()[scope]?.[sectionId]) storeLocalSectionStyle(scope, sectionId, null);
  }

  /**
   * Moves the styles that this device kept to the server. A section that has a style on the server keeps
   * it. A local style goes away only after the server has one, so a failure leaves it for the next load.
   */
  async function syncActiveServerSectionStyles(): Promise<void> {
    const sync = options.sectionStyleSync;
    const scope = options.scope();
    if (!sync?.supports(scope) || seedingSectionStyleScopes.has(scope)) return;
    const sectionIds = Object.keys(readSidebarSectionStyles()[scope] ?? {});
    if (sectionIds.length === 0) return;
    seedingSectionStyleScopes.add(scope);
    try {
      let layout = await sync.read(scope);
      for (const sectionId of sectionIds) {
        const style = readSidebarSectionStyles()[scope]?.[sectionId];
        if (!style || !layout.sections.some((section) => section.id === sectionId)) continue;
        if (!layoutSectionStyles(layout)[sectionId]) layout = await sync.set(scope, setStyleAction(sectionId, style));
        storeLocalSectionStyle(scope, sectionId, null);
      }
    } finally {
      seedingSectionStyleScopes.delete(scope);
    }
  }

  function setSidebarTabIds(tabIds: string[]): void {
    const serverId = options.scope();
    setSidebarTabsByServer((current) => {
      const next = { ...current, [serverId]: [...new Set(tabIds)] };
      writeSidebarTabs(next);
      return next;
    });
  }

  function toggleSidebarSection(sectionId: string): void {
    const serverId = options.scope();
    setSidebarCollapsedByServer((current) => {
      const values = new Set(current[serverId] ?? []);
      if (values.has(sectionId)) values.delete(sectionId);
      else values.add(sectionId);
      const next = { ...current };
      if (values.size > 0) next[serverId] = [...values];
      else delete next[serverId];
      writeSidebarCollapsed(next);
      return next;
    });
  }

  function collapseSidebarSection(sectionId: string): void {
    if (collapsedSidebarSectionIds().includes(sectionId)) return;
    toggleSidebarSection(sectionId);
  }

  function savePins(next: SidebarPinsByServer): void {
    pinsByServer = next;
    writeSidebarPins(next);
    setSidebarPinsByServer(next);
  }

  function saveFolderPins(next: SidebarPinsByServer): void {
    folderPinsByServer = next;
    writeSidebarFolderPins(next);
    setSidebarFolderPinsByServer(next);
  }

  function storeScopePins(scope: string, items: readonly SidebarPinnedItem[]): void {
    savePins(withScopeItems(pinsByServer, scope, items));
  }

  function storeScopeFolderPins(scope: string, items: readonly SidebarPinnedItem[]): void {
    saveFolderPins(withScopeItems(folderPinsByServer, scope, items));
  }

  function setPending(scope: string, pending: boolean): void {
    if (pendingScopes.has(scope) === pending) return;
    if (pending) pendingScopes.add(scope);
    else pendingScopes.delete(scope);
    writePendingSidebarPinScopes(pendingScopes);
  }

  function applyServerPins(scope: string, snapshot: SidebarPinsSnapshot, change = localChanges.get(scope) ?? 0): void {
    if ((localChanges.get(scope) ?? 0) !== change) return;
    setPending(scope, false);
    storeScopePins(scope, normalizeSidebarPinnedItems(snapshot.items));
    if (snapshot.folderItems) storeScopeFolderPins(scope, normalizeSidebarPinnedItems(snapshot.folderItems));
  }

  function scopePins(scope: string): SetSidebarPinsInput {
    const items = syncedPins(pinsByServer[scope] ?? []);
    if (!options.sync?.supportsFolderPins(scope)) return { items };
    return { items, folderItems: syncedPins(folderPinsByServer[scope] ?? []) };
  }

  function pushScopePins(scope: string): void {
    const sync = options.sync;
    if (!sync?.supports(scope)) return;
    const change = (localChanges.get(scope) ?? 0) + 1;
    localChanges.set(scope, change);
    setPending(scope, true);
    sync
      .set(scope, scopePins(scope))
      .then((snapshot) => applyServerPins(scope, snapshot, change))
      .catch(() => undefined);
  }

  async function syncActiveServerPins(): Promise<void> {
    const sync = options.sync;
    const scope = options.scope();
    if (!sync?.supports(scope)) return;
    const local = scopePins(scope);
    if (pendingScopes.has(scope)) {
      pushScopePins(scope);
      return;
    }
    const change = localChanges.get(scope) ?? 0;
    const snapshot = await sync.read(scope);
    if (snapshot.updatedAt === null && (local.items.length > 0 || (local.folderItems?.length ?? 0) > 0))
      applyServerPins(scope, await sync.seed(scope, local), change);
    else if (snapshot.updatedAt !== null) applyServerPins(scope, snapshot, change);
  }

  function receiveServerPins(scope: string, snapshot: SidebarPinsSnapshot): void {
    if (!pendingScopes.has(scope)) applyServerPins(scope, snapshot);
  }

  function updateActiveServerPins(update: (items: SidebarPinnedItem[]) => SidebarPinnedItem[]): void {
    const serverId = options.scope();
    storeScopePins(serverId, normalizeSidebarPinnedItems(update(pinsByServer[serverId] ?? [])));
    pushScopePins(serverId);
  }

  function updateActiveServerFolderPins(update: (items: SidebarPinnedItem[]) => SidebarPinnedItem[]): void {
    const serverId = options.scope();
    storeScopeFolderPins(serverId, normalizeSidebarPinnedItems(update(folderPinsByServer[serverId] ?? [])));
    pushScopePins(serverId);
  }

  function reconcileActiveServerPins(agentIds: readonly string[]): void {
    const roster = new Set(agentIds);
    const serverId = options.scope();
    const items = pinsByServer[serverId];
    if (items && !samePinIds(items, reownSidebarPinnedItems(items, roster)))
      storeScopePins(serverId, reownSidebarPinnedItems(items, roster));
    const folderItems = folderPinsByServer[serverId];
    if (folderItems && !samePinIds(folderItems, reownSidebarPinnedItems(folderItems, roster)))
      storeScopeFolderPins(serverId, reownSidebarPinnedItems(folderItems, roster));
  }

  function pinSidebarItem(item: SidebarPinnedItem): void {
    updateActiveServerPins((items) =>
      items.some((candidate) => sidebarPinnedItemKey(candidate) === sidebarPinnedItemKey(item))
        ? items
        : [...items, item],
    );
  }

  function unpinSidebarItem(item: SidebarPinnedItem): void {
    const key = sidebarPinnedItemKey(item);
    updateActiveServerPins((items) => items.filter((candidate) => sidebarPinnedItemKey(candidate) !== key));
  }

  function pinSidebarItemInFolder(item: SidebarPinnedItem): void {
    updateActiveServerFolderPins((items) =>
      items.some((candidate) => sidebarPinnedItemKey(candidate) === sidebarPinnedItemKey(item))
        ? items
        : [...items, item],
    );
  }

  function unpinSidebarItemFromFolder(item: SidebarPinnedItem): void {
    const key = sidebarPinnedItemKey(item);
    updateActiveServerFolderPins((items) => items.filter((candidate) => sidebarPinnedItemKey(candidate) !== key));
  }

  function reorderPinnedSidebarItems(items: SidebarPinnedItem[]): void {
    updateActiveServerPins(() => items);
  }

  function removePinnedSidebarItemEverywhere(item: SidebarPinnedItem): void {
    const key = sidebarPinnedItemKey(item);
    const changed = new Set([...scopesWithPin(pinsByServer, key), ...scopesWithPin(folderPinsByServer, key)]);
    savePins(withoutPin(pinsByServer, key));
    saveFolderPins(withoutPin(folderPinsByServer, key));
    for (const serverId of changed) pushScopePins(serverId);
  }

  return {
    collapsedSidebarSectionIds,
    toggleSidebarSection,
    collapseSidebarSection,
    sidebarSectionStyles,
    setSidebarSectionStyle,
    forgetSidebarSectionStyle,
    syncActiveServerSectionStyles,
    sidebarTabIds,
    setSidebarTabIds,
    pinnedSidebarItems,
    folderPinnedSidebarItems,
    reconcileActiveServerPins,
    pinSidebarItem,
    unpinSidebarItem,
    pinSidebarItemInFolder,
    unpinSidebarItemFromFolder,
    reorderPinnedSidebarItems,
    removePinnedSidebarItemEverywhere,
    syncActiveServerPins,
    receiveServerPins,
  };
}

export interface SidebarPinSync {
  supports(scope: string): boolean;
  supportsFolderPins(scope: string): boolean;
  read(scope: string): Promise<SidebarPinsSnapshot>;
  set(scope: string, pins: SetSidebarPinsInput): Promise<SidebarPinsSnapshot>;
  seed(scope: string, pins: SetSidebarPinsInput): Promise<SidebarPinsSnapshot>;
}

export interface SidebarSectionStyleSync {
  supports(scope: string): boolean;
  read(scope: string): Promise<SidebarLayoutSnapshot>;
  set(scope: string, action: SidebarLayoutAction): Promise<SidebarLayoutSnapshot>;
}

function layoutSectionStyles(layout: SidebarLayoutSnapshot): SidebarSectionStylesMap {
  return Object.fromEntries(
    layout.sections.flatMap((section) => {
      const style = normalizeSidebarSectionStyle(section);
      return style ? [[section.id, style] as const] : [];
    }),
  );
}

function setStyleAction(sectionId: string, style: SidebarSectionStyle | null): SidebarLayoutAction {
  return { type: "set-style", sectionId, color: style?.color ?? null, icon: style?.icon ?? null };
}

function withScopeItems(
  current: SidebarPinsByServer,
  scope: string,
  items: readonly SidebarPinnedItem[],
): SidebarPinsByServer {
  const next = { ...current };
  if (items.length > 0) next[scope] = [...items];
  else delete next[scope];
  return next;
}

function scopesWithPin(current: SidebarPinsByServer, key: string): string[] {
  return Object.keys(current).filter((scope) =>
    current[scope]?.some((candidate) => sidebarPinnedItemKey(candidate) === key),
  );
}

function withoutPin(current: SidebarPinsByServer, key: string): SidebarPinsByServer {
  return Object.fromEntries(
    Object.entries(current).flatMap(([scope, items]) => {
      const filtered = items.filter((candidate) => sidebarPinnedItemKey(candidate) !== key);
      return filtered.length > 0 ? [[scope, filtered]] : [];
    }),
  );
}

function samePinIds(left: readonly SidebarPinnedItem[], right: readonly SidebarPinnedItem[]): boolean {
  return left.length === right.length && left.every((item, index) => item.id === right[index]?.id);
}

function syncedPins(items: readonly SidebarPinnedItem[]): SidebarPin[] {
  return items.flatMap((item) => (item.kind === "person" ? [] : [{ kind: item.kind, id: item.id }]));
}
