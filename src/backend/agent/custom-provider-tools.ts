import { INPUT_LIMITS } from "@openbot/contracts/input-limits";
import {
  type AgentSummary,
  API_KEY_NAME_PATTERN,
  CUSTOM_PROVIDER_HARNESSES,
  CUSTOM_PROVIDER_ID_PATTERN,
  CUSTOM_PROVIDER_LIMITS,
  type CustomProviderModel,
  type CustomProviderResult,
  type CustomProviderSummary,
  type DiscoverModelsInput,
  type DiscoverModelsResult,
  isCustomProviderHarness,
  isNewCustomProviderId,
  type SaveCustomProviderInput,
  sameCustomProviderOrigin,
  type UpdateCustomProviderInput,
} from "@openbot/contracts/ipc";
import { sourceText } from "@openbot/i18n/source";
import { redactText } from "@openbot/logging";
import { Effect, Schema } from "effect";
import { z } from "zod";
import type { DynamicToolCallParams } from "../protocol";
import type { ToolApprovalDecision } from "./attention-registry";
import { type OpenBotToolResponse, openBotToolFailure, openBotToolResult } from "./openbot-tool-result";
import { ToolOperationFailed } from "./tool-operation";

/** A model list request that the server refused or could not answer. notFound is true for an HTTP 404. */
export class CustomProviderProbeFailed extends Schema.TaggedError<CustomProviderProbeFailed>()(
  "CustomProviderProbeFailed",
  { message: Schema.String, notFound: Schema.Boolean },
) {}

/**
 * Custom provider operations that the chat tools need. They change only the provider configuration: never agent
 * access, Computer Use, or the model of an agent. Inputs carry key values that the router read from the Vault; no
 * result carries one.
 */
export interface CustomProviderToolHooks {
  list(): CustomProviderSummary[];
  /** Throws when the input is not a valid new provider. */
  checkSave(input: SaveCustomProviderInput): void;
  save(input: SaveCustomProviderInput): Effect.Effect<CustomProviderResult, ToolOperationFailed>;
  /** Throws when the store would refuse the update, such as a saved key for a new address. */
  checkUpdate(input: UpdateCustomProviderInput): void;
  update(input: UpdateCustomProviderInput): Effect.Effect<CustomProviderResult, ToolOperationFailed>;
  remove(id: string): Effect.Effect<CustomProviderResult, ToolOperationFailed>;
  discover(input: DiscoverModelsInput): Effect.Effect<DiscoverModelsResult, CustomProviderProbeFailed>;
}

type ProviderAgent = Pick<AgentSummary, "id" | "name" | "provider" | "model" | "backupModels">;

export interface CustomProviderToolOptions {
  providers: CustomProviderToolHooks;
  listAgents(): readonly ProviderAgent[];
  /** Reads a key value from the Vault (or the agent's own keys) by name, and masks it in logs. */
  apiKey(name: string): Effect.Effect<string | null>;
  approve(reason: string): Effect.Effect<ToolApprovalDecision, ToolOperationFailed>;
}

const providerIdArgument = z
  .string()
  .max(INPUT_LIMITS.identifier)
  .regex(CUSTOM_PROVIDER_ID_PATTERN)
  .describe("An id from list_custom_providers.");

const baseUrlArgument = z
  .string()
  .trim()
  .min(1)
  .max(CUSTOM_PROVIDER_LIMITS.baseUrl)
  .describe("The OpenAI-compatible address the user gave, often ending in /v1. Do not add /v1 yourself.");

const apiKeyNameArgument = z
  .string()
  .regex(API_KEY_NAME_PATTERN)
  .describe("The NAME of a key from list_api_keys, never the key itself.");

const modelArgument = z
  .object({
    id: z.string().trim().min(1).max(INPUT_LIMITS.identifier),
    name: z.string().trim().min(1).max(INPUT_LIMITS.modelName).optional(),
  })
  .strict();

const modelsArgument = z.array(modelArgument).min(1).max(CUSTOM_PROVIDER_LIMITS.models);

export const listCustomProvidersToolSchema = z.object({}).strict();

export const createCustomProviderToolSchema = z
  .object({
    name: z.string().trim().min(1).max(INPUT_LIMITS.agentName),
    baseUrl: baseUrlArgument,
    apiKeyName: apiKeyNameArgument.optional(),
    models: modelsArgument,
    harness: z.enum(CUSTOM_PROVIDER_HARNESSES).optional().describe("Omit it for the default, opencode."),
  })
  .strict();

