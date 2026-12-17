import type {
  AgentModelProfileState,
  AgentStatus,
  ClientAgentModelOption,
  CreateModelProfileInput,
  ModelProfile,
  ModelProfileEntryInput,
  UpdateModelProfileInput,
} from "@openbot/contracts/ipc";
import { en, loadLocale, type Message, translateFor } from "@openbot/i18n";
import { Dialog } from "@openbot/ui";
import { ModelProfileFallbackStatus } from "@openbot/ui/features/model-profiles/ModelProfileFallbackStatus";
import { ModelProfileSelect } from "@openbot/ui/features/model-profiles/ModelProfileSelect";
import { ModelProfilesPanel } from "@openbot/ui/features/model-profiles/ModelProfilesPanel";
import { TextProvider } from "@openbot/ui/text";
import { fireEvent, render, screen, waitFor, within } from "@solidjs/testing-library";
import { createSignal } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import { messages as viAgentSettings } from "../../../../../packages/i18n/src/messages/vi/agentSettings";
import { messages as viModelProfiles } from "../../../../../packages/i18n/src/messages/vi/modelProfiles";
import { messages as viServer } from "../../../../../packages/i18n/src/messages/vi/server";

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

function asInputElement(element: HTMLElement): HTMLInputElement {
  if (!(element instanceof HTMLInputElement)) {
    throw new Error("Expected HTMLInputElement");
  }
  return element;
}

function asHtmlElement(element: Element | null | undefined, label: string): HTMLElement {
  if (!(element instanceof HTMLElement)) {
    throw new Error(`Expected HTMLElement for ${label}`);
  }
  return element;
}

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

function normalizeInputEntries(entries: readonly ModelProfileEntryInput[]) {
  return entries.map((entry) => ({
    ...entry,
    minRemainingPercent: entry.minRemainingPercent ?? 15,
    windowScope: entry.windowScope ?? "any",
  }));
}

