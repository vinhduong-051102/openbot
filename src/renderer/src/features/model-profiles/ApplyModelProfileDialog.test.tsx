import type {
  AgentStatus,
  ApplyModelProfileInput,
  ApplyModelProfileResult,
  ModelProfile,
} from "@openbot/contracts/ipc";
import { ApplyModelProfileDialog } from "@openbot/ui/features/model-profiles/ApplyModelProfileDialog";
import { ModelProfilesPanel } from "@openbot/ui/features/model-profiles/ModelProfilesPanel";
import { TextProvider } from "@openbot/ui/text";
import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import { modelProfileDialogSections } from "./SectionModelProfileDialog";

const PROFILE: ModelProfile = {
  id: "mp_group_1",
  name: "Coding chain",
  autoReturn: true,
  entries: [{ provider: "claude", model: "claude-sonnet-4-6", minRemainingPercent: 15, windowScope: "any" }],
  createdAt: "2026-12-15T00:00:00.000Z",
  updatedAt: "2026-12-15T00:00:00.000Z",
};

const SECTIONS = [
  { id: "sec_team", label: "Team" },
  { id: "sec_writers", label: "Team / Writers" },
];

const AGENT_STATUS: AgentStatus = {
  phase: "ready",
  cliVersion: "1.0.0",
  auth: { kind: "claude", email: null },
  providers: [{ id: "claude", state: "available", version: null, message: null, off: false }],
  capabilities: { chat: "ready", browser: "ready", computerUse: "ready" },
  message: null,
  fullAccess: true,
};

function result(input: ApplyModelProfileInput, updated: number, otherProfile = 0): ApplyModelProfileResult {
  return {
    profileId: input.profileId,
    dryRun: input.dryRun === true,
    updated: Array.from({ length: updated }, (_, index) => ({ agentId: `a${index}` })),
    skipped: Array.from({ length: otherProfile }, (_, index) => ({
      agentId: `s${index}`,
      reason: "has-other-profile" as const,
    })),
    failed: [],
  };
}

