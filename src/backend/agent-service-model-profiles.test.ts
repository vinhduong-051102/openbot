import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  type ApplyModelProfileInput,
  type ApplyModelProfileResult,
  WORKFLOW_BUILDER_AGENT_ID,
} from "@openbot/contracts/ipc";
import { Effect } from "effect";
import { afterEach, describe, expect, it } from "vitest";
import { ModelProfileStore } from "./agent/model-profile-store";
import { AgentService } from "./agent-service";
import { AgentStore } from "./agent-store";
import { MailboxStore } from "./mailbox-store";
import { OpenBotDatabase } from "./openbot-database";
import { SidebarLayoutStore } from "./sidebar-layout-store";

const roots: string[] = [];
const databases: OpenBotDatabase[] = [];
const services: AgentService[] = [];

afterEach(async () => {
  for (const service of services.splice(0)) await Effect.runPromise(service.stop()).catch(() => {});
  for (const db of databases.splice(0)) {
    try {
      db.close();
    } catch {}
  }
  for (const root of roots.splice(0)) await rm(root, { recursive: true, force: true }).catch(() => {});
});

const run = <A, E>(effect: Effect.Effect<A, E>) => Effect.runPromise(effect);
const tick = (ms = 150) => new Promise((resolve) => setTimeout(resolve, ms));

async function harness() {
  const root = await mkdtemp(join(tmpdir(), "openbot-as-mp-"));
  roots.push(root);
  const userData = join(root, "user-data");
  const database = new OpenBotDatabase(userData);
  databases.push(database);
  const agentStore = new AgentStore(userData, join(root, "home"), database);
  await run(agentStore.initialize());
  const mailbox = new MailboxStore(userData, agentStore.sharedRoot, database);
  await run(mailbox.initialize());
  const profilesPath = join(userData, "openbot-model-profiles-v1.json");
  const profiles = new ModelProfileStore(profilesPath);
  await run(profiles.load());
  const sidebar = new SidebarLayoutStore(join(userData, "sidebar.json"));
  await run(sidebar.initialize());
  const service = new AgentService({
    store: agentStore,
    mailbox,
    // biome-ignore lint/nursery/noUnsafeTypeAssertion: the browser host is a no-op stub in this test
    browser: new Proxy({}, { get: () => () => undefined }) as never,
    modelProfiles: profiles,
    sidebarLayout: sidebar,
  });
  services.push(service);
  sidebar.on("changed", (layout) => service.modelProfileSidebarChanged(layout));

  const entries = [{ provider: "claude" as const, model: "claude-sonnet-4-6" }];
  const profileA = await run(profiles.create({ name: "A", entries }));
  const profileB = await run(profiles.create({ name: "B", entries }));
  let counter = 0;
  const newAgent = async (name: string, modelProfileId?: string) => {
    counter += 1;
    const agent = await run(
      agentStore.createAgent({
        name,
        description: name,
        avatarSeed: `s${counter}`,
        avatarHue: null,
        provider: "claude",
        model: "claude-sonnet-4-6",
        ...(modelProfileId ? { modelProfileId } : {}),
      }),
    );
    return agent.id;
  };
  const ids = () => new Set(agentStore.list().map((agent) => agent.id));
  const mutate = (action: Parameters<SidebarLayoutStore["mutate"]>[0]) => run(sidebar.mutate(action, ids()));
  const section = async (name: string, parentId?: string) => {
    const before = new Set(sidebar.getSnapshot().sections.map((s) => s.id));
    await mutate({ type: "create", name, ...(parentId ? { parentId } : {}) });
    const created = sidebar.getSnapshot().sections.find((s) => !before.has(s.id));
    if (!created) throw new Error("section not created");
    return created.id;
  };
  const profileOf = (agentId: string) => agentStore.get(agentId)?.modelProfileId ?? null;
  const apply = (input: ApplyModelProfileInput): Promise<ApplyModelProfileResult> =>
    run(service.applyModelProfile(input));
  return {
    agentStore,
    profiles,
    profilesPath,
    sidebar,
    service,
    profileA,
    profileB,
    newAgent,
    mutate,
    section,
    profileOf,
    apply,
    ids,
  };
}

