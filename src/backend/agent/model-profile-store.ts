import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import {
  type CreateModelProfileInput,
  decodeModelProfiles,
  isModelProfileId,
  MODEL_PROFILE_LIMIT,
  type ModelProfile,
  modelProfileDescription,
  modelProfileName,
  normalizeModelProfileEntries,
  type UpdateModelProfileInput,
} from "@openbot/contracts/ipc";
import { isDynamicRecord } from "@openbot/contracts/runtime-values";
import { Effect, Schema, Semaphore } from "effect";
import { writeJsonFileAtomically } from "../atomic-json-file";
import { causeHelpers } from "../effect-boundary";
import { isMissingFileError } from "../file-errors";

interface ModelProfilesFile {
  version: 1;
  profiles: ModelProfile[];
}

export class ModelProfileStoreFailed extends Schema.TaggedError<ModelProfileStoreFailed>()("ModelProfileStoreFailed", {
  cause: Schema.Defect(),
}) {}

const { rewrap: toStoreFailed } = causeHelpers(ModelProfileStoreFailed);

function decodeModelProfilesFile(value: unknown): ModelProfilesFile {
  if (!isDynamicRecord(value) || value.version !== 1) {
    throw new Error("Invalid model profiles file.");
  }
  return {
    version: 1,
    profiles: decodeModelProfiles(value.profiles),
  };
}

export class ModelProfileStore {
  readonly #path: string;
  readonly #writes = Semaphore.makeUnsafe(1);
  #file: ModelProfilesFile = { version: 1, profiles: [] };
  #readOnly = false;

  constructor(path: string) {
    this.#path = path;
  }

  readonly load = Effect.fn("ModelProfileStore.load")(function* (this: ModelProfileStore) {
    const text = yield* Effect.tryPromise({
      try: () => readFile(this.#path, "utf8"),
      catch: (cause) => new ModelProfileStoreFailed({ cause }),
    }).pipe(
      Effect.catchIf(
        (failure) => isMissingFileError(failure.cause),
        () => Effect.succeed(null),
      ),
    );
    if (text === null) return;
    try {
      this.#file = decodeModelProfilesFile(JSON.parse(text));
    } catch {
      this.#readOnly = true;
    }
  }).bind(this);

  list(): ModelProfile[] {
    return structuredClone(this.#file.profiles);
  }

  get(id: string): ModelProfile | null {
    const found = this.#file.profiles.find((profile) => profile.id === id);
    return found ? structuredClone(found) : null;
  }

  readonly create = Effect.fn("ModelProfileStore.create")(function* (
    this: ModelProfileStore,
    input: CreateModelProfileInput,
  ) {
    return yield* this.#change((file) =>
      Effect.try({
        try: () => {
          if (file.profiles.length >= MODEL_PROFILE_LIMIT) {
            throw new Error(`Model profile limit reached (${MODEL_PROFILE_LIMIT}).`);
          }
          const name = modelProfileName(input.name);
          if (name === null) throw new Error("Invalid model profile name.");
          const description = modelProfileDescription(input.description);
          if (description === null) throw new Error("Invalid model profile description.");
          const autoReturn = input.autoReturn === undefined ? true : Boolean(input.autoReturn);
          const entries = normalizeModelProfileEntries(input.entries);
          const now = new Date().toISOString();
          const profile: ModelProfile = {
            id: `mp_${randomBytes(8).toString("hex")}`,
            name,
            ...(description !== undefined ? { description } : {}),
            autoReturn,
            entries,
            createdAt: now,
            updatedAt: now,
          };
          return {
            file: { version: 1 as const, profiles: [...file.profiles, profile] },
            result: structuredClone(profile),
          };
        },
        catch: (cause) => new ModelProfileStoreFailed({ cause }),
      }),
    );
  }).bind(this);

  readonly update = Effect.fn("ModelProfileStore.update")(function* (
    this: ModelProfileStore,
    input: UpdateModelProfileInput,
  ) {
    return yield* this.#change((file) =>
      Effect.try({
        try: () => {
          if (!isModelProfileId(input.id)) throw new Error("Invalid model profile id.");
          const existing = file.profiles.find((profile) => profile.id === input.id);
          if (!existing) throw new Error(`Model profile not found: ${input.id}`);
          const name = input.name === undefined ? existing.name : modelProfileName(input.name);
          if (name === null) throw new Error("Invalid model profile name.");
          let description: string | undefined;
          if (input.description === null) {
            description = undefined;
          } else if (input.description === undefined) {
            description = existing.description;
          } else {
            const parsed = modelProfileDescription(input.description);
            if (parsed === null) throw new Error("Invalid model profile description.");
            description = parsed;
          }
          const autoReturn = input.autoReturn === undefined ? existing.autoReturn : Boolean(input.autoReturn);
          const entries = input.entries === undefined ? existing.entries : normalizeModelProfileEntries(input.entries);
          const updated: ModelProfile = {
            id: existing.id,
            name,
            ...(description !== undefined ? { description } : {}),
            autoReturn,
            entries,
            createdAt: existing.createdAt,
            updatedAt: new Date().toISOString(),
          };
          return {
            file: {
              version: 1 as const,
              profiles: file.profiles.map((profile) => (profile.id === existing.id ? updated : profile)),
            },
            result: structuredClone(updated),
          };
        },
        catch: (cause) => new ModelProfileStoreFailed({ cause }),
      }),
    );
  }).bind(this);

  readonly delete = Effect.fn("ModelProfileStore.delete")(function* (this: ModelProfileStore, id: string) {
    return yield* this.#change((file) => {
      if (!isModelProfileId(id)) {
        return Effect.fail(new ModelProfileStoreFailed({ cause: new Error("Invalid model profile id.") }));
      }
      const next = file.profiles.filter((profile) => profile.id !== id);
      if (next.length === file.profiles.length) {
        return Effect.succeed({ file, result: false });
      }
      return Effect.succeed({
        file: { version: 1 as const, profiles: next },
        result: true,
      });
    });
  }).bind(this);

  #change<A>(
    update: (file: ModelProfilesFile) => Effect.Effect<{ file: ModelProfilesFile; result: A }, ModelProfileStoreFailed>,
  ): Effect.Effect<A, ModelProfileStoreFailed> {
    return this.#writes.withPermit(
      Effect.gen({ self: this }, function* () {
        if (this.#readOnly) {
          return yield* new ModelProfileStoreFailed({
            cause: new Error("Model profiles file could not be read and is currently read-only."),
          });
        }
        const { file, result } = yield* update(this.#file);
        if (file === this.#file) return result;
        yield* writeJsonFileAtomically(this.#path, file, { createDirectory: true }).pipe(toStoreFailed);
        this.#file = file;
        return result;
      }).pipe(Effect.uninterruptible),
    );
  }
}
