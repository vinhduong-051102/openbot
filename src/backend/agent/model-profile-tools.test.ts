import type {
  AgentModelOption,
  AgentSummary,
  ApplyModelProfileInput,
  CreateModelProfileInput,
  ModelProfile,
  ModelProfileSectionDefaults,
} from "@openbot/contracts/ipc";
import { Effect } from "effect";
import { describe, expect, it, vi } from "vitest";
import type { DynamicToolCallParams } from "../protocol";
import type { ToolApprovalDecision } from "./attention-registry";
import { handleModelProfileTool, type ModelProfileToolOptions } from "./model-profile-tools";

const ACCOUNT_ID = "a0123456789abcdef";

function model(provider: AgentModelOption["provider"], id: string): AgentModelOption {
  return {
    provider,
    id,
    name: id,
    description: "",
    defaultReasoningEffort: "medium",
    supportedReasoningEfforts: ["low", "medium", "high"],
  };
}

function profile(id: string, name: string): ModelProfile {
  return {
    id,
    name,
    autoReturn: true,
    entries: [{ provider: "claude", model: "claude-sonnet-4-6", minRemainingPercent: 15, windowScope: "any" }],
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  };
}

function setup(decision: ToolApprovalDecision = "accept") {
  const profiles: ModelProfile[] = [profile("mp_team", "Team")];
  const defaults: ModelProfileSectionDefaults = { "sec-team": { profileId: "mp_team", autoApplyNew: true } };
  const agents: Pick<AgentSummary, "id" | "name" | "modelProfileId">[] = [
    { id: "agent-1", name: "Writer", modelProfileId: "mp_team" },
    { id: "agent-2", name: "Coder", modelProfileId: null },
  ];
  const created: CreateModelProfileInput[] = [];
  const applied: ApplyModelProfileInput[] = [];
  const deleted: string[] = [];
  const approve = vi.fn((_reason: string) => Effect.succeed(decision));
  const options: ModelProfileToolOptions = {
    profiles: {
      list: () => profiles,
      sectionDefaults: () => defaults,
      sectionName: (sectionId) => (sectionId === "sec-team" ? "Team folder" : null),
      create: (input) =>
        Effect.sync(() => {
          created.push(input);
          const next = { ...profile(`mp_${profiles.length + 1}`, input.name), entries: [] };
          profiles.push(next);
          return next;
        }),
      update: (input) =>
        Effect.sync(() => {
          const found = profiles.find((item) => item.id === input.id);
          if (!found) throw new Error("missing");
          return { ...found, ...(input.name ? { name: input.name } : {}) };
        }),
      apply: (input) =>
        Effect.sync(() => {
          applied.push(input);
          return { profileId: input.profileId, dryRun: input.dryRun === true, updated: [], skipped: [], failed: [] };
        }),
      delete: (profileId) =>
        Effect.sync(() => {
          deleted.push(profileId);
        }),
    },
    listAgents: () => agents,
    listModels: () => [model("claude", "claude-sonnet-4-6"), model("codex", "gpt-5.4")],
    providerAccounts: (provider) => (provider === "codex" ? [{ id: ACCOUNT_ID, models: [] }] : undefined),
    providerStatuses: () => [],
    approve,
  };
  return { options, created, applied, deleted, approve };
}

function call(tool: string, args: unknown): DynamicToolCallParams {
  return { threadId: "thread", turnId: "turn", callId: "call", namespace: "openbot", tool, arguments: args };
}

async function run(tool: string, args: unknown, options: ModelProfileToolOptions) {
  const response = await Effect.runPromise(handleModelProfileTool(call(tool, args), options));
  const item = response.contentItems[0];
  return { success: response.success, body: JSON.parse(item && "text" in item ? item.text : "{}") };
}

