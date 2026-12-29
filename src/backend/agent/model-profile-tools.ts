import {
  AGENT_PROVIDERS,
  type AgentModelOption,
  type AgentProviderId,
  type AgentSummary,
  type ApplyModelProfileInput,
  type ApplyModelProfileResult,
  type CreateModelProfileInput,
  DEFAULT_PROVIDER_ACCOUNT_ID,
  MODEL_PROFILE_LIMIT,
  type ModelProfile,
  type ModelProfileEntryInput,
  type ModelProfileSectionDefaults,
  type ProviderAccountStatus,
  type UpdateModelProfileInput,
} from "@openbot/contracts/ipc";
import { sourceText } from "@openbot/i18n/source";
import { Effect } from "effect";
import type { z } from "zod";
import type { DynamicToolCallParams } from "../protocol";
import type { ToolApprovalDecision } from "./attention-registry";
import { type ProviderStatusRow, requestedToolModel } from "./model-tools";
import { type OpenBotToolResponse, openBotToolFailure, openBotToolResult } from "./openbot-tool-result";
import {
  applyModelProfileToolSchema,
  createModelProfileToolSchema,
  deleteModelProfileToolSchema,
  listModelProfilesToolSchema,
  profileToolErrorMessage,
  updateModelProfileToolSchema,
} from "./profile-tools";
import { ToolOperationFailed } from "./tool-operation";

/** Model profile operations the chat tools need. They only change model routing, never access or Computer Use. */
export interface ModelProfileToolHooks {
  list(): ModelProfile[];
  sectionDefaults(): ModelProfileSectionDefaults;
  sectionName(sectionId: string): string | null;
  create(input: CreateModelProfileInput): Effect.Effect<ModelProfile, ToolOperationFailed>;
  update(input: UpdateModelProfileInput): Effect.Effect<ModelProfile, ToolOperationFailed>;
  apply(input: ApplyModelProfileInput): Effect.Effect<ApplyModelProfileResult, ToolOperationFailed>;
  delete(profileId: string): Effect.Effect<void, ToolOperationFailed>;
}

type ProfileAgent = Pick<AgentSummary, "id" | "name" | "modelProfileId">;

export interface ModelProfileToolOptions {
  profiles: ModelProfileToolHooks;
  listAgents(): readonly ProfileAgent[];
  listModels(): AgentModelOption[];
  providerAccounts(provider: AgentProviderId): readonly Pick<ProviderAccountStatus, "id" | "models">[] | undefined;
  providerStatuses(): readonly ProviderStatusRow[];
  approve(reason: string): Effect.Effect<ToolApprovalDecision, ToolOperationFailed>;
}

type EntryArgument = z.infer<typeof createModelProfileToolSchema>["entries"][number];

/**
 * Checks each entry like list_models does: the provider has the model, the effort fits the model, and a named
 * account exists. Returns the entries with the listed model id.
 */