describe("ApplyModelProfileDialog (sidebar folder)", () => {
  it("previews with dryRun, follows the options, and applies to the folder", async () => {
    const onApply = vi.fn(async (input: ApplyModelProfileInput) =>
      result(input, input.overwrite ? 3 : 2, input.overwrite ? 0 : 1),
    );
    const onClose = vi.fn();

    render(() => (
      <TextProvider locale="en">
        <ApplyModelProfileDialog
          open
          onClose={onClose}
          profiles={[PROFILE]}
          sections={SECTIONS}
          sectionId="sec_team"
          onApply={onApply}
        />
      </TextProvider>
    ));

    const title = await screen.findByText("Apply model profile to folder");
    expect(title).toBeInTheDocument();
    const main = title.closest(".model-profile-group-main");
    expect(main).not.toBeNull();
    expect(main?.querySelector(".model-profile-group-body")).not.toBeNull();
    expect(main?.querySelector(".model-profile-group-actions")).toBeNull();
    expect(screen.getByText("Team")).toBeInTheDocument();
    expect(await screen.findByText("2 agents will use this profile")).toBeInTheDocument();
    expect(screen.getByText("1 agent keeps its own profile (tick Overwrite to replace it)")).toBeInTheDocument();
    expect(onApply.mock.calls[0]?.[0]).toEqual({
      profileId: PROFILE.id,
      target: { sectionId: "sec_team", includeSubsections: false },
      overwrite: false,
      dryRun: true,
    });

    fireEvent.click(screen.getByLabelText("Overwrite agents' own profiles"));
    fireEvent.click(screen.getByLabelText("Include subfolders"));
    expect(await screen.findByText("3 agents will use this profile")).toBeInTheDocument();
    const lastPreview = onApply.mock.calls.at(-1)?.[0];
    expect(lastPreview?.dryRun).toBe(true);
    expect(lastPreview?.overwrite).toBe(true);
    expect(lastPreview?.target).toEqual({ sectionId: "sec_team", includeSubsections: true });

    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    const applied = onApply.mock.calls.find((call) => call[0].dryRun !== true)?.[0];
    expect(applied).toEqual({
      profileId: PROFILE.id,
      target: { sectionId: "sec_team", includeSubsections: true },
      overwrite: true,
      autoApplyNew: true,
    });
  });

  it("removes the profile from the folder with profileId null and starts from the stored folder default", async () => {
    const onApply = vi.fn(async (input: ApplyModelProfileInput) => result(input, 1));
    const onClose = vi.fn();

    render(() => (
      <TextProvider locale="en">
        <ApplyModelProfileDialog
          open
          onClose={onClose}
          profiles={[PROFILE]}
          sections={SECTIONS}
          sectionDefaults={{ sec_writers: { profileId: PROFILE.id, autoApplyNew: false, includeSubsections: true } }}
          sectionId="sec_writers"
          onApply={onApply}
        />
      </TextProvider>
    ));

    expect(await screen.findByText("This folder currently uses Coding chain.")).toBeInTheDocument();
    expect(screen.getByLabelText("Include subfolders")).toBeChecked();
    expect(screen.getByLabelText("Apply automatically to new agents")).not.toBeChecked();

    fireEvent.click(screen.getByRole("button", { name: "Remove from folder" }));
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    const removed = onApply.mock.calls.find((call) => call[0].dryRun !== true)?.[0];
    expect(removed).toEqual({
      profileId: null,
      target: { sectionId: "sec_writers", includeSubsections: true },
      overwrite: false,
    });
  });

  it("shows the folder error and keeps the dialog open when applying fails", async () => {
    const onApply = vi.fn(async (input: ApplyModelProfileInput) => {
      if (!input.dryRun) throw new Error("Folder not found.");
      return result(input, 1);
    });
    const onClose = vi.fn();

    render(() => (
      <TextProvider locale="en">
        <ApplyModelProfileDialog
          open
          onClose={onClose}
          profiles={[PROFILE]}
          sections={SECTIONS}
          sectionId="sec_team"
          onApply={onApply}
        />
      </TextProvider>
    ));

    await screen.findByText("1 agent will use this profile");
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("Folder not found.");
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe("ModelProfilesPanel folder usage", () => {
  it("shows the folders using a profile and opens the folder dialog from the profile row", async () => {
    const onApply = vi.fn(async (input: ApplyModelProfileInput) => result(input, 0));

    render(() => (
      <TextProvider locale="en">
        <ModelProfilesPanel
          profiles={[PROFILE]}
          agentStatus={AGENT_STATUS}
          modelOptions={[]}
          agentCount={() => 4}
          groups={{
            sections: SECTIONS,
            sectionDefaults: { sec_team: { profileId: PROFILE.id, autoApplyNew: true } },
            onApply,
          }}
          onCreate={vi.fn()}
          onUpdate={vi.fn()}
          onDelete={vi.fn()}
        />
      </TextProvider>
    ));

    expect(screen.getByText("Used by 4 agents")).toBeInTheDocument();
    expect(screen.getByText("Folder: Team")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Apply to folder…" }));
    expect(await screen.findByText("Apply model profile to folder")).toBeInTheDocument();
    await waitFor(() => expect(onApply).toHaveBeenCalled());
    expect(onApply.mock.calls[0]?.[0]).toMatchObject({ profileId: PROFILE.id, dryRun: true });
  });
});

describe("modelProfileDialogSections", () => {
  it("builds folder paths from parents", () => {
    expect(
      modelProfileDialogSections([
        { id: "a", name: "Team" },
        { id: "b", name: "Writers", parentId: "a" },
      ]),
    ).toEqual([
      { id: "a", label: "Team" },
      { id: "b", label: "Team / Writers" },
    ]);
  });
});