describe("AgentService.applyModelProfile", () => {
  it("assigns to agentIds, keeps other profiles, overwrite replaces", async () => {
    const h = await harness();
    const a1 = await h.newAgent("a1");
    const a2 = await h.newAgent("a2", h.profileB.id);
    const result = await h.apply({ profileId: h.profileA.id, target: { agentIds: [a1, a2, "ghost"] } });
    expect(result.updated.map((e) => e.agentId)).toEqual([a1]);
    expect(result.skipped.map((e) => [e.agentId, e.reason])).toEqual(
      expect.arrayContaining([
        [a2, "has-other-profile"],
        ["ghost", "not-found"],
      ]),
    );
    expect(result.failed).toEqual([]);
    expect(h.profileOf(a1)).toBe(h.profileA.id);
    expect(h.profileOf(a2)).toBe(h.profileB.id);

    const forced = await h.apply({ profileId: h.profileA.id, overwrite: true, target: { agentIds: [a2] } });
    expect(forced.updated.map((e) => e.agentId)).toEqual([a2]);
    expect(forced.updated[0]?.previousProfileId).toBe(h.profileB.id);
    expect(h.profileOf(a2)).toBe(h.profileA.id);

    const again = await h.apply({ profileId: h.profileA.id, target: { agentIds: [a1] } });
    expect(again.skipped[0]?.reason).toBe("already-applied");
  });

  it("rejects unknown profile and unknown folder", async () => {
    const h = await harness();
    await expect(h.apply({ profileId: "mp_nope", target: { agentIds: [] } })).rejects.toBeDefined();
    await expect(h.apply({ profileId: h.profileA.id, target: { sectionId: "nope" } })).rejects.toBeDefined();
  });

  it("applies to a folder, with subfolders only when asked, and stores the folder default", async () => {
    const h = await harness();
    const parent = await h.section("Parent");
    const child = await h.section("Child", parent);
    const inParent = await h.newAgent("p");
    const inChild = await h.newAgent("c");
    await h.mutate({ type: "assign", agentId: inParent, sectionId: parent });
    await h.mutate({ type: "assign", agentId: inChild, sectionId: child });

    const flat = await h.apply({ profileId: h.profileA.id, target: { sectionId: parent } });
    expect(flat.updated.map((e) => e.agentId)).toEqual([inParent]);
    expect(h.profileOf(inChild)).toBeNull();
    expect(h.profiles.sectionDefault(parent)?.profileId).toBe(h.profileA.id);

    const deep = await h.apply({
      profileId: h.profileA.id,
      target: { sectionId: parent, includeSubsections: true },
    });
    expect(deep.updated.map((e) => e.agentId)).toEqual([inChild]);
    expect(h.profileOf(inChild)).toBe(h.profileA.id);
    expect(h.profiles.sectionDefault(parent)?.includeSubsections).toBe(true);
  });

  it("switching a folder's profile moves agents still on the folder's previous profile, keeps own choices", async () => {
    const h = await harness();
    const folder = await h.section("Team");
    const inherited = await h.newAgent("inherited");
    const own = await h.newAgent("own");
    await h.mutate({ type: "assign", agentId: inherited, sectionId: folder });
    await h.mutate({ type: "assign", agentId: own, sectionId: folder });
    await h.apply({ profileId: h.profileA.id, target: { sectionId: folder } });
    expect(h.profileOf(inherited)).toBe(h.profileA.id);
    const profileC = await run(
      h.profiles.create({ name: "C", entries: [{ provider: "claude", model: "claude-sonnet-4-6" }] }),
    );
    await h.apply({ profileId: profileC.id, overwrite: true, target: { agentIds: [own] } });

    const switched = await h.apply({ profileId: h.profileB.id, target: { sectionId: folder } });
    expect(switched.updated.map((e) => e.agentId)).toEqual([inherited]);
    expect(switched.skipped.map((e) => [e.agentId, e.reason])).toEqual([[own, "has-other-profile"]]);
    expect(h.profileOf(inherited)).toBe(h.profileB.id);
    expect(h.profileOf(own)).toBe(profileC.id);
    expect(h.profiles.sectionDefault(folder)?.profileId).toBe(h.profileB.id);
  });

  it("skips the Workflow Builder", async () => {
    const h = await harness();
    const folder = await h.section("F");
    const ordinary = await h.newAgent("x");
    await h.mutate({ type: "assign", agentId: ordinary, sectionId: folder });
    await run(h.agentStore.getOrCreate(WORKFLOW_BUILDER_AGENT_ID, "Workflow builder", "Workflow builder"));
    expect(h.agentStore.get(WORKFLOW_BUILDER_AGENT_ID)).toBeTruthy();
    const result = await h.apply({
      profileId: h.profileA.id,
      target: { agentIds: [WORKFLOW_BUILDER_AGENT_ID, ordinary] },
    });
    expect(result.skipped.map((e) => [e.agentId, e.reason])).toContainEqual([
      WORKFLOW_BUILDER_AGENT_ID,
      "workflow-builder",
    ]);
    expect(result.updated.map((e) => e.agentId)).toEqual([ordinary]);
    expect(h.profileOf(WORKFLOW_BUILDER_AGENT_ID)).toBeNull();
    expect(h.profileOf(ordinary)).toBe(h.profileA.id);
  });

  it("null removes only agents on the folder's own profile (unless overwrite)", async () => {
    const h = await harness();
    const folder = await h.section("F");
    const onFolder = await h.newAgent("on");
    const onOther = await h.newAgent("other");
    const none = await h.newAgent("none");
    for (const id of [onFolder, onOther]) await h.mutate({ type: "assign", agentId: id, sectionId: folder });
    await h.apply({ profileId: h.profileA.id, target: { sectionId: folder } });
    await h.mutate({ type: "assign", agentId: none, sectionId: folder });
    await h.apply({ profileId: h.profileB.id, overwrite: true, target: { agentIds: [onOther] } });
    expect(h.profileOf(onFolder)).toBe(h.profileA.id);
    expect(h.profileOf(onOther)).toBe(h.profileB.id);

    const removed = await h.apply({ profileId: null, target: { sectionId: folder } });
    expect(removed.updated.map((e) => e.agentId)).toEqual([onFolder]);
    expect(removed.skipped.map((e) => [e.agentId, e.reason])).toEqual(
      expect.arrayContaining([
        [onOther, "has-other-profile"],
        [none, "no-profile"],
      ]),
    );
    expect(h.profileOf(onFolder)).toBeNull();
    expect(h.profileOf(onOther)).toBe(h.profileB.id);
    expect(h.profiles.sectionDefault(folder)).toBeNull();

    const forced = await h.apply({ profileId: null, overwrite: true, target: { sectionId: folder } });
    expect(forced.updated.map((e) => e.agentId)).toEqual([onOther]);
    expect(h.profileOf(onOther)).toBeNull();
  });

  it("dryRun writes nothing and changes no agent", async () => {
    const h = await harness();
    const folder = await h.section("F");
    const agent = await h.newAgent("a");
    await h.mutate({ type: "assign", agentId: agent, sectionId: folder });
    const before = await readFile(h.profilesPath, "utf8");
    const result = await h.apply({
      profileId: h.profileA.id,
      dryRun: true,
      autoApplyNew: true,
      target: { sectionId: folder },
    });
    expect(result.dryRun).toBe(true);
    expect(result.updated.map((e) => e.agentId)).toEqual([agent]);
    expect(h.profileOf(agent)).toBeNull();
    expect(h.profiles.sectionDefault(folder)).toBeNull();
    expect(await readFile(h.profilesPath, "utf8")).toBe(before);
  });
});

