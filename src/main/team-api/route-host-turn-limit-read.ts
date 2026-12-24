import { effectiveHostTurnLimit } from "@openbot/contracts/ipc";
import {
  HOST_TURN_LIMIT_READ_CAPABILITY,
  HOST_TURN_LIMIT_READ_ROUTE,
} from "@openbot/contracts/team-protocol/host-turn-limit-read-v1";
import { sourceText } from "@openbot/i18n/source";
import type { TeamApiAdmin } from "./dependencies";
import { HttpError } from "./http-error";
import type { RouteOutcome, TeamApiRequestContext } from "./request-context";
import { readJson } from "./request-helpers";

export async function routeHostTurnLimitRead(
  context: TeamApiRequestContext,
  admin: TeamApiAdmin | undefined,
): Promise<RouteOutcome> {
  const { method, url, capabilities, request, json } = context;
  if (method !== "POST" || url.pathname !== HOST_TURN_LIMIT_READ_ROUTE) return "unmatched";
  const turnLimits = admin?.turnLimits;
  if (!turnLimits || !capabilities.has(HOST_TURN_LIMIT_READ_CAPABILITY))
    throw new HttpError(400, sourceText("error.team.hostTurnLimitsUnsupported"));
  await readJson(request);
  return json(200, effectiveHostTurnLimit(turnLimits.get()));
}
