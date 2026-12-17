import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { MODEL_PROFILE_DEFAULT_MIN_REMAINING_PERCENT, modelProfileWindowThresholds } from "@openbot/contracts/ipc";
import { Effect } from "effect";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { ModelProfileStore } from "./model-profile-store";

describe("ModelProfileStore", () => {
  let tempDir: string;
  let storePath: string;

  beforeEach(() => {
    tempDir = mkdtempSync(join(tmpdir(), "openbot-model-profile-store-"));
    storePath = join(tempDir, "nested", "openbot-model-profiles-v1.json");
  });

  afterEach(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it("loads cleanly when file does not exist yet", async () => {
    const store = new ModelProfileStore(storePath);
    await Effect.runPromise(store.load());
    expect(store.list()).toEqual([]);
    expect(store.get("mp_missing")).toBeNull();
  });

  it("creates, reads, updates, and deletes profiles atomically on disk", async () => {
    const store = new ModelProfileStore(storePath);
    await Effect.runPromise(store.load());

    const created = await Effect.runPromise(
      store.create({
        name: "Primary Claude -> Gemini",
        description: "Auto switch on 15%",
        entries: [
          { provider: "claude", model: "claude-sonnet-4-6" },
          { provider: "antigravity", model: "gemini-2.5-pro", minRemainingPercent: 10, windowScope: "primary" },
        ],
      }),
    );

    expect(created.id).toMatch(/^mp_/);
    expect(created.autoReturn).toBe(true);
    expect(created.entries[0]?.minRemainingPercent).toBe(MODEL_PROFILE_DEFAULT_MIN_REMAINING_PERCENT);
    expect(created.entries[0]?.windowScope).toBe("any");
    expect(created.entries[1]?.minRemainingPercent).toBe(10);
    expect(created.entries[1]?.windowScope).toBe("primary");
    expect(existsSync(storePath)).toBe(true);

    // Reload from disk with a fresh instance
    const reloaded = new ModelProfileStore(storePath);
    await Effect.runPromise(reloaded.load());
    expect(reloaded.list()).toHaveLength(1);
    expect(reloaded.get(created.id)?.name).toBe("Primary Claude -> Gemini");

    // Update profile (including clearing description with null)
    const updated = await Effect.runPromise(
      reloaded.update({
        id: created.id,
        name: "Updated Profile",
        description: null,
        autoReturn: false,
      }),
    );
    expect(updated.name).toBe("Updated Profile");
    expect(updated.description).toBeUndefined();
    expect(updated.autoReturn).toBe(false);

    expect(JSON.parse(readFileSync(storePath, "utf8"))).toMatchObject({
      version: 1,
      profiles: [{ id: created.id, name: "Updated Profile" }],
    });

    // Delete existing and non-existing
    expect(await Effect.runPromise(reloaded.delete(created.id))).toBe(true);
    expect(await Effect.runPromise(reloaded.delete(created.id))).toBe(false);
    expect(reloaded.list()).toEqual([]);

    const afterDelete = new ModelProfileStore(storePath);
    await Effect.runPromise(afterDelete.load());
    expect(afterDelete.list()).toEqual([]);
  });

  it("serializes concurrent writes safely via semaphore without losing profiles", async () => {
    const store = new ModelProfileStore(storePath);
    await Effect.runPromise(store.load());

    const results = await Promise.all([
      Effect.runPromise(
        store.create({ name: "Profile A", entries: [{ provider: "claude", model: "claude-sonnet-4-6" }] }),
      ),
      Effect.runPromise(
        store.create({ name: "Profile B", entries: [{ provider: "antigravity", model: "gemini-2.5-pro" }] }),
      ),
      Effect.runPromise(store.create({ name: "Profile C", entries: [{ provider: "codex", model: "gpt-5.4" }] })),
    ]);

    expect(results).toHaveLength(3);
    const reloaded = new ModelProfileStore(storePath);
    await Effect.runPromise(reloaded.load());
    expect(reloaded.list().map((p) => p.name)).toEqual(["Profile A", "Profile B", "Profile C"]);
  });

  it("loads an older file without sectionDefaults and keeps its profiles", async () => {
    mkdirSync(join(tempDir, "nested"), { recursive: true });
    const profile = {
      id: "mp_old",
      name: "Old",
      autoReturn: true,
      entries: [{ provider: "claude", model: "claude-sonnet-4-6", minRemainingPercent: 15, windowScope: "any" }],
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    };
    writeFileSync(storePath, JSON.stringify({ version: 1, profiles: [profile] }), "utf8");

    const store = new ModelProfileStore(storePath);
    await Effect.runPromise(store.load());
    expect(store.list().map((item) => item.id)).toEqual(["mp_old"]);
    expect(store.sectionDefaults()).toEqual({});

    await Effect.runPromise(store.setSectionDefault("sec-a", { profileId: "mp_old", autoApplyNew: true }));
    expect(JSON.parse(readFileSync(storePath, "utf8"))).toMatchObject({
      version: 1,
      profiles: [{ id: "mp_old" }],
      sectionDefaults: { "sec-a": { profileId: "mp_old", autoApplyNew: true } },
    });
  });

  it("keeps separate 5-hour and weekly thresholds; a one-threshold profile uses it for both", async () => {
    const store = new ModelProfileStore(storePath);
    await Effect.runPromise(store.load());
    const created = await Effect.runPromise(
      store.create({
        name: "Split",
        entries: [
          {
            provider: "claude",
            model: "claude-sonnet-4-6",
            primaryMinRemainingPercent: 30,
            secondaryMinRemainingPercent: 5,
          },
          { provider: "codex", model: "gpt-5.4", minRemainingPercent: 12 },
        ],
      }),
    );
    expect(created.entries[0]).toMatchObject({
      minRemainingPercent: 5,
      primaryMinRemainingPercent: 30,
      secondaryMinRemainingPercent: 5,
    });
    const legacyEntry = created.entries[1];
    if (!legacyEntry) throw new Error("expected a second entry");
    expect(modelProfileWindowThresholds(legacyEntry)).toEqual({
      primary: 12,
      secondary: 12,
    });
    expect(created.entries[1]).not.toHaveProperty("primaryMinRemainingPercent");

    const reloaded = new ModelProfileStore(storePath);
    await Effect.runPromise(reloaded.load());
    expect(reloaded.get(created.id)?.entries[0]).toMatchObject({
      primaryMinRemainingPercent: 30,
      secondaryMinRemainingPercent: 5,
    });

    await expect(
      Effect.runPromise(
        store.create({
          name: "Bad",
          entries: [{ provider: "claude", model: "claude-sonnet-4-6", secondaryMinRemainingPercent: 100 }],
        }),
      ),
    ).rejects.toThrow();
  });

  it("stores, prunes and cascades folder defaults", async () => {
    const store = new ModelProfileStore(storePath);
    await Effect.runPromise(store.load());
    const first = await Effect.runPromise(
      store.create({ name: "First", entries: [{ provider: "claude", model: "claude-sonnet-4-6" }] }),
    );
    const second = await Effect.runPromise(
      store.create({ name: "Second", entries: [{ provider: "codex", model: "gpt-5.4" }] }),
    );

    await Effect.runPromise(
      store.setSectionDefault("sec-a", { profileId: first.id, autoApplyNew: true, includeSubsections: true }),
    );
    await Effect.runPromise(
      store.setSectionDefault("sec-b", { profileId: first.id, autoApplyNew: false, includeSubsections: false }),
    );
    await Effect.runPromise(store.setSectionDefault("sec-c", { profileId: second.id, autoApplyNew: true }));
    expect(store.sectionDefault("sec-a")).toEqual({
      profileId: first.id,
      autoApplyNew: true,
      includeSubsections: true,
    });
    // includeSubsections is stored only when true.
    expect(store.sectionDefault("sec-b")).toEqual({ profileId: first.id, autoApplyNew: false });

    await expect(
      Effect.runPromise(store.setSectionDefault("sec-d", { profileId: "mp_missing", autoApplyNew: true })),
    ).rejects.toThrow();

    // Updating a profile keeps the defaults.
    await Effect.runPromise(store.update({ id: second.id, name: "Second renamed" }));
    expect(Object.keys(store.sectionDefaults()).sort()).toEqual(["sec-a", "sec-b", "sec-c"]);

    const removed = await Effect.runPromise(store.pruneSectionDefaults(new Set(["sec-a", "sec-c"])));
    expect(removed).toEqual(["sec-b"]);

    await Effect.runPromise(store.setSectionDefault("sec-c", null));
    expect(store.sectionDefault("sec-c")).toBeNull();

    // Deleting a profile removes every default that points to it.
    await Effect.runPromise(store.setSectionDefault("sec-c", { profileId: second.id, autoApplyNew: false }));
    expect(await Effect.runPromise(store.delete(first.id))).toBe(true);
    expect(store.sectionDefaults()).toEqual({ "sec-c": { profileId: second.id, autoApplyNew: false } });

    const reloaded = new ModelProfileStore(storePath);
    await Effect.runPromise(reloaded.load());
    expect(reloaded.sectionDefaults()).toEqual({ "sec-c": { profileId: second.id, autoApplyNew: false } });
  });

  it("enters read-only mode when existing file is corrupted and refuses overwriting it", async () => {
    const storeDir = join(tempDir, "nested");
    await Effect.runPromise(
      Effect.tryPromise(() => import("node:fs/promises").then((fs) => fs.mkdir(storeDir, { recursive: true }))),
    );
    writeFileSync(storePath, "{corrupted json", "utf8");

    const store = new ModelProfileStore(storePath);
    await Effect.runPromise(store.load());
    expect(store.list()).toEqual([]);

    await expect(
      Effect.runPromise(
        store.create({
          name: "Should Fail",
          entries: [{ provider: "claude", model: "claude-sonnet-4-6" }],
        }),
      ),
    ).rejects.toThrow();

    expect(readFileSync(storePath, "utf8")).toBe("{corrupted json");
  });
});
