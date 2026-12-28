import type { VaultSaveInput } from "@openbot/contracts/ipc";
import type { UiBlockResponse } from "@openbot/contracts/ui-blocks";
import { UiConfirmBlock } from "@openbot/ui/features/conversation/ui-blocks/UiConfirmBlock";
import { UiFormBlock } from "@openbot/ui/features/conversation/ui-blocks/UiFormBlock";
import { VaultRequestCard } from "@openbot/ui/features/vault/VaultRequestCard";
import { TextProvider } from "@openbot/ui/text";
import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import type { JSX } from "@solidjs/web";
import { expect, it, vi } from "vitest";

const PLACES = ["Staging", "Production, EU 100%", "Bản thử nghiệm"];

function press(element: HTMLElement) {
  fireEvent.pointerDown(element, { button: 0 });
  fireEvent.pointerUp(element, { button: 0 });
  fireEvent.click(element);
}

async function pick(label: string, option: string) {
  press(screen.getByRole("button", { name: new RegExp(label) }));
  press(await screen.findByRole("option", { name: option }));
  await waitFor(() => expect(screen.queryByRole("listbox")).toBeNull());
  await waitFor(() => expect(screen.getByRole("button", { name: new RegExp(label) })).toHaveTextContent(option));
}

async function expectOneChecked(label: string, option: string) {
  press(screen.getByRole("button", { name: new RegExp(label) }));
  await screen.findByRole("listbox");
  const checked = screen.getAllByRole("option").filter((row) => row.getAttribute("aria-selected") === "true");
  expect(checked.map((row) => row.textContent)).toEqual([option]);
}

const inEnglish = (card: () => JSX.Element) => render(() => <TextProvider locale="en">{card()}</TextProvider>);

it.each(PLACES)("sends %s when the user picks it on an approval card", async (place) => {
  const onRespond = vi.fn<(response: UiBlockResponse) => void>();
  inEnglish(() => (
    <UiConfirmBlock
      spec={{
        type: "confirm",
        title: "Release the build",
        fields: [{ select: "place", label: "Place", options: PLACES }],
        actions: [{ id: "release", label: "Release", style: "primary" }],
      }}
      onRespond={onRespond}
    />
  ));
  await pick("Place", place);
  await expectOneChecked("Place", place);
  fireEvent.click(screen.getByText("Release"));
  expect(onRespond.mock.calls[0]?.[0]).toEqual({ actionId: "release", values: { place } });
});

it("sends the last pick on a form, also after the user clears the field", async () => {
  const onRespond = vi.fn<(response: UiBlockResponse) => void>();
  inEnglish(() => (
    <UiFormBlock
      spec={{
        type: "form",
        title: "Release",
        submit: "Send",
        fields: [
          { kind: "select", id: "place", label: "Place", options: PLACES },
          { kind: "select", id: "speed", label: "Speed", options: ["Slow", "Fast"], required: true },
        ],
      }}
      onRespond={onRespond}
    />
  ));
  await pick("Place", "Bản thử nghiệm");
  await pick("Place", "Not set");
  await pick("Place", "Production, EU 100%");
  await pick("Speed", "Fast");
  fireEvent.click(screen.getByRole("button", { name: "Send" }));
  await waitFor(() => expect(onRespond).toHaveBeenCalled());
  expect(onRespond.mock.calls[0]?.[0].values).toEqual({ place: "Production, EU 100%", speed: "Fast" });
});

it("saves an API key with the scope that the user picks", async () => {
  const onSave = vi.fn<(input: VaultSaveInput, scope?: string) => Promise<void>>(async () => undefined);
  inEnglish(() => (
    <VaultRequestCard
      kind="apiKey"
      title="Example service"
      prefill={{ name: "Example key" }}
      status="pending"
      scope={{ label: "Available to", options: ["This agent", "This section", "All agents"], value: "This agent" }}
      onSave={onSave}
    />
  ));
  await pick("Available to", "All agents");
  fireEvent.input(screen.getByLabelText("Example key"), { target: { value: "not-a-real-key" } });
  const save = screen.getByRole("button", { name: "Save" });
  await waitFor(() => expect(save).toBeEnabled());
  fireEvent.click(save);
  await waitFor(() => expect(onSave).toHaveBeenCalledWith(expect.anything(), "All agents"));
});