describe("ModelProfilesPanel UI CRUD", () => {
  it("creates a profile with up to 8 tiers, enforces max 8 limit, reorders tiers, and configures threshold & autoReturn", async () => {
    const onCreate = vi.fn(async (input: CreateModelProfileInput) =>
      sampleProfile({
        id: "mp_created",
        name: input.name,
        description: input.description,
        autoReturn: input.autoReturn ?? true,
        entries: normalizeInputEntries(input.entries),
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
    const newProfileBtn = screen.getAllByRole("button", { name: "New profile" })[0];
    if (!newProfileBtn) throw new Error("Missing New profile button");
    newProfileBtn.click();

    const nameInput = asInputElement(await screen.findByPlaceholderText("e.g. Claude + Gemini Coding"));
    nameInput.value = "  8-Tier Profile  ";
    nameInput.dispatchEvent(new InputEvent("input", { bubbles: true }));

    const descInput = asInputElement(screen.getByPlaceholderText("When to use this profile"));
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

    // Update the 5-hour and weekly thresholds on Tier 1 (scope "any" shows both)
    const thresholdInputs = screen.getAllByLabelText("5-hour threshold");
    expect(thresholdInputs).toHaveLength(8);
    expect(screen.getAllByLabelText("Weekly threshold")).toHaveLength(8);
    const firstThreshold = asInputElement(asHtmlElement(thresholdInputs[0], "first threshold input"));
    firstThreshold.value = "22";
    firstThreshold.dispatchEvent(new InputEvent("input", { bubbles: true }));
    const firstWeekly = asInputElement(
      asHtmlElement(screen.getAllByLabelText("Weekly threshold")[0], "first weekly threshold input"),
    );
    firstWeekly.value = "7";
    firstWeekly.dispatchEvent(new InputEvent("input", { bubbles: true }));

    // Reorder Tier 2 up to Tier 1
    const moveUpTier2 = screen.getByRole("button", { name: "Move tier 2 up" });
    moveUpTier2.click();
    await Promise.resolve();

    // Save
    screen.getByRole("button", { name: "Save" }).click();

    await waitFor(() => expect(onCreate).toHaveBeenCalledTimes(1));
    const payload = onCreate.mock.calls[0]?.[0];
    expect(payload?.name).toBe("8-Tier Profile");
    expect(payload?.description).toBe("Multi-provider chain");
    expect(payload?.autoReturn).toBe(false);
    expect(payload?.entries).toHaveLength(8);
    // Tier 1 (previously Tier 2) moved up, while previous Tier 1 (5h 22%, week 7%) is now at index 1
    expect(payload?.entries[1]).toMatchObject({
      primaryMinRemainingPercent: 22,
      secondaryMinRemainingPercent: 7,
      minRemainingPercent: 7,
    });
  });

  it("edits, duplicates, and deletes an existing profile with confirmation and displays agent count", async () => {
    const existing = sampleProfile();
    const onCreate = vi.fn(async (input: CreateModelProfileInput) =>
      sampleProfile({ id: "mp_copy", name: input.name, entries: normalizeInputEntries(input.entries) }),
    );
    const onUpdate = vi.fn(async (input: UpdateModelProfileInput) =>
      sampleProfile({
        ...existing,
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.entries !== undefined ? { entries: normalizeInputEntries(input.entries) } : {}),
      }),
    );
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
    const nameInput = asInputElement(await screen.findByPlaceholderText("e.g. Claude + Gemini Coding"));
    nameInput.value = "Renamed Profile";
    nameInput.dispatchEvent(new InputEvent("input", { bubbles: true }));
    await Promise.resolve();
    screen.getByRole("button", { name: "Save" }).click();

    await waitFor(() => expect(onUpdate).toHaveBeenCalledTimes(1));
    expect(onUpdate.mock.calls[0]?.[0].id).toBe(existing.id);
    expect(onUpdate.mock.calls[0]?.[0].name).toBe("Renamed Profile");

    // Duplicate via actions menu
    const actionsBtn = await screen.findByRole("button", { name: "Actions for Claude + Gemini Coding" });
    fireEvent.keyDown(actionsBtn, { key: "Enter" });
    const duplicateItem = await screen.findByText("Duplicate");
    fireEvent.pointerDown(duplicateItem, { button: 0 });
    fireEvent.pointerUp(duplicateItem, { button: 0 });
    fireEvent.click(duplicateItem);
    await waitFor(() => expect(onCreate).toHaveBeenCalledTimes(1));
    expect(onCreate.mock.calls[0]?.[0].name).toBe("Claude + Gemini Coding (copy)");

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

  it("changes model and reasoningEffort in editor without closing/unmounting picker and saves new values", async () => {
    const existing = sampleProfile({
      entries: [
        {
          provider: "claude",
          model: "claude-sonnet-4-6",
          reasoningEffort: "medium",
          minRemainingPercent: 15,
          windowScope: "any",
        },
      ],
    });
    const onUpdate = vi.fn(async (input: UpdateModelProfileInput) =>
      sampleProfile({
        ...existing,
        ...(input.entries !== undefined ? { entries: normalizeInputEntries(input.entries) } : {}),
      }),
    );

    render(() => (
      <TextProvider locale="en">
        <ModelProfilesPanel
          profiles={[existing]}
          agentStatus={AGENT_STATUS}
          modelOptions={MODEL_OPTIONS}
          onCreate={vi.fn()}
          onUpdate={onUpdate}
          onDelete={vi.fn()}
        />
      </TextProvider>
    ));

    // Open editor
    screen.getByRole("button", { name: "Edit" }).click();
    const pickerTrigger = await screen.findByRole("button", { name: /Tier 1:/i });

    // Open ProviderModelPicker popover (portaled)
    pickerTrigger.click();

    // Switch provider tab to Gemini (antigravity) and pick Gemini 4 Neon
    const geminiTab = await screen.findByRole("tab", { name: /Gemini/i });
    geminiTab.click();
    const geminiModelOption = await screen.findByRole("option", { name: /Gemini 4 Neon/i });
    geminiModelOption.click();

    // Popover must remain open and trigger must reflect the newly selected model
    await waitFor(() => {
      expect(pickerTrigger.textContent).toContain("Gemini 4 Neon");
      expect(screen.getByRole("tablist")).toBeInTheDocument();
    });

    // Open reasoning effort select on the active Gemini tab panel and choose High
    const geminiPanel = asHtmlElement(
      document.querySelector(`[role="tabpanel"][aria-labelledby="${geminiTab.id}"]`),
      "Gemini tabpanel",
    );
    const effortTrigger = within(geminiPanel).getByRole("button", { name: /effort/i });
    fireEvent.keyDown(effortTrigger, { key: "Enter" });
    const highOption = await screen.findByRole("option", { name: /^High$/i });
    highOption.click();
    await waitFor(() => expect(effortTrigger.textContent).toMatch(/High/i));

    // Popover should still be mounted after interacting with the reasoning effort menu
    expect(screen.getByRole("tablist")).toBeInTheDocument();

    // Save profile and verify updated provider, model, and reasoningEffort
    screen.getByRole("button", { name: "Save" }).click();

    await waitFor(() => expect(onUpdate).toHaveBeenCalledTimes(1));
    const saved = onUpdate.mock.calls[0]?.[0];
    expect(saved?.id).toBe(existing.id);
    expect(saved?.entries?.[0]).toMatchObject({
      provider: "antigravity",
      model: "gemini-4-neon",
      reasoningEffort: "high",
    });
  });

  it("shows selected checkmark and changes reasoningEffort with multi-account provider inside modal Dialog", async () => {
    const multiAccountStatus: AgentStatus = {
      ...AGENT_STATUS,
      providers: [
        {
          id: "claude",
          state: "available",
          version: null,
          message: null,
          off: false,
          accounts: [
            { id: "default", label: "Main", state: "connected", email: "main@example.com", message: null },
            { id: "work", label: "Work", state: "connected", email: "work@example.com", message: null },
          ],
        },
        { id: "antigravity", state: "available", version: null, message: null, off: false },
        { id: "codex", state: "available", version: null, message: null, off: false },
      ],
    };
    const multiModels: ClientAgentModelOption[] = [
      ...MODEL_OPTIONS,
      {
        id: "claude-opus-4-6",
        name: "Claude Opus 4.6",
        description: "Claude Opus 4.6",
        provider: "claude",
        defaultReasoningEffort: "medium",
        supportedReasoningEfforts: ["low", "medium", "high"],
      },
    ];
    const existing = sampleProfile({
      entries: [
        {
          provider: "claude",
          model: "claude-sonnet-4-6",
          reasoningEffort: "medium",
          minRemainingPercent: 15,
          windowScope: "any",
        },
      ],
    });
    const onUpdate = vi.fn(async (input: UpdateModelProfileInput) =>
      sampleProfile({
        ...existing,
        ...(input.entries !== undefined ? { entries: normalizeInputEntries(input.entries) } : {}),
      }),
    );

    render(() => {
      const [dialogMount, setDialogMount] = createSignal<HTMLElement | undefined>();
      return (
        <TextProvider locale="en">
          <Dialog.Root open modal>
            <Dialog.Portal>
              <Dialog.Content ref={setDialogMount}>
                <Dialog.Title>Server Settings</Dialog.Title>
                <ModelProfilesPanel
                  profiles={[existing]}
                  agentStatus={multiAccountStatus}
                  modelOptions={multiModels}
                  menuMount={dialogMount()}
                  onCreate={vi.fn()}
                  onUpdate={onUpdate}
                  onDelete={vi.fn()}
                />
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </TextProvider>
      );
    });

    const dialogHost = await screen.findByRole("dialog", { name: "Server Settings" });

    // Open editor and open model picker inside modal Dialog
    within(dialogHost).getByRole("button", { name: "Edit" }).click();
    const pickerTrigger = await within(dialogHost).findByRole("button", { name: /Tier 1:/i });
    fireEvent.pointerDown(pickerTrigger, { button: 0 });
    fireEvent.pointerUp(pickerTrigger, { button: 0 });
    fireEvent.click(pickerTrigger);

    // Popover must mount inside dialogHost (menuMount) and mark initially selected model as selected
    await within(dialogHost).findByRole("tablist");
    const sonnetOption = await within(dialogHost).findByRole("option", { name: /Claude Sonnet 4\.6/i });
    expect(sonnetOption).toHaveAttribute("aria-selected", "true");

    // Select another Claude model and verify selected state moves to the newly selected option
    const opusOption = within(dialogHost).getByRole("option", { name: /Claude Opus 4\.6/i });
    expect(opusOption).toHaveAttribute("aria-selected", "false");
    fireEvent.pointerDown(opusOption, { button: 0 });
    fireEvent.pointerUp(opusOption, { button: 0 });
    fireEvent.click(opusOption);

    await waitFor(() => {
      expect(opusOption).toHaveAttribute("aria-selected", "true");
      expect(sonnetOption).toHaveAttribute("aria-selected", "false");
    });

    // Open reasoning effort select and choose High with pointer events inside modal Dialog
    const activePanel = asHtmlElement(
      dialogHost.querySelector('[role="tabpanel"]:not([hidden])'),
      "active tabpanel in popover",
    );
    const effortTrigger = within(activePanel).getByRole("button", { name: /effort/i });
    fireEvent.pointerDown(effortTrigger, { button: 0 });
    fireEvent.pointerUp(effortTrigger, { button: 0 });
    fireEvent.click(effortTrigger);

    const highOption = await within(dialogHost).findByRole("option", { name: /^High$/i });
    fireEvent.pointerDown(highOption, { button: 0 });
    fireEvent.pointerUp(highOption, { button: 0 });
    fireEvent.click(highOption);

    await waitFor(() => {
      expect(effortTrigger.textContent).toMatch(/High/i);
    });
    expect(within(dialogHost).getByRole("tablist")).toBeInTheDocument();

    // Save and verify updated model and reasoningEffort
    within(dialogHost).getByRole("button", { name: "Save" }).click();

    await waitFor(() => expect(onUpdate).toHaveBeenCalledTimes(1));
    expect(onUpdate.mock.calls[0]?.[0].entries?.[0]).toMatchObject({
      provider: "claude",
      model: "claude-opus-4-6",
      reasoningEffort: "high",
    });
  });
});

describe("ModelProfileSelect & ModelProfileFallbackStatus integration", () => {
  it("renders ModelProfileSelect with assigned profile and manage action", async () => {
    await loadLocale("vi");
    const profile = sampleProfile();
    const onManage = vi.fn();

    render(() => (
      <TextProvider locale="vi">
        <ModelProfileSelect value={profile.id} profiles={[profile]} onChange={vi.fn()} onManage={onManage} />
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

    const fallbackState: AgentModelProfileState = {
      agentId: "agent-1",
      profileId: profile.id,
      profileName: profile.name,
      activeEntryIndex: 1,
      primaryEntryIndex: 0,
      isFallback: true,
      fallbackReason: "below-threshold",
      fallbackSourceProvider: "claude",
      fallbackSourceModel: "claude-sonnet-4-6",
      fallbackSourceRemainingPercent: 12,
      entries: [
        {
          index: 0,
          provider: "claude",
          model: "claude-sonnet-4-6",
          remainingPercent: 12,
          minRemainingPercent: 15,
          windowScope: "any",
          available: false,
          reason: "below-threshold",
          resetsAt: 2_000_000,
        },
        {
          index: 1,
          provider: "antigravity",
          model: "gemini-4-neon",
          remainingPercent: 90,
          minRemainingPercent: 10,
          windowScope: "primary",
          available: true,
          reason: "ready",
          resetsAt: 2_000_000,
        },
      ],
    };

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

    const recoveredState: AgentModelProfileState = {
      agentId: "agent-1",
      profileId: profile.id,
      profileName: profile.name,
      activeEntryIndex: 0,
      primaryEntryIndex: 0,
      isFallback: false,
      entries: [
        {
          index: 0,
          provider: "claude",
          model: "claude-sonnet-4-6",
          remainingPercent: 25,
          minRemainingPercent: 15,
          windowScope: "any",
          available: true,
          reason: "ready",
          resetsAt: 2_000_000,
        },
        {
          index: 1,
          provider: "antigravity",
          model: "gemini-4-neon",
          remainingPercent: 90,
          minRemainingPercent: 10,
          windowScope: "primary",
          available: true,
          reason: "ready",
          resetsAt: 2_000_000,
        },
      ],
    };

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
    return Array.from(text.matchAll(/\{([a-zA-Z0-9_]+)\}/g), (match) => match[1] ?? "").sort();
  }

  function messageText(entry: Message | undefined): string {
    if (entry === undefined) return "";
    if (typeof entry === "string") return entry;
    return entry.other ?? entry.one ?? "";
  }

  it("has complete, non-empty Vietnamese translations and matching placeholders for all Model Profiles keys", () => {
    const viEntries = new Map<string, Message>([
      ...Object.entries(viModelProfiles),
      ...Object.entries(viAgentSettings),
      ...Object.entries(viServer),
    ]);

    const enEntries = Object.entries(en).filter(
      ([key]) =>
        key.startsWith("modelProfiles.") ||
        key.startsWith("agentSettings.modelProfile.") ||
        key.startsWith("server.settings.modelProfiles"),
    );

    expect(enEntries.length).toBeGreaterThanOrEqual(45);

    const tVi = translateFor("vi");
    expect(typeof tVi).toBe("function");

    for (const [key, enEntry] of enEntries) {
      const enVal = messageText(enEntry);
      const viEntry = viEntries.get(key);
      const viVal = messageText(viEntry);

      expect(enVal.trim().length, `Missing EN text for ${key}`).toBeGreaterThan(0);
      expect(viEntry, `Missing VI translation for ${key}`).toBeDefined();
      expect(viVal.trim().length, `Empty VI translation for ${key}`).toBeGreaterThan(0);
      expect(extractPlaceholders(viVal), `Placeholder mismatch for ${key}`).toEqual(extractPlaceholders(enVal));
    }
  });
});
