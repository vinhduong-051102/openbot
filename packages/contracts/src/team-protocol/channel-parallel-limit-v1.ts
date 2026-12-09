import { isChannelParallelLimit } from "../ipc-chat-channels";
import { isDynamicRecord } from "../runtime-values";
import { CHANNEL_ROUTES } from "./channels-v1";
import type { TeamProtocolV2Json } from "./webrtc-framing";

export const CHANNEL_PARALLEL_LIMIT_CAPABILITY = "channel-parallel-limit-v1";

function parallelLimit(value: unknown, draft: boolean): { [key: string]: TeamProtocolV2Json } {
  if (!isDynamicRecord(value) || value.parallelLimit === undefined) return {};
  if (draft && value.parallelLimit === null) return { parallelLimit: null };
  if (!isChannelParallelLimit(value.parallelLimit)) throw new Error("Invalid channel parallel limit.");
  return { parallelLimit: value.parallelLimit };
}

function withParallelLimit(projected: TeamProtocolV2Json, source: unknown, draft = false): TeamProtocolV2Json {
  if (!isDynamicRecord(projected)) return projected;
  return { ...projected, ...parallelLimit(source, draft) };
}

function pathname(path: string): string {
  return new URL(path, "http://openbot.invalid").pathname;
}

export function withChannelDraftParallelLimit(
  path: string,
  projected: TeamProtocolV2Json,
  source: unknown,
): TeamProtocolV2Json {
  if (pathname(path) !== CHANNEL_ROUTES.command || !isDynamicRecord(projected) || projected.type !== "save")
    return projected;
  if (!isDynamicRecord(source) || !isDynamicRecord(projected.draft)) return projected;
  return { ...projected, draft: withParallelLimit(projected.draft, source.draft, true) };
}

export function withChannelParallelLimit(
  path: string,
  projected: TeamProtocolV2Json,
  source: unknown,
): TeamProtocolV2Json {
  const route = pathname(path);
  if (route === CHANNEL_ROUTES.command) return withParallelLimit(projected, source);
  if (route === CHANNEL_ROUTES.read) {
    if (!isDynamicRecord(projected) || !isDynamicRecord(source)) return projected;
    return { ...projected, channel: withParallelLimit(projected.channel ?? null, source.channel) };
  }
  if (route !== CHANNEL_ROUTES.list || !Array.isArray(projected) || !Array.isArray(source)) return projected;
  return projected.map((summary, index) => withParallelLimit(summary, source[index]));
}
