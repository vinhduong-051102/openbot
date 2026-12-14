import { isModelProfileId } from "@openbot/contracts/ipc";
import type { AgentService } from "../../backend/agent-service";
import { runCauseEffect } from "../../backend/effect-boundary";
import { parseCreateModelProfileInput, parseUpdateModelProfileInput } from "../ipc/model-profile-inputs";
import { HttpError } from "./http-error";
import type { RouteOutcome, TeamApiRequestContext } from "./request-context";
import { readJson, requireAdmin } from "./request-helpers";

export type ModelProfilesRouteAgents = Partial<
  Pick<AgentService, "listModelProfiles" | "createModelProfile" | "updateModelProfile" | "deleteModelProfile">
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

  const profileMatch = url.pathname.match(/^\/v1\/model-profiles\/([^/]+)$/);
  if (profileMatch) {
    const profileId = decodeURIComponent(profileMatch[1] ?? "");
    if (!isModelProfileId(profileId)) throw new HttpError(400, "Invalid model profile id.");

    if (method === "PATCH") {
      requireAdmin(member);
      if (!agents.updateModelProfile) throw new HttpError(400, "Model profiles are not available on this host.");
      const body = await readJson(request);
      const input = parseOr400(() => parseUpdateModelProfileInput({ ...body, id: profileId }));
      const updated = await runCauseEffect(agents.updateModelProfile(input));
      return json(200, updated);
    }

    if (method === "DELETE") {
      requireAdmin(member);
      if (!agents.deleteModelProfile) throw new HttpError(400, "Model profiles are not available on this host.");
      await runCauseEffect(agents.deleteModelProfile(profileId));
      return empty(204);
    }
  }

  return "unmatched";
}

function parseOr400<T>(parse: () => T): T {
  try {
    return parse();
  } catch (error) {
    throw new HttpError(400, error instanceof Error ? error.message : "Invalid model profile request.");
  }
}