export function validatedModelProfileEntries(
  entries: readonly EntryArgument[],
  options: Pick<ModelProfileToolOptions, "listModels" | "providerAccounts" | "providerStatuses">,
): ModelProfileEntryInput[] {
  const accountOnly = AGENT_PROVIDERS.flatMap((id) =>
    (options.providerAccounts(id) ?? []).flatMap((account) => account.models ?? []),
  );
  const models = [...options.listModels(), ...accountOnly];
  const statuses = options.providerStatuses();
  return entries.map((entry, index) => {
    const label = `entries.${index}`;
    if (entry.providerAccountId !== undefined && entry.providerAccountId !== DEFAULT_PROVIDER_ACCOUNT_ID) {
      const accounts = options.providerAccounts(entry.provider) ?? [];
      if (!accounts.some((account) => account.id === entry.providerAccountId)) {
        throw new Error(
          `${label}.providerAccountId: ${entry.provider} has no account ${entry.providerAccountId}. Use an account id from list_models.`,
        );
      }
    }
    let chosen: AgentModelOption | null;
    try {
      chosen = requestedToolModel(
        { provider: entry.provider, model: entry.model, reasoningEffort: entry.reasoningEffort },
        models,
        statuses,
      );
    } catch (error) {
      throw new Error(`${label}: ${profileToolErrorMessage(error)}`);
    }
    if (!chosen) throw new Error(`${label}.model: ${entry.model} is not in list_models.`);
    return {
      provider: entry.provider,
      model: chosen.id,
      ...(entry.providerAccountId !== undefined ? { providerAccountId: entry.providerAccountId } : {}),
      ...(entry.reasoningEffort !== undefined ? { reasoningEffort: entry.reasoningEffort } : {}),
      ...(entry.minRemainingPercent !== undefined ? { minRemainingPercent: entry.minRemainingPercent } : {}),
      ...(entry.primaryMinRemainingPercent !== undefined
        ? { primaryMinRemainingPercent: entry.primaryMinRemainingPercent }
        : {}),
      ...(entry.secondaryMinRemainingPercent !== undefined
        ? { secondaryMinRemainingPercent: entry.secondaryMinRemainingPercent }
        : {}),
      ...(entry.windowScope !== undefined ? { windowScope: entry.windowScope } : {}),
    };
  });
}

function profileUsers(profileId: string, agents: readonly ProfileAgent[]) {
  return agents
    .filter((agent) => agent.modelProfileId === profileId)
    .map((agent) => ({ agentId: agent.id, name: agent.name }));
}

function profileFolders(profileId: string, profiles: ModelProfileToolHooks) {
  return Object.entries(profiles.sectionDefaults())
    .filter(([, value]) => value.profileId === profileId)
    .map(([sectionId, value]) => ({
      sectionId,
      name: profiles.sectionName(sectionId) ?? sectionId,
      autoApplyNew: value.autoApplyNew,
      includeSubsections: value.includeSubsections === true,
    }));
}

function profilePayload(profile: ModelProfile, options: ModelProfileToolOptions) {
  return {
    id: profile.id,
    name: profile.name,
    ...(profile.description ? { description: profile.description } : {}),
    autoReturn: profile.autoReturn,
    entries: profile.entries,
    agents: profileUsers(profile.id, options.listAgents()),
    folders: profileFolders(profile.id, options.profiles),
  };
}

function applyArguments(args: z.infer<typeof applyModelProfileToolSchema>): ApplyModelProfileInput {
  const target: ApplyModelProfileInput["target"] =
    args.agentIds !== undefined
      ? { agentIds: args.agentIds }
      : args.sectionId !== undefined
        ? {
            sectionId: args.sectionId,
            ...(args.includeSubsections !== undefined ? { includeSubsections: args.includeSubsections } : {}),
          }
        : { channelId: args.channelId ?? "" };
  return {
    profileId: args.profileId,
    target,
    ...(args.overwrite !== undefined ? { overwrite: args.overwrite } : {}),
    ...(args.autoApplyNew !== undefined ? { autoApplyNew: args.autoApplyNew } : {}),
    ...(args.dryRun !== undefined ? { dryRun: args.dryRun } : {}),
  };
}

function requireProfile(profiles: ModelProfileToolHooks, profileId: string): ModelProfile {
  const profile = profiles.list().find((candidate) => candidate.id === profileId);
  if (!profile) throw new Error(`Model profile not found: ${profileId}. Use an id from list_model_profiles.`);
  return profile;
}

