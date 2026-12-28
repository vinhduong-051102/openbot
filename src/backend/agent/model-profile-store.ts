import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import {
  type CreateModelProfileInput,
  decodeModelProfilesFile,
  isModelProfileId,
  isModelProfileSectionId,
  MODEL_PROFILE_LIMIT,
  type ModelProfile,
  type ModelProfileSectionDefault,
  type ModelProfileSectionDefaults,
  type ModelProfilesFile,
  modelProfileDescription,
  modelProfileName,
  normalizeModelProfileEntries,
  type UpdateModelProfileInput,
} from "@openbot/contracts/ipc";
import { Effect, Schema, Semaphore } from "effect";
import { writeJsonFileAtomically } from "../atomic-json-file";
import { causeHelpers } from "../effect-boundary";
import { isMissingFileError } from "../file-errors";

interface StoredModelProfilesFile extends ModelProfilesFile {
  sectionDefaults: ModelProfileSectionDefaults;
}

export class ModelProfileStoreFailed extends Schema.TaggedError<ModelProfileStoreFailed>()("ModelProfileStoreFailed", {
  cause: Schema.Defect(),
}) {}

const { rewrap: toStoreFailed } = causeHelpers(ModelProfileStoreFailed);

function decodeStoredFile(value: unknown): StoredModelProfilesFile {
  const file = decodeModelProfilesFile(value);
  return { version: 1, profiles: file.profiles, sectionDefaults: file.sectionDefaults ?? {} };
}

function withoutProfileDefaults(defaults: ModelProfileSectionDefaults, profileId: string): ModelProfileSectionDefaults {
  return Object.fromEntries(Object.entries(defaults).filter(([, entry]) => entry.profileId !== profileId));
}

export class ModelProfileStore {
  readonly #path: string;
  readonly #writes = Semaphore.makeUnsafe(1);
  #file: StoredModelProfilesFile = { version: 1, profiles: [], sectionDefaults: {} };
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
      this.#file = decodeStoredFile(JSON.parse(text));
    } catch {
      this.#readOnly = true;
    }
  }).bind(this);

  restoreSession(value: ModelProfilesFile) {
    return this.#change((file) =>
      Effect.try({
        try: () => {
          if (file.profiles.length) throw new Error("Profile destination is not empty.");
          return { file: decodeStoredFile(value), result: undefined };
        },
        catch: (cause) => new ModelProfileStoreFailed({ cause }),
      }),
    );
  }

  list(): ModelProfile[] {
    return structuredClone(this.#file.profiles);
  }

  get(id: string): ModelProfile | null {
    const found = this.#file.profiles.find((profile) => profile.id === id);
    return found ? structuredClone(found) : null;
  }

  sectionDefaults(): ModelProfileSectionDefaults {
    return structuredClone(this.#file.sectionDefaults);
  }

  sectionDefault(sectionId: string): ModelProfileSectionDefault | null {
    const found = this.#file.sectionDefaults[sectionId];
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
            file: { ...file, profiles: [...file.profiles, profile] },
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
              ...file,
              profiles: file.profiles.map((profile) => (profile.id === existing.id ? updated : profile)),
            },
            result: structuredClone(updated),
          };
        },
        catch: (cause) => new ModelProfileStoreFailed({ cause }),
      }),
    );
  }).bind(this);

  /** Removes the profile and every folder default that points to it. */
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
        file: {
          version: 1 as const,
          profiles: next,
          sectionDefaults: withoutProfileDefaults(file.sectionDefaults, id),
        },
        result: true,
      });
    });
  }).bind(this);

  /** Stores (`value`) or removes (`null`) the folder default for `sectionId`. Returns the stored value. */
  readonly setSectionDefault = Effect.fn("ModelProfileStore.setSectionDefault")(function* (
    this: ModelProfileStore,
    sectionId: string,
    value: ModelProfileSectionDefault | null,
  ) {
    return yield* this.#change((file) =>
      Effect.try({
        try: () => {
          if (!isModelProfileSectionId(sectionId)) throw new Error("Invalid section id.");
          const sectionDefaults = { ...file.sectionDefaults };
          if (value === null) {
            if (!(sectionId in sectionDefaults)) return { file, result: null };
            delete sectionDefaults[sectionId];
            return { file: { ...file, sectionDefaults }, result: null };
          }
          if (!isModelProfileId(value.profileId) || !file.profiles.some((profile) => profile.id === value.profileId)) {
            throw new Error(`Model profile not found: ${value.profileId}`);
          }
          const stored: ModelProfileSectionDefault = {
            profileId: value.profileId,
            autoApplyNew: value.autoApplyNew,
            ...(value.includeSubsections === true ? { includeSubsections: true } : {}),
          };
          sectionDefaults[sectionId] = stored;
          return { file: { ...file, sectionDefaults }, result: structuredClone(stored) };
        },
        catch: (cause) => new ModelProfileStoreFailed({ cause }),
      }),
    );
  }).bind(this);

  /** Drops folder defaults whose folder no longer exists. Returns the removed section ids. */
  readonly pruneSectionDefaults = Effect.fn("ModelProfileStore.pruneSectionDefaults")(function* (
    this: ModelProfileStore,
    existingSectionIds: ReadonlySet<string>,
  ) {
    return yield* this.#change((file) => {
      const removed = Object.keys(file.sectionDefaults).filter((sectionId) => !existingSectionIds.has(sectionId));
      if (removed.length === 0) return Effect.succeed({ file, result: removed });
      const sectionDefaults = Object.fromEntries(
        Object.entries(file.sectionDefaults).filter(([sectionId]) => existingSectionIds.has(sectionId)),
      );
      return Effect.succeed({ file: { ...file, sectionDefaults }, result: removed });
    });
  }).bind(this);

  #change<A>(
    update: (
      file: StoredModelProfilesFile,
    ) => Effect.Effect<{ file: StoredModelProfilesFile; result: A }, ModelProfileStoreFailed>,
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