describe("AgentService sidebar auto-apply and cleanup", () => {
  it("assigns agents created in or moved into an autoApplyNew folder, never overriding an existing profile", async () => {
    const h = await harness();
    const folder = await h.section("Auto");
    await h.apply({ profileId: h.profileA.id, autoApplyNew: true, target: { sectionId: folder } });

    const created = await h.newAgent("new");
    await h.mutate({ type: "assign", agentId: created, sectionId: folder });
    await tick();
    expect(h.profileOf(created)).toBe(h.profileA.id);

    const owned = await h.newAgent("owned", h.profileB.id);
    await h.mutate({ type: "assign", agentId: owned, sectionId: folder });
    await tick();
    expect(h.profileOf(owned)).toBe(h.profileB.id);

    const moved = await h.newAgent("moved");
    const other = await h.section("Other");
    await h.mutate({ type: "assign", agentId: moved, sectionId: other });
    await tick();
    expect(h.profileOf(moved)).toBeNull();
    await h.mutate({ type: "move-agent", agentId: moved, sectionId: folder, beforeAgentId: null });
    await tick();
    expect(h.profileOf(moved)).toBe(h.profileA.id);
  });

  it("does not auto-apply when autoApplyNew is off", async () => {
    const h = await harness();
    const folder = await h.section("Manual");
    await h.apply({ profileId: h.profileA.id, autoApplyNew: false, target: { sectionId: folder } });
    const agent = await h.newAgent("x");
    await h.mutate({ type: "assign", agentId: agent, sectionId: folder });
    await tick();
    expect(h.profileOf(agent)).toBeNull();
  });

  it("parent folder with includeSubsections covers agents placed in subfolders", async () => {
    const h = await harness();
    const parent = await h.section("Parent");
    const child = await h.section("Child", parent);
    const flatParent = await h.section("FlatParent");
    const flatChild = await h.section("FlatChild", flatParent);
    await h.apply({
      profileId: h.profileA.id,
      autoApplyNew: true,
      target: { sectionId: parent, includeSubsections: true },
    });
    await h.apply({ profileId: h.profileB.id, autoApplyNew: true, target: { sectionId: flatParent } });

    const deepAgent = await h.newAgent("deep");
    await h.mutate({ type: "assign", agentId: deepAgent, sectionId: child });
    const flatAgent = await h.newAgent("flat");
    await h.mutate({ type: "assign", agentId: flatAgent, sectionId: flatChild });
    await tick();
    expect(h.profileOf(deepAgent)).toBe(h.profileA.id);
    expect(h.profileOf(flatAgent)).toBeNull();
  });

  it("deleting a folder removes its sectionDefault; deleting a profile removes every default pointing at it", async () => {
    const h = await harness();
    const f1 = await h.section("F1");
    const f2 = await h.section("F2");
    const f3 = await h.section("F3");
    await h.apply({ profileId: h.profileA.id, target: { sectionId: f1 } });
    await h.apply({ profileId: h.profileA.id, target: { sectionId: f2 } });
    await h.apply({ profileId: h.profileB.id, target: { sectionId: f3 } });
    expect(Object.keys(h.service.listModelProfileSectionDefaults()).sort()).toEqual([f1, f2, f3].sort());

    await h.mutate({ type: "delete", sectionId: f1 });
    await tick();
    expect(Object.keys(h.service.listModelProfileSectionDefaults()).sort()).toEqual([f2, f3].sort());

    await run(h.service.deleteModelProfile(h.profileA.id));
    expect(Object.keys(h.service.listModelProfileSectionDefaults())).toEqual([f3]);
  });
});
