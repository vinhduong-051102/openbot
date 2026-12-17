import {
  type ApplyModelProfileAgentResult,
  type ApplyModelProfileSkipReason,
  type ModelProfileSectionDefault,
  type ModelProfileSectionDefaults,
  type SidebarLayoutSnapshot,
  sidebarFolderAncestors,
  sidebarFolderParents,
} from "@openbot/contracts/ipc";

type Layout = Pick<SidebarLayoutSnapshot, "sections" | "order" | "agentAssignments">;

export function sidebarSectionExists(layout: Pick<SidebarLayoutSnapshot, "sections">, sectionId: string): boolean {
  return layout.sections.some((section) => section.id === sectionId);
}

/** Folder ids covered by `sectionId`: the folder itself, plus every nested subfolder when asked. */
export function sectionScope(layout: Layout, sectionId: string, includeSubsections: boolean): Set<string> {
  const scope = new Set([sectionId]);
  if (!includeSubsections) return scope;
  const parents = sidebarFolderParents(layout);
  for (const section of layout.sections) {
    if (sidebarFolderAncestors(parents, section.id).includes(sectionId)) scope.add(section.id);
  }
  return scope;
}

/** Agents assigned to `sectionId` (and its subfolders when asked), in a stable order. */
export function sectionAgentIds(layout: Layout, sectionId: string, includeSubsections: boolean): string[] {
  const scope = sectionScope(layout, sectionId, includeSubsections);
  return Object.entries(layout.agentAssignments)
    .filter(([, assigned]) => scope.has(assigned))
    .map(([agentId]) => agentId)
    .sort();
}

export interface AgentSectionDefault {
  sectionId: string;
  value: ModelProfileSectionDefault;
}

/**
 * The folder default that covers an agent: the default of its own folder, else the nearest ancestor
 * folder whose default includes subfolders.
 */
export function sectionDefaultForAgent(
  layout: Layout,
  defaults: ModelProfileSectionDefaults,
  agentId: string,
): AgentSectionDefault | null {
  const sectionId = layout.agentAssignments[agentId];
  if (sectionId === undefined) return null;
  const own = defaults[sectionId];
  if (own) return { sectionId, value: own };
  const ancestors = sidebarFolderAncestors(sidebarFolderParents(layout), sectionId);
  for (let index = ancestors.length - 1; index >= 0; index -= 1) {
    const ancestorId = ancestors[index];
    if (ancestorId === undefined) continue;
    const candidate = defaults[ancestorId];
    if (candidate?.includeSubsections) return { sectionId: ancestorId, value: candidate };
  }
  return null;
}

export interface ApplyPlanAgent {
  id: string;
  name?: string | undefined;
  modelProfileId?: string | null | undefined;
  workflowBuilder: boolean;
}

export interface ApplyPlan {
  updates: ApplyModelProfileAgentResult[];
  skipped: ApplyModelProfileAgentResult[];
}

/**
 * Decides which agents change.
 * - Assign: skip agents already on the profile; keep a different profile unless `overwrite`. With
 *   `removableProfileId` set (folder target), agents on the folder's previous default follow the folder's new
 *   profile without `overwrite`: they got it from the folder, so changing the folder changes them too.
 * - Remove (`profileId === null`): with `removableProfileId` set (folder target), only agents on that profile
 *   lose it unless `overwrite`; without it (explicit agent list or channel), any profile is removed.
 */
export function planModelProfileApply(input: {
  profileId: string | null;
  agents: readonly (ApplyPlanAgent | { id: string; missing: true })[];
  overwrite: boolean;
  removableProfileId?: string | null | undefined;
}): ApplyPlan {
  const updates: ApplyModelProfileAgentResult[] = [];
  const skipped: ApplyModelProfileAgentResult[] = [];
  const skip = (agent: ApplyPlanAgent, reason: ApplyModelProfileSkipReason) => skipped.push(result(agent, reason));
  for (const agent of input.agents) {
    if ("missing" in agent) {
      skipped.push({ agentId: agent.id, reason: "not-found" });
      continue;
    }
    if (agent.workflowBuilder) {
      skip(agent, "workflow-builder");
      continue;
    }
    const current = agent.modelProfileId ?? null;
    if (input.profileId !== null) {
      const followsFolder =
        input.removableProfileId !== undefined &&
        input.removableProfileId !== null &&
        current === input.removableProfileId;
      if (current === input.profileId) skip(agent, "already-applied");
      else if (current !== null && !input.overwrite && !followsFolder) skip(agent, "has-other-profile");
      else updates.push(result(agent));
      continue;
    }
    if (current === null) skip(agent, "no-profile");
    else if (
      input.removableProfileId !== undefined &&
      !input.overwrite &&
      (input.removableProfileId === null || current !== input.removableProfileId)
    ) {
      skip(agent, "has-other-profile");
    } else updates.push(result(agent));
  }
  return { updates, skipped };
}

function result(agent: ApplyPlanAgent, reason?: ApplyModelProfileSkipReason): ApplyModelProfileAgentResult {
  return {
    agentId: agent.id,
    ...(agent.name !== undefined ? { name: agent.name } : {}),
    previousProfileId: agent.modelProfileId ?? null,
    ...(reason !== undefined ? { reason } : {}),
  };
}

export function applyFailureText(cause: unknown): string {
  const text = cause instanceof Error ? cause.message : String(cause);
  return text.length > 500 ? `${text.slice(0, 500)}…` : text;
}

/** Agents whose folder changed between two sidebar snapshots (newly placed or moved). */
export function agentsPlacedInSections(previous: Layout | null, next: Layout): string[] {
  return Object.entries(next.agentAssignments)
    .filter(([agentId, sectionId]) => previous?.agentAssignments[agentId] !== sectionId)
    .map(([agentId]) => agentId);
}