export const handleModelProfileTool = Effect.fn("ModelProfileTools.handle")(
  function* (
    params: DynamicToolCallParams,
    options: ModelProfileToolOptions,
  ): Effect.fn.Return<OpenBotToolResponse, ToolOperationFailed> {
    const { profiles } = options;

    if (params.tool === "list_model_profiles") {
      listModelProfilesToolSchema.parse(params.arguments ?? {}, { reportInput: true });
      const list = profiles.list();
      return openBotToolResult({
        profiles: list.map((profile) => profilePayload(profile, options)),
        limit: MODEL_PROFILE_LIMIT,
      });
    }

    if (params.tool === "create_model_profile") {
      const args = createModelProfileToolSchema.parse(params.arguments, { reportInput: true });
      if (profiles.list().length >= MODEL_PROFILE_LIMIT) {
        return openBotToolFailure(
          `OpenBot keeps at most ${MODEL_PROFILE_LIMIT} model profiles. Reuse or update one from list_model_profiles, or ask the user to delete one.`,
        );
      }
      const entries = validatedModelProfileEntries(args.entries, options);
      const created = yield* profiles.create({
        name: args.name,
        ...(args.description ? { description: args.description } : {}),
        ...(args.autoReturn !== undefined ? { autoReturn: args.autoReturn } : {}),
        entries,
      });
      return openBotToolResult({
        profile: profilePayload(created, options),
        next: "Use apply_model_profile to give it to agents or a folder.",
      });
    }

    if (params.tool === "update_model_profile") {
      const args = updateModelProfileToolSchema.parse(params.arguments, { reportInput: true });
      if ([args.name, args.description, args.autoReturn, args.entries].every((value) => value === undefined)) {
        throw new Error("Pass at least one of name, description, autoReturn or entries.");
      }
      requireProfile(profiles, args.profileId);
      const entries = args.entries === undefined ? undefined : validatedModelProfileEntries(args.entries, options);
      const updated = yield* profiles.update({
        id: args.profileId,
        ...(args.name !== undefined ? { name: args.name } : {}),
        ...(args.description !== undefined ? { description: args.description || null } : {}),
        ...(args.autoReturn !== undefined ? { autoReturn: args.autoReturn } : {}),
        ...(entries !== undefined ? { entries } : {}),
      });
      return openBotToolResult({ profile: profilePayload(updated, options) });
    }

    if (params.tool === "apply_model_profile") {
      const args = applyModelProfileToolSchema.parse(params.arguments, { reportInput: true });
      if (args.profileId !== null) requireProfile(profiles, args.profileId);
      const result = yield* profiles.apply(applyArguments(args));
      return openBotToolResult({
        ...result,
        ...(result.dryRun ? { next: "Nothing changed. Call again without dryRun to apply." } : {}),
        ...(result.updated.length > 0 && !result.dryRun
          ? { note: "Idle agents switch model now; busy agents after their current turn." }
          : {}),
        ...(result.skipped.some((skip) => skip.reason === "has-other-profile") && !args.overwrite
          ? { overwriteHint: "Agents with another profile kept it. Pass overwrite true only if the user asks." }
          : {}),
      });
    }

    if (params.tool === "delete_model_profile") {
      const args = deleteModelProfileToolSchema.parse(params.arguments, { reportInput: true });
      const profile = requireProfile(profiles, args.profileId);
      const agents = profileUsers(profile.id, options.listAgents());
      const folders = profileFolders(profile.id, profiles);
      const none = sourceText("status.agent.modelProfileNone");
      const decision = yield* options.approve(
        sourceText("status.agent.deleteModelProfile", {
          profile: profile.name,
          agents: agents.length > 0 ? agents.map((agent) => agent.name).join(", ") : none,
          folders: folders.length > 0 ? folders.map((folder) => folder.name).join(", ") : none,
        }),
      );
      if (decision === "cancel")
        return openBotToolResult({ status: "cancelled", next: "Nobody answered the card, so the profile stays." });
      if (decision !== "accept")
        return openBotToolResult({
          status: "declined",
          next: "The user selected Deny, so the profile stays. Do not delete it another way, and do not ask again for this request.",
        });
      yield* profiles.delete(profile.id);
      return openBotToolResult({
        status: "deleted",
        profileId: profile.id,
        name: profile.name,
        agentsWithoutProfile: agents,
        foldersWithoutDefault: folders.map(({ sectionId, name }) => ({ sectionId, name })),
      });
    }

    return openBotToolFailure(`Unknown model profile tool: ${params.tool}`);
  },
  Effect.catchDefect((cause) => Effect.fail(new ToolOperationFailed({ cause }))),
);
