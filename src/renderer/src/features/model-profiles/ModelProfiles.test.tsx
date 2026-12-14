import type {
  AgentModelProfileState,
  AgentStatus,
  ClientAgentModelOption,
  ModelProfile,
} from "@openbot/contracts/ipc";
import { en, loadLocale, translateFor } from "@openbot/i18n";
import { messages as viAgentSettings } from "../../../../../packages/i18n/src/messages/vi/agentSettings";
import { messages as viModelProfiles } from "../../../../../packages/i18n/src/messages/vi/modelProfiles";
import { messages as viServer } from "../../../../../packages/i18n/src/messages/vi/server";
import { TextProvider } from "@openbot/ui/text";
import { ModelProfileFallbackStatus } from "@openbot/ui/features/model-profiles/ModelProfileFallbackStatus";
import { ModelProfileSelect } from "@openbot/ui/features/model-profiles/ModelProfileSelect";
import { ModelProfilesPanel } from "@openbot/ui/features/model-profiles/ModelProfilesPanel";
import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";
import {
  buildAgentModelProfileState,
  evaluateModelProfileRoute,
} from "../../../../backend/agent/model-profile-router";

const AGENT_STATUS: AgentStatus = {
  phase: "ready",
  cliVersion: "1.0.0",
  auth: { kind: "claude", email: null },
  providers: [
    { id: "claude", state: "available", version: null, message: null, off: false },
    { id: "antigravity", state: "available", version: null, message: null, off: false },
    { id: "codex", state: "available", version: null, message: null, off: false },
  ],
  capabilities: { chat: "ready", browser: "ready", computerUse: "ready" },
  message: null,
  fullAccess: true,
};

const MODEL_OPTIONS: ClientAgentModelOption[] = [
  {
    id: "claude-sonnet-4-6",
    name: "Claude Sonnet 4.6",
    description: "Claude Sonnet 4.6",
    provider: "claude",
    defaultReasoningEffort: "medium",
    supportedReasoningEfforts: ["low", "medium", "high"],
  },
  {
    id: "gemini-4-neon",
    name: "Gemini 4 Neon",
    description: "Gemini 4 Neon",
    provider: "antigravity",
    defaultReasoningEffort: "medium",
    supportedReasoningEfforts: ["low", "medium", "high"],
  },
  {
    id: "gpt-6.3-astra",
    name: "GPT-6.3 Astra",
    description: "GPT-6.3 Astra",
    provider: "codex",
    defaultReasoningEffort: "low",
    supportedReasoningEfforts: ["low", "medium", "high"],
  },
];

function sampleProfile(overrides: Partial<ModelProfile> = {}): ModelProfile {
  return {
    id: "mp_test_1",
    name: "Claude + Gemini Coding",
    description: "Use Claude first, fallback to Gemini",
    autoReturn: true,
    entries: [
      {
        provider: "claude",
        model: "claude-sonnet-4-6",
        minRemainingPercent: 15,
        windowScope: "any",
      },
      {
        provider: "antigravity",
        model: "gemini-4-neon",
        minRemainingPercent: 10,
        windowScope: "primary",
      },
    ],
    createdAt: "2026-12-15T00:00:00.000Z",
    updatedAt: "2026-12-15T00:00:00.000Z",
    ...overrides,
  };
}

