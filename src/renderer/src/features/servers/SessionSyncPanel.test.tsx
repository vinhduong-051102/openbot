import {
  parseSessionRequest,
  type SessionRequest,
  type SessionStatus,
} from "@openbot/contracts/team-protocol/session-sync-v1";
import { TextProvider } from "@openbot/ui/text";
import { fireEvent, render, screen, waitFor } from "@solidjs/testing-library";
import { expect, it, vi } from "vitest";
import { createMockSessionSync } from "../../preview/mock-session-sync";
import { SessionSyncPanel } from "./SessionSyncPanel";

const id = "f45cb039-dfab-4b23-8bb4-b4f60f5eda23";
const cases: [string, Partial<SessionStatus>, SessionRequest][] = [
  ["Start sync", { occupied: true }, { action: "start" }],
  ["Save and switch servers", { phase: "active" }, { action: "handoff" }],
  ["Restore from GitHub", { preview: id }, { action: "restore", id }],
  ["Use a new workspace after restart", { preview: id, occupied: true }, { action: "fresh" }],
  ["Confirm and enable schedules", { phase: "review" }, { action: "accept" }],
  ["Resume on this server", { phase: "sending" }, { action: "resume" }],
];

it.each(cases)("sends a cloneable IPC request after Confirm for %s", async (name, status, expected) => {
  const mock = createMockSessionSync({
    config: { hasKey: true, repository: "octocat/session-backup" },
    session: status,
  });
  const received: SessionRequest[] = [];
  const calls = {
    ...mock,
    session(input: SessionRequest) {
      const request = parseSessionRequest(structuredClone(input));
      received.push(request);
      return mock.session(request);
    },
  };
  render(() => (
    <TextProvider locale="en">
      <SessionSyncPanel serverId="local" calls={calls} />
    </TextProvider>
  ));
  fireEvent.click(await screen.findByRole("button", { name }));
  const confirm = await screen.findByRole("button", { name: "Confirm" });
  expect(received).toEqual([{ action: "status" }]);
  fireEvent.click(confirm);
  await waitFor(() => expect(received).toEqual([{ action: "status" }, expected]));
});

it("hides write actions until the saved GitHub account signs in again", async () => {
  vi.useFakeTimers({ toFake: ["setInterval"] });
  try {
    let connected = false;
    const session = createMockSessionSync({
      config: { hasKey: true, repository: "octocat/session-backup", mode: "github", locked: true },
      session: { phase: "active" },
    });
    const calls: typeof session = {
      ...session,
      async sessionConfig(input) {
        const result = await session.sessionConfig(structuredClone(input));
        result.status.needsReconnect = !connected;
        result.status.account = { userId: 1, login: "octocat", state: connected ? "connected" : "expired" };
        result.status.accounts = [result.status.account];
        if (input.action === "reconnect") result.error = "signIn";
        return result;
      },
    };
    render(() => (
      <TextProvider locale="en">
        <SessionSyncPanel config serverId="local" calls={calls} />
      </TextProvider>
    ));
    const reconnect = await screen.findByRole("button", { name: "Reconnect" });
    expect(screen.queryByText("Save now")).toBeNull();
    expect(screen.queryByText(/holds write access|every 5 minutes/)).toBeNull();
    fireEvent.click(reconnect);
    await screen.findByText(/GitHub did not accept/);
    connected = true;
    await vi.advanceTimersByTimeAsync(20000);
    await screen.findByRole("button", { name: "Save now" });
    expect(screen.queryByText(/GitHub did not accept|Check connection/)).toBeNull();
  } finally {
    vi.useRealTimers();
  }
});

it("invalidates the connection check when the recovery key changes", async () => {
  const calls = createMockSessionSync({
    config: { hasKey: true, hasToken: true, mode: "token", repository: "octocat/session-backup" },
  });
  render(() => (
    <TextProvider locale="en">
      <SessionSyncPanel config serverId="local" calls={calls} />
    </TextProvider>
  ));
  fireEvent.click(await screen.findByRole("button", { name: "Edit" }));
  fireEvent.click(await screen.findByRole("button", { name: "Check connection" }));
  await screen.findByText(/The connection works/);
  fireEvent.input(screen.getByLabelText(/Recovery key/), { target: { value: "changed" } });
  await waitFor(() => expect(screen.queryByText(/The connection works/)).toBeNull());
});

it("shows the estimated size before sync starts and turns a folder off", async () => {
  const calls = createMockSessionSync({
    config: { hasKey: true, repository: "octocat/session-backup" },
    session: { occupied: true },
  });
  render(() => (
    <TextProvider locale="en">
      <SessionSyncPanel config folders serverId="local" calls={calls} />
    </TextProvider>
  ));
  await screen.findByRole("button", { name: "Start sync" });
  await screen.findByText(/This is over the limit/);
  const folder = screen.getByRole("switch", { name: "Sync Shared / recordings" });
  fireEvent.click(folder);
  await waitFor(() => expect(screen.queryByText(/This is over the limit/)).toBeNull());
  expect(screen.getByText(/Estimated size/)).toBeTruthy();
});

it("names the file that stops a save", async () => {
  const name = "Shared / notes / client.txt";
  const calls = createMockSessionSync({
    config: { hasKey: true, repository: "octocat/session-backup" },
    session: {
      phase: "active",
      error: "incomplete",
      warnings: [`This item may hold a password or key, so nothing was sent: ${name}`],
    },
  });
  render(() => (
    <TextProvider locale="en">
      <SessionSyncPanel serverId="local" calls={calls} />
    </TextProvider>
  ));
  await screen.findByText(new RegExp(name));
  expect(screen.queryByText("Folders to sync")).toBeNull();
});

it.each(["octocat/private-notes", "octocat/empty-project"])("picks %s in the repository list", async (repository) => {
  const calls = createMockSessionSync();
  render(() => (
    <TextProvider locale="en">
      <SessionSyncPanel config serverId="local" calls={calls} />
    </TextProvider>
  ));
  const press = (element: HTMLElement) => {
    fireEvent.pointerDown(element, { button: 0 });
    fireEvent.pointerUp(element, { button: 0 });
    fireEvent.click(element);
  };
  const openList = async () => {
    const trigger = await screen.findByRole("button", { name: /^Private repository/ });
    await waitFor(() => expect(trigger).toBeEnabled());
    press(trigger);
    await screen.findByRole("listbox");
    return trigger;
  };
  const trigger = await openList();
  press(await screen.findByRole("option", { name: repository }));
  await waitFor(() => expect(trigger).toHaveTextContent(repository));
  await openList();
  const checked = screen.getAllByRole("option").filter((row) => row.getAttribute("aria-selected") === "true");
  expect(checked.map((row) => row.textContent)).toEqual([repository]);
});