describe("model profile chat tools", () => {
  it("lists profiles with their agents and folders", async () => {
    const { options } = setup();
    const { success, body } = await run("list_model_profiles", {}, options);
    expect(success).toBe(true);
    expect(body.profiles[0]).toMatchObject({
      id: "mp_team",
      agents: [{ agentId: "agent-1", name: "Writer" }],
      folders: [{ sectionId: "sec-team", name: "Team folder", autoApplyNew: true, includeSubsections: false }],
    });
  });

  it("creates a profile only from listed models, efforts and accounts", async () => {
    const { options, created } = setup();
    const ok = await run(
      "create_model_profile",
      {
        name: "Fallback",
        entries: [
          { provider: "claude", model: "claude-sonnet-4-6", reasoningEffort: "high" },
          { provider: "codex", model: "gpt-5.4", providerAccountId: ACCOUNT_ID, minRemainingPercent: 10 },
        ],
      },
      options,
    );
    expect(ok.success).toBe(true);
    expect(created[0]?.entries).toEqual([
      { provider: "claude", model: "claude-sonnet-4-6", reasoningEffort: "high" },
      { provider: "codex", model: "gpt-5.4", providerAccountId: ACCOUNT_ID, minRemainingPercent: 10 },
    ]);

    await expect(
      Effect.runPromise(
        handleModelProfileTool(
          call("create_model_profile", { name: "Bad", entries: [{ provider: "claude", model: "not-a-model" }] }),
          options,
        ),
      ),
    ).rejects.toThrow();
    const failure = await Effect.runPromise(
      Effect.flip(
        handleModelProfileTool(
          call("create_model_profile", {
            name: "Bad account",
            entries: [{ provider: "claude", model: "claude-sonnet-4-6", providerAccountId: ACCOUNT_ID }],
          }),
          options,
        ),
      ),
    );
    expect(String(failure.cause)).toMatch(/no account/);
    expect(created).toHaveLength(1);
  });

  it("refuses a new profile at the limit", async () => {
    const { options, created } = setup();
    const full = Array.from({ length: 100 }, (_, index) => profile(`mp_${index}`, `P${index}`));
    options.profiles.list = () => full;
    const { success, body } = await run(
      "create_model_profile",
      { name: "One more", entries: [{ provider: "claude", model: "claude-sonnet-4-6" }] },
      options,
    );
    expect(success).toBe(false);
    expect(body.error).toMatch(/at most 100/);
    expect(created).toEqual([]);
  });

  it("maps apply arguments to one target and rejects mixed targets", async () => {
    const { options, applied } = setup();
    await run(
      "apply_model_profile",
      { profileId: "mp_team", sectionId: "sec-team", includeSubsections: true, autoApplyNew: true, dryRun: true },
      options,
    );
    expect(applied[0]).toEqual({
      profileId: "mp_team",
      target: { sectionId: "sec-team", includeSubsections: true },
      autoApplyNew: true,
      dryRun: true,
    });
    await expect(
      Effect.runPromise(
        handleModelProfileTool(
          call("apply_model_profile", { profileId: "mp_team", agentIds: ["agent-1"], channelId: "c1" }),
          options,
        ),
      ),
    ).rejects.toThrow();
    await expect(
      Effect.runPromise(
        handleModelProfileTool(
          call("apply_model_profile", { profileId: "mp_team", agentIds: ["agent-1"], autoApplyNew: true }),
          options,
        ),
      ),
    ).rejects.toThrow();
    expect(applied).toHaveLength(1);
  });

  it("deletes only after the owner accepts a card that lists agents and folders", async () => {
    const accepted = setup("accept");
    const result = await run("delete_model_profile", { profileId: "mp_team" }, accepted.options);
    expect(result.body.status).toBe("deleted");
    expect(accepted.deleted).toEqual(["mp_team"]);
    const reason = accepted.approve.mock.calls[0]?.[0] ?? "";
    expect(reason).toContain("Team");
    expect(reason).toContain("Writer");
    expect(reason).toContain("Team folder");

    const declined = setup("decline");
    const refused = await run("delete_model_profile", { profileId: "mp_team" }, declined.options);
    expect(refused.body.status).toBe("declined");
    expect(declined.deleted).toEqual([]);
  });
});
