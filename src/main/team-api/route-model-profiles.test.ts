import { IncomingMessage, ServerResponse } from "node:http";
import { Socket } from "node:net";
import type { ApplyModelProfileInput } from "@openbot/contracts/ipc";
import { Effect } from "effect";
import { describe, expect, it } from "vitest";
import { AgentLifecycleFailed } from "../../backend/agent-service";
import { HttpError } from "./http-error";
import type { TeamApiRequestContext } from "./request-context";
import { type ModelProfilesRouteAgents, routeModelProfiles } from "./route-model-profiles";

interface Sent {
  status: number;
  body: unknown;
}

function jsonRequest(method: string, path: string, body: unknown): IncomingMessage {
  const payload = Buffer.from(JSON.stringify(body));
  const request = new IncomingMessage(new Socket());
  request.method = method;
  request.url = path;
  request.headers = { "content-type": "application/json", "content-length": String(payload.length) };
  request.push(payload);
  request.push(null);
  return request;
}

function context(
  method: string,
  path: string,
  body: unknown,
  role: "owner" | "admin" | "member" = "owner",
): { ctx: TeamApiRequestContext; sent: Sent[] } {
  const sent: Sent[] = [];
  const request = jsonRequest(method, path, body ?? {});
  const ctx: TeamApiRequestContext = {
    request,
    response: new ServerResponse(request),
    method,
    url: new URL(path, "http://localhost"),
    protocol: 1,
    capabilities: new Set(),
    member: {
      id: "member",
      username: "member",
      email: null,
      name: null,
      role,
      createdAt: "2026-12-15T00:00:00.000Z",
      disabled: false,
    },
    token: "token",
    sessionId: "session",
    sessionExpiresAt: "2026-12-16T00:00:00.000Z",
    fromChrome: false,
    sentMessage: () => undefined,
    agentLevel: () => "manage",
    json: (status: number, value: object | null) => {
      sent.push({ status, body: value });
      return "handled";
    },
    empty: (status: number) => {
      sent.push({ status, body: null });
      return "handled";
    },
  };
  return { ctx, sent };
}

// Bodies go through the real readJson, so these tests also cover the Team protocol codec for these routes.
const PROFILE = "mp_abc123";

function fakeAgents(calls: ApplyModelProfileInput[] = []): ModelProfilesRouteAgents {
  return {
    listModelProfiles: () => [
      {
        id: PROFILE,
        name: "Main",
        autoReturn: true,
        entries: [{ provider: "claude", model: "m", minRemainingPercent: 15, windowScope: "any" }],
        createdAt: "2026-12-15T00:00:00.000Z",
        updatedAt: "2026-12-15T00:00:00.000Z",
      },
    ],
    listModelProfileSectionDefaults: () => ({ sec: { profileId: PROFILE, autoApplyNew: true } }),
    applyModelProfile: (input: ApplyModelProfileInput) => {
      calls.push(input);
      if (input.profileId !== null && input.profileId !== PROFILE) {
        return Effect.fail(new AgentLifecycleFailed({ operation: "applyModelProfile", cause: new Error("not found") }));
      }
      return Effect.succeed({
        profileId: input.profileId,
        dryRun: input.dryRun === true,
        updated: [],
        skipped: [],
        failed: [],
      });
    },
  };
}

async function status(promise: Promise<unknown>): Promise<number | "other"> {
  try {
    await promise;
    return 200;
  } catch (error) {
    return error instanceof HttpError ? error.status : "other";
  }
}

