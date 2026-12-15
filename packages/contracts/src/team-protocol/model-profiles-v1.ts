import { isDynamicRecord } from "../runtime-values";
import { adminRoute, type OptionalRouteCodec } from "./admin-wire";
import { teamRoutePathname } from "./route-pathname";
import { decodeTeamProtocolV2Json, type TeamProtocolV2Json } from "./webrtc-framing";

// Model profile routes carry the profile id in the path, so they cannot live in the exact-path optional route map:
// GET/POST /v1/model-profiles, GET /v1/model-profiles/section-defaults,
// PATCH/DELETE /v1/model-profiles/:id and POST /v1/model-profiles/:id/apply.
// The codec only checks the JSON shape; the route validates every field (parseCreate/Update/ApplyModelProfileInput).
export function isModelProfilesRoute(path: string): boolean {
  return /^\/v1\/model-profiles(?:\/[^/]+(?:\/apply)?)?$/u.test(teamRoutePathname(path));
}

const jsonObject = (value: unknown): TeamProtocolV2Json => {
  const decoded = decodeTeamProtocolV2Json(value);
  if (!isDynamicRecord(decoded)) throw new Error("Invalid model profile request.");
  return decoded;
};

const jsonResponse = (value: unknown): TeamProtocolV2Json =>
  value === undefined ? null : decodeTeamProtocolV2Json(value);

export const MODEL_PROFILES_CODEC: OptionalRouteCodec = adminRoute(jsonObject, jsonResponse);