export const updateCustomProviderToolSchema = z
  .object({
    providerId: providerIdArgument,
    name: z.string().trim().min(1).max(INPUT_LIMITS.agentName).optional(),
    baseUrl: baseUrlArgument.optional(),
    apiKeyName: apiKeyNameArgument.optional(),
    models: modelsArgument.optional(),
  })
  .strict()
  .refine(
    (args) => [args.name, args.baseUrl, args.apiKeyName, args.models].some((value) => value !== undefined),
    "Pass at least one of name, baseUrl, apiKeyName or models.",
  );

export const deleteCustomProviderToolSchema = z.object({ providerId: providerIdArgument }).strict();

export const testCustomProviderToolSchema = z
  .object({
    providerId: providerIdArgument.optional(),
    baseUrl: baseUrlArgument.optional(),
    apiKeyName: apiKeyNameArgument.optional(),
  })
  .strict()
  .refine((args) => args.providerId !== undefined || args.baseUrl !== undefined, "Pass providerId or baseUrl.");

export const CUSTOM_PROVIDER_TOOL_NAMES: ReadonlySet<string> = new Set([
  "list_custom_providers",
  "create_custom_provider",
  "update_custom_provider",
  "delete_custom_provider",
  "test_custom_provider",
]);

const TESTED_MODELS_SHOWN = 64;

function keyMissing(name: string): OpenBotToolResponse {
  return openBotToolFailure(
    `No saved API key is named ${name}. Call list_api_keys and use a listed name, or call request_api_key so the user types the key in a form. Never ask for the key in chat.`,
  );
}

function providerPayload(provider: CustomProviderSummary) {
  return {
    id: provider.id,
    name: provider.name,
    baseUrl: provider.baseUrl,
    hasApiKey: provider.hasApiKey,
    ...(provider.headerNames && provider.headerNames.length > 0 ? { headerNames: provider.headerNames } : {}),
    models: provider.models.map((model) => ({ id: model.id, name: model.name })),
    harness: provider.harness ?? "opencode",
  };
}

function requireProvider(providers: CustomProviderToolHooks, providerId: string): CustomProviderSummary {
  const provider = providers.list().find((candidate) => candidate.id === providerId);
  if (!provider) throw new Error(`Custom provider not found: ${providerId}. Use an id from list_custom_providers.`);
  return provider;
}

function providerAgents(providerId: string, agents: readonly ProviderAgent[]) {
  const prefix = `${providerId}/`;
  const uses = (provider: string, model: string) => isCustomProviderHarness(provider) && model.startsWith(prefix);
  return agents
    .filter(
      (agent) =>
        uses(agent.provider, agent.model) ||
        (agent.backupModels?.order ?? []).some((choice) => uses(choice.provider, choice.model)),
    )
    .map((agent) => ({ agentId: agent.id, name: agent.name }));
}

function newProviderId(name: string, taken: ReadonlySet<string>): string {
  const stem =
    name
      .toLowerCase()
      .replaceAll("đ", "d")
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/gu, "")
      .replace(/[^a-z0-9]+/gu, "-")
      .replace(/^-+|-+$/gu, "")
      .slice(0, INPUT_LIMITS.identifier - 4)
      .replace(/-+$/u, "") || "provider";
  if (!taken.has(stem) && isNewCustomProviderId(stem)) return stem;
  for (let suffix = 2; ; suffix += 1) {
    const candidate = `${stem}-${suffix}`;
    if (!taken.has(candidate) && isNewCustomProviderId(candidate)) return candidate;
  }
}

function modelList(models: readonly Pick<CustomProviderModel, "id">[]): string {
  return models.map((model) => model.id).join(", ");
}

function restartNote(result: CustomProviderResult): { note?: string } {
  return result.restart === "skipped-busy"
    ? { note: "The model runtime is busy, so it loads this change after its current work stops." }
    : {};
}

function v1Hint(baseUrl: string): string {
  const trimmed = baseUrl.replace(/\/+$/u, "");
  if (/\/v1$/iu.test(trimmed))
    return "The server answered 404 at /models. The address may be wrong, or the server or its tunnel is down. Ask the user for the current address. OpenBot did not change the address.";
  return `The server answered 404 at /models. Many servers serve the OpenAI API under /v1: suggest ${trimmed}/v1 to the user, and test it only if they agree. OpenBot did not change the address.`;
}