describe("Team API model profile apply routes", () => {
  it("GET section-defaults returns the defaults", async () => {
    const { ctx, sent } = context("GET", "/v1/model-profiles/section-defaults", null);
    expect(await routeModelProfiles(ctx, fakeAgents())).toBe("handled");
    expect(sent[0]).toEqual({
      status: 200,
      body: { sectionDefaults: { sec: { profileId: PROFILE, autoApplyNew: true } } },
    });
  });

  it("GET section-defaults is 400 when the host has no model profile API", async () => {
    const { ctx } = context("GET", "/v1/model-profiles/section-defaults", null);
    expect(await status(routeModelProfiles(ctx, {}))).toBe(400);
  });

  it("POST apply passes a parsed target, flags and the profile id to the service", async () => {
    const calls: ApplyModelProfileInput[] = [];
    const { ctx, sent } = context("POST", `/v1/model-profiles/${PROFILE}/apply`, {
      target: { sectionId: "sec", includeSubsections: true },
      overwrite: true,
      autoApplyNew: true,
      dryRun: true,
    });
    expect(await routeModelProfiles(ctx, fakeAgents(calls))).toBe("handled");
    expect(sent[0]?.status).toBe(200);
    expect(calls).toHaveLength(1);
    expect(calls[0]?.profileId).toBe(PROFILE);
    expect(calls[0]?.target).toEqual({ sectionId: "sec", includeSubsections: true });
    expect(calls[0]?.overwrite).toBe(true);
    expect(calls[0]?.dryRun).toBe(true);
  });

  it("POST apply with remove:true sends profileId null", async () => {
    const calls: ApplyModelProfileInput[] = [];
    const { ctx } = context("POST", `/v1/model-profiles/${PROFILE}/apply`, {
      target: { agentIds: ["a1"] },
      remove: true,
    });
    await routeModelProfiles(ctx, fakeAgents(calls));
    expect(calls[0]?.profileId).toBeNull();
  });

  it.each([
    ["no target", {}],
    ["empty target object", { target: {} }],
    ["two targets", { target: { agentIds: ["a"], sectionId: "s" } }],
    ["agentIds not an array", { target: { agentIds: "a" } }],
    ["non-boolean overwrite", { target: { agentIds: ["a"] }, overwrite: "yes" }],
    ["non-boolean remove", { target: { agentIds: ["a"] }, remove: "yes" }],
  ])("POST apply rejects invalid input with 400 (%s)", async (_name, body) => {
    const calls: ApplyModelProfileInput[] = [];
    const { ctx } = context("POST", `/v1/model-profiles/${PROFILE}/apply`, body);
    expect(await status(routeModelProfiles(ctx, fakeAgents(calls)))).toBe(400);
    expect(calls).toHaveLength(0);
  });

  it("POST apply rejects a malformed profile id with 400", async () => {
    const { ctx } = context("POST", "/v1/model-profiles/not%20valid/apply", { target: { agentIds: ["a"] } });
    expect(await status(routeModelProfiles(ctx, fakeAgents()))).toBe(400);
  });

  it("POST apply is 403 for non-admin members and 400 when the host lacks the API", async () => {
    const forbidden = context("POST", `/v1/model-profiles/${PROFILE}/apply`, { target: { agentIds: ["a"] } }, "member");
    expect(await status(routeModelProfiles(forbidden.ctx, fakeAgents()))).toBe(403);
    const missing = context("POST", `/v1/model-profiles/${PROFILE}/apply`, { target: { agentIds: ["a"] } });
    expect(await status(routeModelProfiles(missing.ctx, {}))).toBe(400);
  });

  it("POST apply for an unknown profile answers 404 without calling the service", async () => {
    const calls: ApplyModelProfileInput[] = [];
    const { ctx } = context("POST", "/v1/model-profiles/mp_missing/apply", { target: { agentIds: ["a"] } });
    expect(await status(routeModelProfiles(ctx, fakeAgents(calls)))).toBe(404);
    expect(calls).toHaveLength(0);
  });

  it("POST apply with remove:true does not need the profile to exist", async () => {
    const calls: ApplyModelProfileInput[] = [];
    const { ctx } = context("POST", "/v1/model-profiles/mp_missing/apply", {
      target: { agentIds: ["a"] },
      remove: true,
    });
    expect(await routeModelProfiles(ctx, fakeAgents(calls))).toBe("handled");
    expect(calls[0]?.profileId).toBeNull();
  });
});
