import type { UiBlockResponse } from "@openbot/contracts/ui-blocks";
import { UiChoiceBlock } from "@openbot/ui/features/conversation/ui-blocks/UiChoiceBlock";
import { TextProvider } from "@openbot/ui/text";
import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { describe, expect, it, vi } from "vitest";

const options = [
  { id: "a", label: "First" },
  { id: "b", label: "Second" },
  { id: "c", label: "Third" },
];
const row = (name: string) => screen.getByRole("radio", { name });

function show(type: "choice" | "quick_replies") {
  const onRespond = vi.fn<(response: UiBlockResponse) => void>();
  render(() => (
    <TextProvider locale="en">
      <UiChoiceBlock
        spec={type === "choice" ? { type, title: "Pick one", options, submit: "Send" } : { type, options }}
        onRespond={onRespond}
      />
    </TextProvider>
  ));
  return onRespond;
}

describe.each([
  ["Second", "b", "2"],
  ["Third", "c", "3"],
])("the %s row of a question card", (label, id, key) => {
  it("is the answer after a click", () => {
    const onRespond = show("quick_replies");
    fireEvent.click(row(label));
    expect(onRespond.mock.calls).toEqual([[{ actionId: id }]]);
  });

  it("is the answer after its number key", () => {
    const onRespond = show("quick_replies");
    fireEvent.keyDown(row("First"), { key });
    expect(onRespond.mock.calls).toEqual([[{ actionId: id }]]);
  });

  it("is the answer after Enter", () => {
    const onRespond = show("quick_replies");
    fireEvent.keyDown(row(label), { key: "Enter" });
    expect(onRespond.mock.calls).toEqual([[{ actionId: id }]]);
  });

  it.each(["click", "number key"])("is sent by the submit button after a %s", async (way) => {
    const onRespond = show("choice");
    if (way === "click") fireEvent.click(row(label));
    else fireEvent.keyDown(row("First"), { key });
    await waitFor(() => expect(row(label)).toBeChecked());
    const send = screen.getByRole("button", { name: "Send" });
    await waitFor(() => expect(send).toBeEnabled());
    fireEvent.click(send);
    expect(onRespond.mock.calls[0]?.[0].values).toEqual({ selected: [id] });
  });
});
