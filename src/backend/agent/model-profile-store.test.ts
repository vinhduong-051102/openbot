import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { MODEL_PROFILE_DEFAULT_MIN_REMAINING_PERCENT } from "@openbot/contracts/ipc";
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
