import { isModelProfileId, parseApplyModelProfileInput } from "@openbot/contracts/ipc";
import { type DynamicRecord, isDynamicRecord } from "@openbot/contracts/runtime-values";
import type { AgentService } from "../../backend/agent-service";
import { runCauseEffect } from "../../backend/effect-boundary";
import { parseCreateModelProfileInput, parseUpdateModelProfileInput } from "../ipc/model-profile-inputs";
import { HttpError } from "./http-error";
import type { RouteOutcome, TeamApiRequestContext } from "./request-context";
import { readJson, requireAdmin } from "./request-helpers";

export type ModelProfilesRouteAgents = Partial<
  Pick<
    AgentService,
    | "listModelProfiles"
    | "createModelProfile"
    | "updateModelProfile"
    | "deleteModelProfile"
    | "applyModelProfile"
    | "listModelProfileSectionDefaults"
  >
>;

export async function routeModelProfiles(
  context: TeamApiRequestContext,
  agents: ModelProfilesRouteAgents,
): Promise<RouteOutcome> {
  const { method, url, member, request, json, empty } = context;

  if (method === "GET" && url.pathname === "/v1/model-profiles") {
    if (!agents.listModelProfiles) throw new HttpError(400, "Model profiles are not available on this host.");
    return json(200, { profiles: agents.listModelProfiles() });
  }

  if (method === "POST" && url.pathname === "/v1/model-profiles") {
    requireAdmin(member);
    if (!agents.createModelProfile) throw new HttpError(400, "Model profiles are not available on this host.");
    const body = await readJson(request);
    const input = parseOr400(() => parseCreateModelProfileInput(body));
    const created = await runCauseEffect(agents.createModelProfile(input));
    return json(201, created);
  }

  if (method === "GET" && url.pathname === "/v1/model-profiles/section-defaults") {
    if (!agents.listModelProfileSectionDefaults) {
      throw new HttpError(400, "Model profiles are not available on this host.");
    }
    return json(200, { sectionDefaults: agents.listModelProfileSectionDefaults() });
  }

  // POST /v1/model-profiles/:id/apply  body: { target, overwrite?, autoApplyNew?, dryRun?, remove? }
  // `remove: true` removes the profile instead of assigning it (profileId null).
  const applyMatch = url.pathname.match(/^\/v1\/model-profiles\/([^/]+)\/apply$/);
  if (applyMatch && method === "POST") {
    requireAdmin(member);
    if (!agents.applyModelProfile) throw new HttpError(400, "Model profiles are not available on this host.");
    const profileId = decodeURIComponent(applyMatch[1] ?? "");
    if (!isModelProfileId(profileId)) throw new HttpError(400, "Invalid model profile id.");
    const body = await readJson(request);
    const record: DynamicRecord = isDynamicRecord(body) ? body : {};
    const { remove, ...rest } = record;
    if (remove !== undefined && typeof remove !== "boolean") throw new HttpError(400, "Invalid remove flag.");
    const input = parseOr400(() => parseApplyModelProfileInput({ ...rest, profileId: remove ? null : profileId }));
    if (input.profileId !== null) requireProfile(agents, input.profileId);
    const result = await runCauseEffect(agents.applyModelProfile(input));
    return json(200, result);
  }

  const profileMatch = url.pathname.match(/^\/v1\/model-profiles\/([^/]+)$/);
  if (profileMatch) {
    const profileId = decodeURIComponent(profileMatch[1] ?? "");
    if (!isModelProfileId(profileId)) throw new HttpError(400, "Invalid model profile id.");

    if (method === "PATCH") {
      requireAdmin(member);
      if (!agents.updateModelProfile) throw new HttpError(400, "Model profiles are not available on this host.");
      const body = await readJson(request);
      const input = parseOr400(() => parseUpdateModelProfileInput({ ...body, id: profileId }));
      requireProfile(agents, profileId);
      const updated = await runCauseEffect(agents.updateModelProfile(input));
      return json(200, updated);
    }

    if (method === "DELETE") {
      requireAdmin(member);
      if (!agents.deleteModelProfile) throw new HttpError(400, "Model profiles are not available on this host.");
      requireProfile(agents, profileId);
      await runCauseEffect(agents.deleteModelProfile(profileId));
      return empty(204);
    }
  }

  return "unmatched";
}

// Answers 404 before the service runs, so a missing profile is not reported as a generic server error.
function requireProfile(agents: ModelProfilesRouteAgents, profileId: string): void {
  const profiles = agents.listModelProfiles?.();
  if (profiles && !profiles.some((profile) => profile.id === profileId)) {
    throw new HttpError(404, "Model profile not found.");
  }
}

function parseOr400<T>(parse: () => T): T {
  try {
    return parse();
  } catch (error) {
    throw new HttpError(400, error instanceof Error ? error.message : "Invalid model profile request.");
  }
}
