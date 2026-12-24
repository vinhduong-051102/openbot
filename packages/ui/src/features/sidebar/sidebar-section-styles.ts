import { type SidebarSectionColor, type SidebarSectionIcon, sidebarSectionStyle } from "@openbot/contracts/ipc";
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

export {
  isSidebarSectionColor,
  isSidebarSectionIcon,
  SIDEBAR_SECTION_COLORS,
  SIDEBAR_SECTION_ICONS,
  type SidebarSectionColor,
  type SidebarSectionIcon,
} from "@openbot/contracts/ipc";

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

export function normalizeSidebarSectionStyle(
  style: SidebarSectionStyle | null | undefined,
): SidebarSectionStyle | null {
  if (!style) return null;
  const known = sidebarSectionStyle(style);
  return known.color || known.icon ? known : null;
}

/** Same shape as the icons from @openbot/ui (props type follows upstream). */
export type SidebarSectionIconComponent = typeof Folder;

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
