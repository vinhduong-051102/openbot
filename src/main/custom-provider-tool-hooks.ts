import { Effect } from "effect";
import { CustomProviderProbeFailed, type CustomProviderToolHooks } from "../backend/agent/custom-provider-tools";
import { toolStep, toToolOperationFailed } from "../backend/agent/tool-operation";
import type { CustomProviderChanges } from "./custom-provider-changes";
import type { CustomProviderStore } from "./custom-provider-store";
import { parseBaseUrl, parseSaveCustomProvider, parseUpdateCustomProvider } from "./ipc/custom-provider-inputs";
import type { ProviderDetection } from "./provider-detection";

export interface CustomProviderToolHookDependencies {
  changes: CustomProviderChanges;
  store: Pick<CustomProviderStore, "checkUpdate">;
  detection: Pick<ProviderDetection, "discoverModels">;
  /** Tells open windows that the provider settings changed. */
  changed(): void;
}

/**
 * The custom provider operations of the agent chat tools. They validate input like Server settings and the Team API,
 * and notify open windows only after a change succeeds.
 */
export function createCustomProviderToolHooks({
  changes,
  store,
  detection,
  changed,
}: CustomProviderToolHookDependencies): CustomProviderToolHooks {
  const notify = <A, E>(change: Effect.Effect<A, E>) => change.pipe(Effect.tap(() => Effect.sync(changed)));
  return {
    list: () => changes.list(),
    checkSave: (input) => {
      parseSaveCustomProvider(input);
    },
    save: (input) =>
      notify(
        toolStep(() => parseSaveCustomProvider(input)).pipe(
          Effect.flatMap((parsed) => toToolOperationFailed(changes.save(parsed))),
        ),
      ),
    checkUpdate: (input) => {
      store.checkUpdate(parseUpdateCustomProvider(input));
    },
    update: (input) =>
      notify(
        toolStep(() => parseUpdateCustomProvider(input)).pipe(
          Effect.flatMap((parsed) => toToolOperationFailed(changes.update(parsed))),
        ),
      ),
    remove: (id) => notify(toToolOperationFailed(changes.remove(id))),
    discover: (input) =>
      Effect.try({
        try: () => parseBaseUrl(input.baseUrl),
        catch: (error) =>
          new CustomProviderProbeFailed({
            message: error instanceof Error ? error.message : String(error),
            notFound: false,
          }),
      }).pipe(
        Effect.flatMap((baseUrl) => detection.discoverModels({ ...input, baseUrl })),
        Effect.mapError((error) =>
          error instanceof CustomProviderProbeFailed
            ? error
            : new CustomProviderProbeFailed({
                message: error.message,
                notFound: error._tag === "ModelServerRejected" && error.status === 404,
              }),
        ),
      ),
  };
}