describe("ModelProfilesPanel UI CRUD", () => {
  it("creates a profile with up to 8 tiers, enforces max 8 limit, reorders tiers, and configures threshold & autoReturn", async () => {
    const onCreate = vi.fn(async (input) =>
      sampleProfile({
        id: "mp_created",
        name: input.name,
        description: input.description,
        autoReturn: input.autoReturn ?? true,
        entries: input.entries.map((e: any) => ({
          ...e,
          minRemainingPercent: e.minRemainingPercent ?? 15,
          windowScope: e.windowScope ?? "any",
        })),
      }),
    );

    render(() => (
      <TextProvider locale="en">
        <ModelProfilesPanel
          profiles={[]}
          agentStatus={AGENT_STATUS}
          modelOptions={MODEL_OPTIONS}
          onCreate={onCreate}
          onUpdate={vi.fn()}
          onDelete={vi.fn()}
        />
      </TextProvider>
    ));

    expect(screen.getByText("No model profiles yet")).toBeInTheDocument();
    screen.getAllByRole("button", { name: "New profile" })[0]!.click();

    const nameInput = (await screen.findByPlaceholderText("e.g. Claude + Gemini Coding")) as HTMLInputElement;
    nameInput.value = "  8-Tier Profile  ";
    nameInput.dispatchEvent(new InputEvent("input", { bubbles: true }));

    const descInput = screen.getByPlaceholderText("When to use this profile") as HTMLInputElement;
    descInput.value = "Multi-provider chain";
    descInput.dispatchEvent(new InputEvent("input", { bubbles: true }));

    // Toggle autoReturn off
    const autoReturnSwitch = screen.getByRole("switch", { name: "Auto-return to higher priority" });
    autoReturnSwitch.click();

    // Add 7 more tiers (1 initial + 7 = 8)
    for (let i = 0; i < 7; i++) {
      const addBtn = screen.getByRole("button", { name: "Add model tier" });
      addBtn.click();
      await Promise.resolve();
    }

    await waitFor(() => {
      expect(screen.queryByRole("button", { name: "Add model tier" })).not.toBeInTheDocument();
      expect(screen.getByText("Maximum of 8 tiers reached.")).toBeInTheDocument();
    });

    // Update threshold on Tier 1
    const thresholdInputs = screen.getAllByLabelText("Switch threshold") as HTMLInputElement[];
    expect(thresholdInputs).toHaveLength(8);
    thresholdInputs[0]!.value = "22";
    thresholdInputs[0]!.dispatchEvent(new InputEvent("input", { bubbles: true }));

    // Reorder Tier 2 up to Tier 1
    const moveUpTier2 = screen.getByRole("button", { name: "Move tier 2 up" });
    moveUpTier2.click();
    await Promise.resolve();

    // Save
    screen.getByRole("button", { name: "Save" }).click();

    await waitFor(() => expect(onCreate).toHaveBeenCalledTimes(1));
    const payload = onCreate.mock.calls[0]![0];
    expect(payload.name).toBe("8-Tier Profile");
    expect(payload.description).toBe("Multi-provider chain");
    expect(payload.autoReturn).toBe(false);
    expect(payload.entries).toHaveLength(8);
    // Tier 1 (previously Tier 2) moved up, while previous Tier 1 (threshold 22) is now at index 1
    expect(payload.entries[1]?.minRemainingPercent).toBe(22);
  });

  it("edits, duplicates, and deletes an existing profile with confirmation and displays agent count", async () => {
    const existing = sampleProfile();
    const onCreate = vi.fn(async (input) => sampleProfile({ id: "mp_copy", name: input.name, entries: input.entries }));
    const onUpdate = vi.fn(async (input) => sampleProfile({ ...existing, ...input }));
    const onDelete = vi.fn(async () => undefined);

    render(() => (
      <TextProvider locale="en">
        <ModelProfilesPanel
          profiles={[existing]}
          agentStatus={AGENT_STATUS}
          modelOptions={MODEL_OPTIONS}
          agentCount={() => 2}
          onCreate={onCreate}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      </TextProvider>
    ));

    expect(screen.getByText("Claude + Gemini Coding")).toBeInTheDocument();
    expect(screen.getByText("Used by 2 agents")).toBeInTheDocument();

    // Edit
    screen.getByRole("button", { name: "Edit" }).click();
    const nameInput = (await screen.findByPlaceholderText("e.g. Claude + Gemini Coding")) as HTMLInputElement;
    nameInput.value = "Renamed Profile";
    nameInput.dispatchEvent(new InputEvent("input", { bubbles: true }));
    await Promise.resolve();
    screen.getByRole("button", { name: "Save" }).click();

    await waitFor(() => expect(onUpdate).toHaveBeenCalledTimes(1));
    expect(onUpdate.mock.calls[0]![0].id).toBe(existing.id);
    expect(onUpdate.mock.calls[0]![0].name).toBe("Renamed Profile");

    // Duplicate via actions menu
    const actionsBtn = await screen.findByRole("button", { name: "Actions for Claude + Gemini Coding" });
    fireEvent.keyDown(actionsBtn, { key: "Enter" });
    const duplicateItem = await screen.findByText("Duplicate");
    fireEvent.pointerDown(duplicateItem, { button: 0 });
    fireEvent.pointerUp(duplicateItem, { button: 0 });
    fireEvent.click(duplicateItem);
    await waitFor(() => expect(onCreate).toHaveBeenCalledTimes(1));
    expect(onCreate.mock.calls[0]![0].name).toBe("Claude + Gemini Coding (copy)");

    // Delete via actions menu + ConfirmDialog
    const actionsBtn2 = await screen.findByRole("button", { name: "Actions for Claude + Gemini Coding" });
    fireEvent.keyDown(actionsBtn2, { key: "Enter" });
    const deleteItem = await screen.findByText("Delete");
    fireEvent.pointerDown(deleteItem, { button: 0 });
    fireEvent.pointerUp(deleteItem, { button: 0 });
    fireEvent.click(deleteItem);
    expect(await screen.findByText("Delete Claude + Gemini Coding?")).toBeInTheDocument();
    (await screen.findByRole("button", { name: "Delete profile" })).click();

    await waitFor(() => expect(onDelete).toHaveBeenCalledWith(existing.id));
  });
});

