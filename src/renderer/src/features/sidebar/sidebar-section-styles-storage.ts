import {
  isSidebarSectionColor,
  isSidebarSectionIcon,
  normalizeSidebarSectionStyle,
  type SidebarSectionStyle,
} from "@openbot/ui/features/sidebar/sidebar-section-styles";
import { z } from "zod";

export type SidebarSectionStylesByServer = Record<string, Record<string, SidebarSectionStyle>>;

const SIDEBAR_SECTION_STYLES_STORAGE_KEY = "openbot:sidebar-section-styles:v1";

type SidebarSectionStylesStorage = Pick<Storage, "getItem" | "setItem">;

const styleSchema = z.object({
  color: z.string().nullable().optional(),
  icon: z.string().nullable().optional(),
});

const stylesByServerSchema = z.record(
  z.string().trim().min(1),
  z.record(z.string().trim().min(1), styleSchema).catch({}),
);

export function readSidebarSectionStyles(
  storage: SidebarSectionStylesStorage = window.localStorage,
): SidebarSectionStylesByServer {
  try {
    const parsed = stylesByServerSchema.safeParse(
      JSON.parse(storage.getItem(SIDEBAR_SECTION_STYLES_STORAGE_KEY) ?? "{}"),
    );
    if (!parsed.success) return {};
    const result: SidebarSectionStylesByServer = {};
    for (const [serverId, sections] of Object.entries(parsed.data)) {
      const normalized: Record<string, SidebarSectionStyle> = {};
      for (const [sectionId, raw] of Object.entries(sections)) {
        const clean = normalizeSidebarSectionStyle({
          color: isSidebarSectionColor(raw.color) ? raw.color : null,
          icon: isSidebarSectionIcon(raw.icon) ? raw.icon : null,
        });
        if (clean) normalized[sectionId] = clean;
      }
      if (Object.keys(normalized).length > 0) result[serverId] = normalized;
    }
    return result;
  } catch {
    return {};
  }
}

export function writeSidebarSectionStyles(
  stylesByServer: SidebarSectionStylesByServer,
  storage: SidebarSectionStylesStorage = window.localStorage,
): void {
  try {
    storage.setItem(SIDEBAR_SECTION_STYLES_STORAGE_KEY, JSON.stringify(stylesByServer));
  } catch {}
}
