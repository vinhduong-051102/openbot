import { rm } from "node:fs/promises";
import type { IncomingMessage } from "node:http";
import { parseApplyInstanceTransferInput, parseExportInstanceInput } from "@openbot/contracts/ipc";
import {
  INSTANCE_TRANSFER_FULL_COPY_CAPABILITY,
  INSTANCE_TRANSFER_FULL_COPY_ROUTES,
} from "@openbot/contracts/team-protocol/instance-transfer-full-copy-v1";
import {
  INSTANCE_TRANSFER_CAPABILITY,
  INSTANCE_TRANSFER_REMOTE_BYTES,
  INSTANCE_TRANSFER_ROUTES,
} from "@openbot/contracts/team-protocol/instance-transfer-v1";
import {
  parseSessionConfigRequest,
  SESSION_CONFIG_CAPABILITY,
  SESSION_CONFIG_ROUTE,
} from "@openbot/contracts/team-protocol/session-sync-config-v1";
import {
  parseSessionFoldersRequest,
  SESSION_FOLDERS_CAPABILITY,
  SESSION_FOLDERS_ROUTE,
} from "@openbot/contracts/team-protocol/session-sync-folders-v1";
import {
  parseSessionRequest,
  SESSION_SYNC_CAPABILITY,
  SESSION_SYNC_ROUTE,
} from "@openbot/contracts/team-protocol/session-sync-v1";
import { sourceText } from "@openbot/i18n/source";
import { Effect } from "effect";
import { runCauseEffect } from "../../backend/effect-boundary";
import type { TeamApiInstanceTransfer } from "./dependencies";
import { HttpError } from "./http-error";
import type { RouteOutcome, TeamApiRequestContext } from "./request-context";
import { readBinary, readJson, requireAdmin, requireOwner, stringField } from "./request-helpers";
import { answer, previewForClient } from "./route-agent-import";
import { sendFile } from "./route-files";

const ROUTES: ReadonlySet<string> = new Set([
  ...Object.values(INSTANCE_TRANSFER_ROUTES),
  INSTANCE_TRANSFER_FULL_COPY_ROUTES.apply,
]);

function isPrivateTransport(request: IncomingMessage): boolean {
  const address = request.socket.remoteAddress?.replace(/^::ffff:/u, "") ?? "";
  const forwarded = request.headers["x-forwarded-proto"];
  return (address === "::1" || address.startsWith("127.")) && (forwarded === undefined || forwarded === "https");
}

