import { SIDEBAR_UNASSIGNED_SECTION_ID } from "@openbot/contracts/ipc";
import {
  type SidebarDragWorld,
  sidebarDropTargetAt,
  sidebarDropTargetsEqual,
} from "@openbot/ui/features/sidebar/sidebar-drag-model";
import {
  isSidebarSectionColor,
  isSidebarSectionIcon,
  normalizeSidebarSectionStyle,
  sidebarSectionColorToken,
} from "@openbot/ui/features/sidebar/sidebar-section-styles";
import { describe, expect, it } from "vitest";
import { readSidebarSectionStyles, writeSidebarSectionStyles } from "./sidebar-section-styles-storage";

function makeRect(top: number, bottom: number, left = 0, right = 260): DOMRect {
  return {
    top,
    bottom,
    left,
    right,
    width: right - left,
    height: bottom - top,
    x: left,
    y: top,
    toJSON: () => ({}),
  };
}

function makeWorld(sectionId: string, options?: { canGroupChats?: boolean }): SidebarDragWorld {
  return {
    canGroupChats: options?.canGroupChats ?? true,
    chatScrollDelta: 0,
    chatSlots: new Map([
      ["agent-a", { chatId: "agent-a", top: 0, bottom: 60, centerY: 30, height: 60, sectionId }],
      ["agent-b", { chatId: "agent-b", top: 64, bottom: 124, centerY: 94, height: 60, sectionId }],
    ]),
    canPinDraggedItem: () => true,
    geometry: { list: makeRect(0, 400), pinned: null },
    personSlots: new Map(),
    pinnedSlots: [],
    sectionAcceptsChat: () => true,
    sectionScrollDelta: 0,
    sectionSlots: new Map([[sectionId, { sectionId, top: 0, bottom: 200, centerY: 100, header: null }]]),
    folders: null,
    session: { source: { kind: "chat", id: "agent-a", origin: "section" }, startScrollTop: 0 },
    sessionScrollDelta: 0,
  };
}

describe("sidebar drag-to-group", () => {
  it("targets chat-group when hovering the center band of an unassigned agent", () => {
    const world = makeWorld(SIDEBAR_UNASSIGNED_SECTION_ID);
    const target = sidebarDropTargetAt(world, { clientX: 120, clientY: 94 });
    expect(target).toEqual({
      kind: "chat-group",
      targetChatId: "agent-b",
      sectionId: SIDEBAR_UNASSIGNED_SECTION_ID,
    });
    expect(
      sidebarDropTargetsEqual(target, {
        kind: "chat-group",
        targetChatId: "agent-b",
        sectionId: SIDEBAR_UNASSIGNED_SECTION_ID,
      }),
    ).toBe(true);
  });

  it("reorders normally on top and bottom edges of an unassigned agent", () => {
    const world = makeWorld(SIDEBAR_UNASSIGNED_SECTION_ID);
    expect(sidebarDropTargetAt(world, { clientX: 120, clientY: 70 })).toEqual({
      kind: "chat",
      target: { chatId: "agent-b", placement: "after", sectionId: SIDEBAR_UNASSIGNED_SECTION_ID },
    });
    expect(sidebarDropTargetAt(world, { clientX: 120, clientY: 118 })).toEqual({
      kind: "chat",
      target: { chatId: "agent-b", placement: "after", sectionId: SIDEBAR_UNASSIGNED_SECTION_ID },
    });
  });

  it("keeps normal reorder inside custom folders instead of triggering chat-group", () => {
    const world = makeWorld("folder-1");
    expect(sidebarDropTargetAt(world, { clientX: 120, clientY: 94 })).toEqual({
      kind: "chat",
      target: { chatId: "agent-b", placement: "after", sectionId: "folder-1" },
    });
  });

  it("does not target chat-group when grouping is disabled", () => {
    const world = makeWorld(SIDEBAR_UNASSIGNED_SECTION_ID, { canGroupChats: false });
    expect(sidebarDropTargetAt(world, { clientX: 120, clientY: 94 })).toEqual({
      kind: "chat",
      target: { chatId: "agent-b", placement: "after", sectionId: SIDEBAR_UNASSIGNED_SECTION_ID },
    });
  });
});

describe("sidebar section styles and storage", () => {
  it("normalizes section styles and strips default folder icon", () => {
    expect(isSidebarSectionColor("blue")).toBe(true);
    expect(isSidebarSectionColor("magenta")).toBe(false);
    expect(isSidebarSectionIcon("code")).toBe(true);
    expect(isSidebarSectionIcon("unknown")).toBe(false);
    expect(normalizeSidebarSectionStyle({ color: null, icon: "folder" })).toBeNull();
    expect(normalizeSidebarSectionStyle({ color: "violet", icon: "code" })).toEqual({
      color: "violet",
      icon: "code",
    });
    expect(sidebarSectionColorToken("blue")).toBe("group-blue");
    expect(sidebarSectionColorToken(null)).toBeUndefined();
  });

  it("persists valid styles and drops invalid entries from storage", () => {
    const store = new Map<string, string>();
    const storage = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
    };
    writeSidebarSectionStyles(
      {
        local: {
          "sec-1": { color: "teal", icon: "brain" },
          "sec-2": { color: null, icon: "folder" },
        },
      },
      storage,
    );
    expect(readSidebarSectionStyles(storage)).toEqual({
      local: {
        "sec-1": { color: "teal", icon: "brain" },
      },
    });
  });
});
