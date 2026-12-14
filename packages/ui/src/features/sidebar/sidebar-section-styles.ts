import type { AppTextKey } from "@openbot/i18n";
import {
  BookOpen,
  Brain,
  BriefcaseBusiness,
  Bug,
  ChartArea,
  Code,
  Folder,
  FolderOpen,
  Globe2,
  Group,
  Layers,
  Megaphone,
  ShieldCheck,
  Sparkles,
  Star,
  Workflow,
  Zap,
} from "@openbot/ui";
import type { Component } from "solid-js";

export const SIDEBAR_SECTION_COLORS = [
  "blue",
  "indigo",
  "violet",
  "pink",
  "red",
  "orange",
  "amber",
  "green",
  "teal",
  "cyan",
] as const;

export type SidebarSectionColor = (typeof SIDEBAR_SECTION_COLORS)[number];

export const SIDEBAR_SECTION_COLOR_LABEL = {
  blue: "agent.color.blue",
  indigo: "agent.color.indigo",
  violet: "agent.color.violet",
  pink: "agent.color.pink",
  red: "agent.color.red",
  orange: "agent.color.orange",
  amber: "agent.color.yellow",
  green: "agent.color.green",
  teal: "agent.color.cyan",
  cyan: "agent.color.sky",
} as const satisfies Record<SidebarSectionColor, AppTextKey>;

export const SIDEBAR_SECTION_ICONS = [
  "folder",
  "layers",
  "group",
  "briefcase",
  "code",
  "brain",
  "sparkles",
  "shield",
  "globe",
  "workflow",
  "zap",
  "star",
  "bug",
  "book",
  "chart",
  "megaphone",
] as const;

export type SidebarSectionIcon = (typeof SIDEBAR_SECTION_ICONS)[number];

export const SIDEBAR_SECTION_ICON_LABEL = {
  folder: "sidebar.group.icon.folder",
  layers: "sidebar.group.icon.layers",
  group: "sidebar.group.icon.group",
  briefcase: "sidebar.group.icon.briefcase",
  code: "sidebar.group.icon.code",
  brain: "sidebar.group.icon.brain",
  sparkles: "sidebar.group.icon.sparkles",
  shield: "sidebar.group.icon.shield",
  globe: "sidebar.group.icon.globe",
  workflow: "sidebar.group.icon.workflow",
  zap: "sidebar.group.icon.zap",
  star: "sidebar.group.icon.star",
  bug: "sidebar.group.icon.bug",
  book: "sidebar.group.icon.book",
  chart: "sidebar.group.icon.chart",
  megaphone: "sidebar.group.icon.megaphone",
} as const satisfies Record<SidebarSectionIcon, AppTextKey>;

export interface SidebarSectionStyle {
  color?: SidebarSectionColor | null | undefined;
  icon?: SidebarSectionIcon | null | undefined;
}

export type SidebarSectionStylesMap = Readonly<Record<string, SidebarSectionStyle>>;

const COLOR_SET = new Set<string>(SIDEBAR_SECTION_COLORS);
const ICON_SET = new Set<string>(SIDEBAR_SECTION_ICONS);

export function isSidebarSectionColor(value: unknown): value is SidebarSectionColor {
  return typeof value === "string" && COLOR_SET.has(value);
}

export function isSidebarSectionIcon(value: unknown): value is SidebarSectionIcon {
  return typeof value === "string" && ICON_SET.has(value);
}

export function normalizeSidebarSectionStyle(
  style: SidebarSectionStyle | null | undefined,
): SidebarSectionStyle | null {
  if (!style) return null;
  const color = isSidebarSectionColor(style.color) ? style.color : undefined;
  const icon = isSidebarSectionIcon(style.icon) && style.icon !== "folder" ? style.icon : undefined;
  if (!color && !icon) return null;
  return {
    ...(color ? { color } : {}),
    ...(icon ? { icon } : {}),
  };
}

export type SidebarSectionIconComponent = Component<{ class?: string; "aria-hidden"?: "true" | boolean }>;

export const SIDEBAR_SECTION_ICON_COMPONENTS: Readonly<Record<SidebarSectionIcon, SidebarSectionIconComponent>> = {
  folder: Folder,
  layers: Layers,
  group: Group,
  briefcase: BriefcaseBusiness,
  code: Code,
  brain: Brain,
  sparkles: Sparkles,
  shield: ShieldCheck,
  globe: Globe2,
  workflow: Workflow,
  zap: Zap,
  star: Star,
  bug: Bug,
  book: BookOpen,
  chart: ChartArea,
  megaphone: Megaphone,
};

export function sidebarSectionColorToken(color: SidebarSectionColor | null | undefined): string | undefined {
  return color ? `group-${color}` : undefined;
}

export function sidebarSectionIconComponent(
  icon: SidebarSectionIcon | null | undefined,
  options?: { open?: boolean },
): SidebarSectionIconComponent {
  if (icon && icon !== "folder") return SIDEBAR_SECTION_ICON_COMPONENTS[icon];
  return options?.open ? FolderOpen : Folder;
}
