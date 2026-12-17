import { parseApplyModelProfileInput } from "@openbot/contracts/ipc";
import { describe, expect, it } from "vitest";
import {
  agentsPlacedInSections,
  planModelProfileApply,
  sectionAgentIds,
  sectionDefaultForAgent,
  sectionScope,
} from "./model-profile-groups";

// Folder tree: team > team-sub > team-deep, plus a sibling "other".
const layout = {
  sections: [
    { id: "team", name: "Team" },
    { id: "team-sub", name: "Sub", parentId: "team" },
    { id: "team-deep", name: "Deep", parentId: "team-sub" },
    { id: "other", name: "Other" },
  ],
  order: ["team", "other"],
  agentAssignments: { a1: "team", a2: "team-sub", a3: "team-deep", a4: "other" },
};

describe("model profile groups", () => {
  it("covers subfolders only when asked", () => {
    expect([...sectionScope(layout, "team", false)]).toEqual(["team"]);
    expect([...sectionScope(layout, "team", true)].sort()).toEqual(["team", "team-deep", "team-sub"]);
    expect(sectionAgentIds(layout, "team", false)).toEqual(["a1"]);
    expect(sectionAgentIds(layout, "team", true)).toEqual(["a1", "a2", "a3"]);
    expect(sectionAgentIds(layout, "team-sub", true)).toEqual(["a2", "a3"]);
  });

  it("finds the own folder default first, then the nearest ancestor that includes subfolders", () => {
    const defaults = {
      team: { profileId: "mp_team", autoApplyNew: true, includeSubsections: true },
      "team-sub": { profileId: "mp_sub", autoApplyNew: true },
    };
    expect(sectionDefaultForAgent(layout, defaults, "a1")).toEqual({ sectionId: "team", value: defaults.team });
    expect(sectionDefaultForAgent(layout, defaults, "a2")?.sectionId).toBe("team-sub");
    // team-sub does not include subfolders, so team-deep falls back to team.
    expect(sectionDefaultForAgent(layout, defaults, "a3")?.sectionId).toBe("team");
    expect(sectionDefaultForAgent(layout, defaults, "a4")).toBeNull();
    expect(sectionDefaultForAgent(layout, defaults, "unknown")).toBeNull();
  });

  it("ignores an ancestor default without includeSubsections", () => {
    const defaults = { team: { profileId: "mp_team", autoApplyNew: true } };
    expect(sectionDefaultForAgent(layout, defaults, "a2")).toBeNull();
  });

  it("plans assignments: keeps other profiles unless overwrite and never touches the Workflow Builder", () => {
    const agents = [
      { id: "free", name: "Free", modelProfileId: null, workflowBuilder: false },
      { id: "same", name: "Same", modelProfileId: "mp_a", workflowBuilder: false },
      { id: "other", name: "Other", modelProfileId: "mp_b", workflowBuilder: false },
      { id: "builder", name: "Builder", modelProfileId: null, workflowBuilder: true },
      { id: "gone", missing: true as const },
    ];
    const plan = planModelProfileApply({ profileId: "mp_a", agents, overwrite: false });
    expect(plan.updates.map((row) => row.agentId)).toEqual(["free"]);
    expect(plan.skipped.map((row) => [row.agentId, row.reason])).toEqual([
      ["same", "already-applied"],
      ["other", "has-other-profile"],
      ["builder", "workflow-builder"],
      ["gone", "not-found"],
    ]);

    const forced = planModelProfileApply({ profileId: "mp_a", agents, overwrite: true });
    expect(forced.updates.map((row) => row.agentId)).toEqual(["free", "other"]);
    expect(forced.updates.find((row) => row.agentId === "other")?.previousProfileId).toBe("mp_b");
  });

  it("plans removal: a folder target removes only its own profile unless overwrite", () => {
    const agents = [
      { id: "none", modelProfileId: null, workflowBuilder: false },
      { id: "folder", modelProfileId: "mp_folder", workflowBuilder: false },
      { id: "own", modelProfileId: "mp_own", workflowBuilder: false },
    ];
    const folder = planModelProfileApply({
      profileId: null,
      agents,
      overwrite: false,
      removableProfileId: "mp_folder",
    });
    expect(folder.updates.map((row) => row.agentId)).toEqual(["folder"]);
    expect(folder.skipped.map((row) => [row.agentId, row.reason])).toEqual([
      ["none", "no-profile"],
      ["own", "has-other-profile"],
    ]);

    const noDefault = planModelProfileApply({ profileId: null, agents, overwrite: false, removableProfileId: null });
    expect(noDefault.updates).toEqual([]);

    const forced = planModelProfileApply({ profileId: null, agents, overwrite: true, removableProfileId: "mp_folder" });
    expect(forced.updates.map((row) => row.agentId)).toEqual(["folder", "own"]);

    const explicit = planModelProfileApply({ profileId: null, agents, overwrite: false });
    expect(explicit.updates.map((row) => row.agentId)).toEqual(["folder", "own"]);
  });

  it("plans a folder switch: agents on the folder's previous profile follow the new one without overwrite", () => {
    const agents = [
      { id: "none", modelProfileId: null, workflowBuilder: false },
      { id: "folder", modelProfileId: "mp_folder", workflowBuilder: false },
      { id: "own", modelProfileId: "mp_own", workflowBuilder: false },
    ];
    const plan = planModelProfileApply({
      profileId: "mp_next",
      agents,
      overwrite: false,
      removableProfileId: "mp_folder",
    });
    expect(plan.updates.map((row) => row.agentId)).toEqual(["none", "folder"]);
    expect(plan.skipped.map((row) => [row.agentId, row.reason])).toEqual([["own", "has-other-profile"]]);
    const noDefault = planModelProfileApply({
      profileId: "mp_next",
      agents,
      overwrite: false,
      removableProfileId: null,
    });
    expect(noDefault.updates.map((row) => row.agentId)).toEqual(["none"]);
  });

  it("lists agents that were placed or moved", () => {
    const next = { ...layout, agentAssignments: { ...layout.agentAssignments, a4: "team", a5: "team" } };
    expect(agentsPlacedInSections(layout, next).sort()).toEqual(["a4", "a5"]);
    expect(agentsPlacedInSections(null, layout).sort()).toEqual(["a1", "a2", "a3", "a4"]);
  });
});

describe("parseApplyModelProfileInput", () => {
  it("accepts exactly one target", () => {
    expect(parseApplyModelProfileInput({ profileId: "mp_a", target: { agentIds: ["a1"] } })).toMatchObject({
      profileId: "mp_a",
      target: { agentIds: ["a1"] },
    });
    expect(
      parseApplyModelProfileInput({
        profileId: null,
        target: { sectionId: "team", includeSubsections: true },
        autoApplyNew: true,
        dryRun: true,
      }),
    ).toMatchObject({ profileId: null, target: { sectionId: "team", includeSubsections: true }, dryRun: true });
    expect(() =>
      parseApplyModelProfileInput({ profileId: "mp_a", target: { agentIds: ["a1"], channelId: "c1" } }),
    ).toThrow();
    expect(() => parseApplyModelProfileInput({ profileId: "mp_a", target: {} })).toThrow();
  });

  it("allows autoApplyNew only with a folder target", () => {
    expect(() =>
      parseApplyModelProfileInput({ profileId: "mp_a", target: { agentIds: ["a1"] }, autoApplyNew: true }),
    ).toThrow();
  });
});
