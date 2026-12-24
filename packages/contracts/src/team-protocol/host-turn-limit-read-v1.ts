import { type AdminDecoder, adminRoute, empty, fields, type OptionalRouteCodec } from "./admin-wire";

export const HOST_TURN_LIMIT_READ_CAPABILITY = "host-turn-limit-read-v1";

export const HOST_TURN_LIMIT_READ_ROUTE = "/v1/admin/host/turn-limits/effective";

const turnLimit: AdminDecoder = (input) => {
  if (input === "unlimited") return input;
  if (typeof input !== "number" || !Number.isInteger(input) || input < 1 || input > 1_024)
    throw new Error("Invalid turn limit.");
  return input;
};

export const HOST_TURN_LIMIT_READ_CODECS: ReadonlyMap<string, OptionalRouteCodec> = new Map([
  [HOST_TURN_LIMIT_READ_ROUTE, adminRoute(empty, fields({ turnLimit }))],
]);