export async function routeInstanceTransfer(
  context: TeamApiRequestContext,
  instanceTransfer: TeamApiInstanceTransfer | undefined,
  newAgentHidden: () => boolean,
): Promise<RouteOutcome> {
  const { method, url, capabilities, member, request, response, json } = context;
  if (method === "POST" && url.pathname === SESSION_SYNC_ROUTE) {
    requireOwner(member);
    if (!instanceTransfer?.sessionSync || !capabilities.has(SESSION_SYNC_CAPABILITY))
      throw new HttpError(400, sourceText("error.team.instanceTransferUnsupported"));
    const body = await readJson(request);
    let input: ReturnType<typeof parseSessionRequest>;
    try {
      input = parseSessionRequest(body);
    } catch {
      throw new HttpError(400, sourceText("error.team.instanceTransferUnsupported"));
    }
    return json(200, await instanceTransfer.sessionSync.request(input));
  }
  if (method === "POST" && url.pathname === SESSION_CONFIG_ROUTE) {
    requireOwner(member);
    if (!instanceTransfer?.sessionConnection || !capabilities.has(SESSION_CONFIG_CAPABILITY))
      throw new HttpError(400, sourceText("error.team.instanceTransferUnsupported"));
    if (!isPrivateTransport(request)) throw new HttpError(403, sourceText("error.team.instanceTransferUnsupported"));
    const body = await readJson(request);
    let input: ReturnType<typeof parseSessionConfigRequest>;
    try {
      input = parseSessionConfigRequest(body);
    } catch {
      throw new HttpError(400, sourceText("error.team.instanceTransferUnsupported"));
    }
    return json(200, await instanceTransfer.sessionConnection.request(input));
  }
  if (method === "POST" && url.pathname === SESSION_FOLDERS_ROUTE) {
    requireOwner(member);
    if (!instanceTransfer?.sessionSync || !capabilities.has(SESSION_FOLDERS_CAPABILITY))
      throw new HttpError(400, sourceText("error.team.instanceTransferUnsupported"));
    const body = await readJson(request);
    let input: ReturnType<typeof parseSessionFoldersRequest>;
    try {
      input = parseSessionFoldersRequest(body);
    } catch {
      throw new HttpError(400, sourceText("error.team.instanceTransferUnsupported"));
    }
    return json(200, await instanceTransfer.sessionSync.folders(input));
  }
  if (method !== "POST" || !ROUTES.has(url.pathname)) return "unmatched";
  if (!instanceTransfer || !capabilities.has(INSTANCE_TRANSFER_CAPABILITY))
    throw new HttpError(400, sourceText("error.team.instanceTransferUnsupported"));
  if (
    url.pathname === INSTANCE_TRANSFER_FULL_COPY_ROUTES.apply &&
    !capabilities.has(INSTANCE_TRANSFER_FULL_COPY_CAPABILITY)
  )
    throw new HttpError(400, sourceText("error.team.instanceTransferUnsupported"));
  requireAdmin(member);

  switch (url.pathname) {
    case INSTANCE_TRANSFER_ROUTES.summary:
      return json(200, await answer(() => runCauseEffect(instanceTransfer.summary()), 400));
    case INSTANCE_TRANSFER_ROUTES.export: {
      let input: ReturnType<typeof parseExportInstanceInput>;
      try {
        input = parseExportInstanceInput(await readJson(request));
      } catch (error) {
        throw new HttpError(400, error instanceof Error ? error.message : "Invalid export.");
      }
      const path = await answer(() => runCauseEffect(instanceTransfer.exportForMember(input, member.id)), 400);
      try {
        return await sendFile(response, path, null, (size) => ({
          "Content-Type": "application/zip",
          "Content-Length": String(size),
          "Content-Disposition": "attachment; filename*=UTF-8''openbot-transfer.zip",
          "X-Content-Type-Options": "nosniff",
        }));
      } finally {
        await rm(path, { force: true });
      }
    }
    case INSTANCE_TRANSFER_ROUTES.stage: {
      const read = () =>
        readBinary(request, INSTANCE_TRANSFER_REMOTE_BYTES).catch((error: unknown) => {
          if (error instanceof HttpError && error.status === 413)
            throw new HttpError(413, sourceText("error.import.transferRemoteTooLarge"));
          throw error;
        });
      const preview = await answer(() => runCauseEffect(instanceTransfer.stageUpload(read, member.id)), 400);
      return json(
        200,
        await previewForClient(preview, capabilities, (token) => instanceTransfer.discard(token, member.id)),
      );
    }
    case INSTANCE_TRANSFER_ROUTES.discard:
      await Effect.runPromise(instanceTransfer.discard(stringField(await readJson(request), "token"), member.id));
      return json(200, {});
    default: {
      const body = await readJson(request);
      if (newAgentHidden()) throw new HttpError(400, sourceText("error.team.newAgentProviderLocalOnly"));
      let input: ReturnType<typeof parseApplyInstanceTransferInput>;
      try {
        const { includeServerPreferences, ...v1 } = body;
        input = parseApplyInstanceTransferInput(
          url.pathname === INSTANCE_TRANSFER_FULL_COPY_ROUTES.apply ? { ...v1, includeServerPreferences } : v1,
        );
      } catch (error) {
        throw new HttpError(400, error instanceof Error ? error.message : "Invalid transfer.");
      }
      const timezone = typeof body.timezone === "string" ? body.timezone : undefined;
      const result = await answer(
        () =>
          runCauseEffect(
            instanceTransfer.apply(input, member.id, timezone, {
              id: member.id,
              name: member.name ?? "Team member",
            }),
          ),
        409,
      );
      return json(200, {
        ...result,
        agents: result.agents.map((agent) => ({ agentId: agent.id, name: agent.name })),
      });
    }
  }
}
