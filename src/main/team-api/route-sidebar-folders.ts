import type { SidebarLayoutSnapshot } from "@openbot/contracts/ipc";
import {
  SIDEBAR_FOLDER_STYLES_CAPABILITY,
  SIDEBAR_FOLDERS_CAPABILITY,
  SIDEBAR_FOLDERS_ROUTES,
} from "@openbot/contracts/team-protocol/sidebar-folders-v1";
import { sourceText } from "@openbot/i18n/source";
import { runCauseEffect } from "../../backend/effect-boundary";
import { parseSidebarFolderAction } from "../ipc/agent-inputs";
import type { TeamApiAgents, TeamApiSidebarLayout } from "./dependencies";
import { HttpError } from "./http-error";
import type { RouteOutcome, TeamApiRequestContext } from "./request-context";
import { readJson } from "./request-helpers";

export async function routeSidebarFolders(
  context: TeamApiRequestContext,
  sidebarLayout: Pick<TeamApiSidebarLayout, "getSnapshot" | "mutate">,
  agents: Pick<TeamApiAgents, "sidebarChatIds">,
  hiddenAgentIds: ReadonlySet<string>,
): Promise<RouteOutcome> {
  const { method, url, capabilities, request, json } = context;
  if (method !== "POST" || !Object.values(SIDEBAR_FOLDERS_ROUTES).some((path) => path === url.pathname))
    return "unmatched";
  if (!capabilities.has(SIDEBAR_FOLDERS_CAPABILITY))
    throw new HttpError(400, sourceText("error.team.sidebarFoldersUnsupported"));
  const body = await readJson(request);
  if (url.pathname === SIDEBAR_FOLDERS_ROUTES.read)
    return json(200, peerSidebarFolders(sidebarLayout.getSnapshot(), capabilities));
  const action = parseSidebarFolderAction(body);
  if (action.type === "set-style" && !capabilities.has(SIDEBAR_FOLDER_STYLES_CAPABILITY))
    throw new HttpError(400, sourceText("error.team.sidebarFolderStylesUnsupported"));
  for (const agentId of [
    "agentId" in action ? action.agentId : undefined,
    "beforeAgentId" in action ? action.beforeAgentId : undefined,
  ]) {
    if (agentId && hiddenAgentIds.has(agentId)) throw new HttpError(404, sourceText("error.team.agentNotFound"));
  }
  const layout = await runCauseEffect(sidebarLayout.mutate(action, agents.sidebarChatIds()));
  return json(200, peerSidebarFolders(layout, capabilities));
}

/** `sidebar-folders-v1` is released without `color` and `icon`, so only a peer with the styles capability gets them. */
export function peerSidebarFolders(
  layout: SidebarLayoutSnapshot,
  capabilities: ReadonlySet<string>,
): SidebarLayoutSnapshot {
  if (capabilities.has(SIDEBAR_FOLDER_STYLES_CAPABILITY)) return layout;
  return { ...layout, sections: layout.sections.map(({ color: _color, icon: _icon, ...section }) => section) };
}
