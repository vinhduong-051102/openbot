import { IncomingMessage, ServerResponse } from "node:http";
import { Socket } from "node:net";
import { Effect } from "effect";
import { describe, expect, it } from "vitest";
import { HttpError } from "./http-error";
import type { TeamApiRequestContext } from "./request-context";
import { readJson } from "./request-helpers";
import { type ModelProfilesRouteAgents, routeModelProfiles } from "./route-model-profiles";

function ctx(method: string, path: string, body: unknown): { context: TeamApiRequestContext; sent: number[] } {
  const sent: number[] = [];
  const payload = Buffer.from(JSON.stringify(body));
  const request = new IncomingMessage(new Socket());
  request.method = method;
  request.url = path;
  request.headers = { "content-type": "application/json", "content-length": String(payload.length) };
  request.push(payload);
  request.push(null);
  const context: TeamApiRequestContext = {
    request,
    response: new ServerResponse(request),
    method,
    url: new URL(path, "http://localhost"),
    protocol: 1,
    capabilities: new Set(),
    member: {
      id: "m",
      username: "m",
      email: null,
      name: null,
      role: "owner",
      createdAt: "2026-12-15T00:00:00.000Z",
      disabled: false,
    },
    token: "t",
    sessionId: "s",
    sessionExpiresAt: "2026-12-16T00:00:00.000Z",
    fromChrome: false,
    sentMessage: () => undefined,
    agentLevel: () => "manage",
    json: (status) => {
      sent.push(status);
      return "handled";
    },
    empty: (status) => {
      sent.push(status);
      return "handled";
    },
  };
  return { context, sent };
}

const profile = {
  id: "mp_a",
  name: "Main",
  autoReturn: true,
  entries: [{ provider: "claude" as const, model: "m", minRemainingPercent: 15, windowScope: "any" as const }],
  createdAt: "2026-12-15T00:00:00.000Z",
  updatedAt: "2026-12-15T00:00:00.000Z",
};

function agents(calls: string[]): ModelProfilesRouteAgents {
  return {
    listModelProfiles: () => [profile],
    createModelProfile: () => {
      calls.push("create");
      return Effect.succeed(profile);
    },
    updateModelProfile: () => {
      calls.push("update");
      return Effect.succeed(profile);
    },
    deleteModelProfile: () => {
      calls.push("delete");
      return Effect.void;
    },
  };
}

const outcome = async (promise: Promise<unknown>): Promise<number> => {
  try {
    await promise;
    return 0;
  } catch (error) {
    return error instanceof HttpError ? error.status : -1;
  }
};

describe("model profile write routes through the real readJson", () => {
  it("POST create and PATCH reach the service with a valid object body", async () => {
    const calls: string[] = [];
    const create = ctx("POST", "/v1/model-profiles", { name: "x", entries: [{ provider: "claude", model: "m" }] });
    expect(await routeModelProfiles(create.context, agents(calls))).toBe("handled");
    expect(create.sent).toEqual([201]);
    const patch = ctx("PATCH", "/v1/model-profiles/mp_a", { name: "renamed" });
    expect(await routeModelProfiles(patch.context, agents(calls))).toBe("handled");
    expect(patch.sent).toEqual([200]);
    expect(calls).toEqual(["create", "update"]);
  });

  it("PATCH and DELETE of an unknown profile answer 404 and never reach the service", async () => {
    const calls: string[] = [];
    expect(
      await outcome(routeModelProfiles(ctx("PATCH", "/v1/model-profiles/mp_x", { name: "n" }).context, agents(calls))),
    ).toBe(404);
    expect(await outcome(routeModelProfiles(ctx("DELETE", "/v1/model-profiles/mp_x", {}).context, agents(calls)))).toBe(
      404,
    );
    expect(calls).toEqual([]);
  });

  it("DELETE of an existing profile answers 204", async () => {
    const calls: string[] = [];
    const del = ctx("DELETE", "/v1/model-profiles/mp_a", {});
    await routeModelProfiles(del.context, agents(calls));
    expect(del.sent).toEqual([204]);
    expect(calls).toEqual(["delete"]);
  });

  it.each([
    ["POST", "/v1/model-profiles"],
    ["PATCH", "/v1/model-profiles/mp_a"],
    ["POST", "/v1/model-profiles/mp_a/apply"],
  ])("%s %s with an array, string or null body is 400 and the service is not called", async (method, path) => {
    for (const body of [[1], "text", null]) {
      const calls: string[] = [];
      expect(await outcome(routeModelProfiles(ctx(method, path, body).context, agents(calls)))).toBe(400);
      expect(calls).toEqual([]);
    }
  });

  it("other Team protocol routes keep decoding (retry-turn side route and an exact-path admin route)", async () => {
    const retry = ctx("POST", "/v1/agents/agent-1/retry-turn", { turnId: "turn-1" });
    await expect(readJson(retry.context.request)).resolves.toEqual({ turnId: "turn-1" });
    const admin = ctx("POST", "/v1/zzz-not-a-route", {});
    expect(await outcome(readJson(admin.context.request))).toBe(400);
  });
});