const declined = (what: string) =>
  openBotToolResult({
    status: "declined",
    next: `The user selected Deny, so ${what}. Do not do it another way, and do not ask again for this request.`,
  });

const cancelled = (what: string) =>
  openBotToolResult({ status: "cancelled", next: `Nobody answered the card, so ${what}.` });

/** Masks registered secret values in a tool response before it leaves the server. */
function redactedResponse(response: OpenBotToolResponse): OpenBotToolResponse {
  return {
    ...response,
    contentItems: response.contentItems.map((item) =>
      item.type === "inputText" ? { ...item, text: redactText(item.text) } : item,
    ),
  };
}

export const handleCustomProviderTool = Effect.fn("CustomProviderTools.handle")(
  function* (
    params: DynamicToolCallParams,
    options: CustomProviderToolOptions,
  ): Effect.fn.Return<OpenBotToolResponse, ToolOperationFailed> {
    const { providers } = options;

    if (params.tool === "list_custom_providers") {
      listCustomProvidersToolSchema.parse(params.arguments ?? {}, { reportInput: true });
      return openBotToolResult({
        providers: providers.list().map(providerPayload),
        note: "hasApiKey tells whether a key is saved; OpenBot never shows key values.",
      });
    }

    if (params.tool === "create_custom_provider") {
      const args = createCustomProviderToolSchema.parse(params.arguments, { reportInput: true });
      const saved = providers.list();
      let apiKey: string | null = null;
      if (args.apiKeyName !== undefined) {
        apiKey = yield* options.apiKey(args.apiKeyName);
        if (!apiKey) return keyMissing(args.apiKeyName);
      }
      const id = newProviderId(args.name, new Set(saved.map((provider) => provider.id)));
      const models = args.models.map((model) => ({ id: model.id, name: model.name ?? model.id }));
      const input: SaveCustomProviderInput = {
        id,
        name: args.name,
        baseUrl: args.baseUrl,
        apiKey,
        models,
        headers: [],
        ...(args.harness ? { harness: args.harness } : {}),
      };
      providers.checkSave(input);
      const decision = yield* options.approve(
        sourceText("status.agent.createCustomProvider", {
          name: args.name,
          baseUrl: args.baseUrl,
          apiKey: args.apiKeyName ?? sourceText("status.agent.customProviderNoKey"),
          models: modelList(models),
        }),
      );
      if (decision === "cancel") return cancelled("OpenBot added no provider");
      if (decision !== "accept") return declined("OpenBot added no provider");
      const result = yield* providers.save(input);
      const created = result.providers.find((provider) => provider.id === id);
      return redactedResponse(
        openBotToolResult({
          status: "created",
          ...(created ? { provider: providerPayload(created) } : { providerId: id }),
          ...restartNote(result),
          next: "list_models shows its models under customProviders once they load. Give a model to an agent only when the user asks, with update_profile.",
        }),
      );
    }

    if (params.tool === "update_custom_provider") {
      const args = updateCustomProviderToolSchema.parse(params.arguments, { reportInput: true });
      const saved = requireProvider(providers, args.providerId);
      const baseUrl = args.baseUrl ?? saved.baseUrl;
      let apiKey: string | undefined;
      if (args.apiKeyName !== undefined) {
        const value = yield* options.apiKey(args.apiKeyName);
        if (!value) return keyMissing(args.apiKeyName);
        apiKey = value;
      }
      if (apiKey === undefined && saved.hasApiKey && !sameCustomProviderOrigin(saved.baseUrl, baseUrl))
        return openBotToolFailure(
          "The new baseUrl is on another server, so OpenBot does not send the saved key there. Pass apiKeyName again with the key for the new server; the user approves it on the card.",
        );
      const savedModels = new Map(saved.models.map((model) => [model.id, model]));
      const models: CustomProviderModel[] =
        args.models === undefined
          ? saved.models
          : args.models.map((model) => {
              const before = savedModels.get(model.id);
              return { ...before, id: model.id, name: model.name ?? before?.name ?? model.id };
            });
      const input: UpdateCustomProviderInput = {
        id: saved.id,
        name: args.name ?? saved.name,
        baseUrl,
        models,
        ...(apiKey === undefined ? {} : { apiKey }),
        ...(saved.harness ? { harness: saved.harness } : {}),
      };
      providers.checkUpdate(input);
      const keyLabel =
        args.apiKeyName ??
        (saved.hasApiKey
          ? sourceText("status.agent.customProviderKeptKey")
          : sourceText("status.agent.customProviderNoKey"));
      const decision = yield* options.approve(
        sourceText("status.agent.updateCustomProvider", {
          name: input.name,
          baseUrl,
          apiKey: keyLabel,
          models: modelList(models),
        }),
      );
      if (decision === "cancel") return cancelled("the provider stays as it was");
      if (decision !== "accept") return declined("the provider stays as it was");
      const result = yield* providers.update(input);
      const updated = result.providers.find((provider) => provider.id === saved.id);
      const removed = saved.models.filter((model) => !models.some((kept) => kept.id === model.id));
      return redactedResponse(
        openBotToolResult({
          status: "updated",
          ...(updated ? { provider: providerPayload(updated) } : { providerId: saved.id }),
          ...(removed.length > 0 ? { removedModels: removed.map((model) => model.id) } : {}),
          ...restartNote(result),
        }),
      );
    }

    if (params.tool === "delete_custom_provider") {
      const args = deleteCustomProviderToolSchema.parse(params.arguments, { reportInput: true });
      const saved = requireProvider(providers, args.providerId);
      const agents = providerAgents(saved.id, options.listAgents());
      const decision = yield* options.approve(
        sourceText("status.agent.deleteCustomProvider", {
          name: saved.name,
          baseUrl: saved.baseUrl,
          agents:
            agents.length > 0
              ? agents.map((agent) => agent.name).join(", ")
              : sourceText("status.agent.modelProfileNone"),
        }),
      );
      if (decision === "cancel") return cancelled("the provider stays");
      if (decision !== "accept") return declined("the provider stays");
      const result = yield* providers.remove(saved.id);
      return openBotToolResult({
        status: "deleted",
        providerId: saved.id,
        name: saved.name,
        movedAgents: agents,
        ...restartNote(result),
      });
    }

    if (params.tool === "test_custom_provider") {
      const args = testCustomProviderToolSchema.parse(params.arguments, { reportInput: true });
      const saved = args.providerId === undefined ? undefined : requireProvider(providers, args.providerId);
      const baseUrl = args.baseUrl ?? saved?.baseUrl ?? "";
      let apiKey: string | null = null;
      if (args.apiKeyName !== undefined) {
        apiKey = yield* options.apiKey(args.apiKeyName);
        if (!apiKey) return keyMissing(args.apiKeyName);
        // A key named by the agent may go to any address, so the owner sees where it goes first.
        const decision = yield* options.approve(
          sourceText("status.agent.testCustomProvider", { apiKey: args.apiKeyName, baseUrl }),
        );
        if (decision === "cancel") return cancelled("OpenBot sent nothing");
        if (decision !== "accept") return declined("OpenBot sent nothing");
      }
      const tested = yield* providers
        .discover({
          baseUrl,
          apiKey,
          headers: (saved?.headerNames ?? []).map((name) => ({ name, value: "" })),
          ...(saved ? { savedProviderId: saved.id } : {}),
        })
        .pipe(Effect.result);
      if (tested._tag === "Failure") {
        const failure = tested.failure;
        return redactedResponse(
          openBotToolResult({
            status: "failed",
            baseUrl,
            error: failure.message,
            ...(failure.notFound ? { hint: v1Hint(baseUrl) } : {}),
          }),
        );
      }
      const ids = tested.success.models.map((model) => model.id);
      return redactedResponse(
        openBotToolResult({
          status: "ok",
          baseUrl,
          models: ids.slice(0, TESTED_MODELS_SHOWN),
          ...(ids.length > TESTED_MODELS_SHOWN ? { omittedModels: ids.length - TESTED_MODELS_SHOWN } : {}),
          note:
            ids.length === 0
              ? "The server answered but lists no model. Ask the user for the model id."
              : "OpenBot only read the model list; it sent no chat message.",
        }),
      );
    }

    return openBotToolFailure(`Unknown custom provider tool: ${params.tool}`);
  },
  Effect.catchDefect((cause) => Effect.fail(new ToolOperationFailed({ cause }))),
);
