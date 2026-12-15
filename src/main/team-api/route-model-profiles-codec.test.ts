import { IncomingMessage } from "node:http";
import { Socket } from "node:net";
import { describe, expect, it } from "vitest";
import { readJson } from "./request-helpers";

function request(method: string, path: string, body: unknown, protocol?: number): IncomingMessage {
  const payload = Buffer.from(JSON.stringify(body));
  const message = new IncomingMessage(new Socket());
  message.method = method;
  message.url = path;
  message.headers = {
    "content-type": "application/json",
    "content-length": String(payload.length),
    ...(protocol === undefined ? {} : { "openbot-protocol-version": String(protocol) }),
  };
  message.push(payload);
  message.push(null);
  return message;
}

// readJson decodes bodies through the Team protocol codecs. Model profile write routes have their own side-route
// codec, which only requires a JSON object; field validation stays in routeModelProfiles.
describe("Team API codec for model profile write routes (readJson)", () => {
  it("accepts POST /v1/model-profiles/:id/apply", async () => {
    const body = { target: { agentIds: ["a"] } };
    await expect(readJson(request("POST", "/v1/model-profiles/mp_a/apply", body))).resolves.toEqual(body);
  });
  it("accepts POST /v1/model-profiles (pre-existing create route)", async () => {
    const body = { name: "x", entries: [{ provider: "claude", model: "m" }] };
    await expect(readJson(request("POST", "/v1/model-profiles", body))).resolves.toEqual(body);
  });
  it("accepts PATCH /v1/model-profiles/:id", async () => {
    const body = { name: "renamed", description: null };
    await expect(readJson(request("PATCH", "/v1/model-profiles/mp_a", body))).resolves.toEqual(body);
  });
  it.each([1, 3, 8])("accepts the apply body under Team protocol %i", async (protocol) => {
    const body = { target: { sectionId: "s", includeSubsections: true }, dryRun: true };
    await expect(readJson(request("POST", "/v1/model-profiles/mp_a/apply", body, protocol))).resolves.toEqual(body);
  });
  it.each([
    ["an array", [1, 2]],
    ["a string", "x"],
    ["null", null],
  ])("still rejects a body that is %s with 400", async (_name, body) => {
    await expect(readJson(request("POST", "/v1/model-profiles/mp_a/apply", body))).rejects.toMatchObject({
      status: 400,
    });
  });
});