describe("ModelProfileSelect & ModelProfileFallbackStatus integration", () => {
  it("renders ModelProfileSelect with assigned profile and manage action", async () => {
    await loadLocale("vi");
    const profile = sampleProfile();
    const onManage = vi.fn();

    render(() => (
      <TextProvider locale="vi">
        <ModelProfileSelect
          value={profile.id}
          profiles={[profile]}
          onChange={vi.fn()}
          onManage={onManage}
        />
      </TextProvider>
    ));

    expect(screen.getByText("Hồ sơ mô hình")).toBeInTheDocument();
    expect(screen.getByText("Claude + Gemini Coding")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Quản lý" }));
    expect(onManage).toHaveBeenCalledTimes(1);
  });

  it("displays fallback reason on UI when Claude <= 15% switches to Gemini and hides it when Claude >= 25% returns", async () => {
    await loadLocale("vi");
    const profile = sampleProfile();

    // 1. Claude at 12% remaining -> Gemini fallback
    const fallbackDecision = evaluateModelProfileRoute({
      profile,
      entries: [
        {
          entry: profile.entries[0]!,
          index: 0,
          reportsUsage: true,
          reading: { primary: { usedPercent: 88, resetsAt: 2_000_000, windowDurationMins: 300 }, secondary: null },
          providerAvailable: true,
          workspaceBlocked: false,
          usageLimited: false,
          providerFailed: false,
        },
        {
          entry: profile.entries[1]!,
          index: 1,
          reportsUsage: true,
          reading: { primary: { usedPercent: 10, resetsAt: 2_000_000, windowDurationMins: 300 }, secondary: null },
          providerAvailable: true,
          workspaceBlocked: false,
          usageLimited: false,
          providerFailed: false,
        },
      ],
      current: { provider: "claude", model: "claude-sonnet-4-6" },
      nowSeconds: 1_000_000,
    });
    const fallbackState: AgentModelProfileState = buildAgentModelProfileState("agent-1", profile, fallbackDecision);

    const { unmount } = render(() => (
      <TextProvider locale="vi">
        <ModelProfileFallbackStatus
          state={fallbackState}
          modelOptions={MODEL_OPTIONS}
          providers={AGENT_STATUS.providers}
          variant="banner"
          includeProfileName
        />
      </TextProvider>
    ));

    expect(screen.getByText("Đang dùng bậc dự phòng")).toBeInTheDocument();
    expect(
      screen.getByText("Claude còn 12%, đang dùng Gemini (Gemini 4 Neon) theo profile Claude + Gemini Coding"),
    ).toBeInTheDocument();
    unmount();

    // 2. Claude recovers to 25% remaining -> returns to Claude -> no fallback banner
    const returnDecision = evaluateModelProfileRoute({
      profile,
      entries: [
        {
          entry: profile.entries[0]!,
          index: 0,
          reportsUsage: true,
          reading: { primary: { usedPercent: 75, resetsAt: 2_000_000, windowDurationMins: 300 }, secondary: null },
          providerAvailable: true,
          workspaceBlocked: false,
          usageLimited: false,
          providerFailed: false,
        },
        {
          entry: profile.entries[1]!,
          index: 1,
          reportsUsage: true,
          reading: { primary: { usedPercent: 10, resetsAt: 2_000_000, windowDurationMins: 300 }, secondary: null },
          providerAvailable: true,
          workspaceBlocked: false,
          usageLimited: false,
          providerFailed: false,
        },
      ],
      current: { provider: "antigravity", model: "gemini-4-neon" },
      nowSeconds: 1_000_000,
    });
    const recoveredState = buildAgentModelProfileState("agent-1", profile, returnDecision);
    expect(recoveredState.isFallback).toBe(false);

    render(() => (
      <TextProvider locale="vi">
        <ModelProfileFallbackStatus
          state={recoveredState}
          modelOptions={MODEL_OPTIONS}
          providers={AGENT_STATUS.providers}
          variant="banner"
          includeProfileName
        />
      </TextProvider>
    ));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});

describe("Model Profiles i18n completeness (English & Vietnamese)", () => {
  function extractPlaceholders(text: string): string[] {
    return Array.from(text.matchAll(/\{([a-zA-Z0-9_]+)\}/g), (m) => m[1]!).sort();
  }

  function messageText(entry: unknown): string {
    if (typeof entry === "string") return entry;
    if (entry && typeof entry === "object") {
      const record = entry as Record<string, unknown>;
      return String(record.other ?? record.one ?? "");
    }
    return "";
  }

  it("has complete, non-empty Vietnamese translations and matching placeholders for all Model Profiles keys", () => {
    const viCatalog: Record<string, unknown> = {
      ...viModelProfiles,
      ...viAgentSettings,
      ...viServer,
    };

    const relevantKeys = Object.keys(en).filter(
      (key) =>
        key.startsWith("modelProfiles.") ||
        key.startsWith("agentSettings.modelProfile.") ||
        key.startsWith("server.settings.modelProfiles"),
    );

    expect(relevantKeys.length).toBeGreaterThanOrEqual(45);

    const tVi = translateFor("vi");
    expect(typeof tVi).toBe("function");

    for (const key of relevantKeys) {
      const enVal = messageText((en as Record<string, unknown>)[key]);
      const viVal = messageText(viCatalog[key]);

      expect(enVal.trim().length, `Missing EN text for ${key}`).toBeGreaterThan(0);
      expect(viCatalog[key], `Missing VI translation for ${key}`).toBeDefined();
      expect(viVal.trim().length, `Empty VI translation for ${key}`).toBeGreaterThan(0);
      expect(extractPlaceholders(viVal), `Placeholder mismatch for ${key}`).toEqual(extractPlaceholders(enVal));
    }
  });
});
