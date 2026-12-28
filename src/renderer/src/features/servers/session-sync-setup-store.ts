import {
  createSessionRecoveryKey,
  isSessionRecoveryKey,
  isSessionToken,
  type SessionConfigError,
  type SessionConfigRequest,
  type SessionConfigResult,
  type SessionConfigStatus,
  type SessionConfigTarget,
  type SessionLink,
  type SessionRepositoryChoice,
} from "@openbot/contracts/team-protocol/session-sync-config-v1";
import { isSessionRepository } from "@openbot/contracts/team-protocol/session-sync-v1";
import { createStore } from "solid-js";
import type { ServerTransferCalls } from "./server-transfer-store";

export type SessionSetupError = SessionConfigError | "failed";
type SetupAction = "check" | "save" | "reconnect" | "removeFile";

interface SessionSetupState {
  status: SessionConfigStatus | null;
  open: boolean;
  busy: SetupAction | null;
  error: SessionSetupError | null;
  hasBackup: boolean | null;
  repositories: SessionRepositoryChoice[] | null;
  moreRepositories: boolean;
  listing: boolean;
  listFailed: boolean;
}

interface SessionSetupDraft {
  mode: SessionLink["mode"];
  userId: number | null;
  repository: string;
  manual: boolean;
  token: string;
  recoveryKey: string;
  createdKey: boolean;
  askKeySaved: boolean;
  keySaved: boolean;
}

const EMPTY_DRAFT: SessionSetupDraft = {
  mode: "github",
  userId: null,
  repository: "",
  manual: false,
  token: "",
  recoveryKey: "",
  createdKey: false,
  askKeySaved: false,
  keySaved: false,
};

export function createSessionSyncSetupStore(options: {
  serverId: string;
  calls: Pick<ServerTransferCalls, "sessionConfig">;
  onSaved: () => void;
}) {
  const [state, setState] = createStore<SessionSetupState>({
    status: null,
    open: false,
    busy: null,
    error: null,
    hasBackup: null,
    repositories: null,
    moreRepositories: false,
    listing: false,
    listFailed: false,
  });
  const [draft, setDraft] = createStore<SessionSetupDraft>({ ...EMPTY_DRAFT });
  let working = false;
  let refreshing = false;
  let reconnectForm = false;

  const accountId = () => {
    const connected = state.status?.accounts.filter((account) => account.state === "connected") ?? [];
    const wanted = draft.userId ?? state.status?.account?.userId;
    return (connected.find(({ userId }) => userId === wanted) ?? connected[0])?.userId ?? null;
  };
  const mustStoreKey = () => draft.createdKey || (draft.askKeySaved && draft.recoveryKey.trim() !== "");

  function showForm(status: SessionConfigStatus) {
    setDraft((current) => {
      Object.assign(current, EMPTY_DRAFT, { mode: status.mode ?? "github", repository: status.repository });
    });
    setState((current) => {
      current.open = true;
    });
  }

  function clearResult() {
    setState((current) => {
      current.error = null;
      current.hasBackup = null;
    });
  }

  function fail(error: SessionSetupError) {
    setState((current) => {
      current.error = error;
      current.hasBackup = null;
    });
  }

  async function refresh() {
    if (working || refreshing) return;
    refreshing = true;
    const previous = state.status;
    try {
      const { status } = await options.calls.sessionConfig({ action: "status" }, options.serverId);
      if (working) return;
      setState((current) => {
        current.status = status;
        if (current.error === "failed") current.error = null;
      });
      if (!previous && !status.hasKey) showForm(status);
      if (previous?.needsReconnect && !status.needsReconnect && status.account?.state === "connected") {
        if (state.error === "signIn") clearResult();
        if (reconnectForm) close();
      }
    } catch {
      if (!previous) fail("failed");
    } finally {
      refreshing = false;
    }
  }

  async function run(action: SetupAction, input: SessionConfigRequest): Promise<SessionConfigResult | null> {
    if (working) return null;
    working = true;
    setState((current) => {
      current.busy = action;
      current.error = null;
      current.hasBackup = null;
    });
    try {
      const result = await options.calls.sessionConfig(input, options.serverId);
      setState((current) => {
        current.status = result.status;
        current.error = result.error;
        current.hasBackup = result.hasBackup;
      });
      return result;
    } catch {
      fail("failed");
      return null;
    } finally {
      working = false;
      setState((current) => {
        current.busy = null;
      });
    }
  }

  async function loadRepositories() {
    if (state.listing) return;
    setState((current) => {
      current.listing = true;
      current.listFailed = false;
    });
    try {
      const result = await options.calls.sessionConfig({ action: "repositories" }, options.serverId);
      setState((current) => {
        current.repositories = result.repositories;
        current.moreRepositories = result.moreRepositories;
        current.listFailed = result.repositories === null;
        if (result.error) current.error = result.error;
      });
    } catch {
      setState((current) => {
        current.listFailed = true;
        current.error = "failed";
      });
    } finally {
      setState((current) => {
        current.listing = false;
      });
    }
  }

  function readTarget(): SessionConfigTarget | SessionConfigError {
    const repository = draft.repository.trim();
    const token = draft.token.trim();
    const recoveryKey = draft.recoveryKey.trim();
    const userId = accountId();
    let link: SessionLink;
    if (draft.mode === "github") {
      if (userId === null) return "signIn";
      link = { mode: "github", userId };
    } else {
      if (token ? !isSessionToken(token) : !state.status?.hasToken) return "tokenRequired";
      link = token ? { mode: "token", token } : { mode: "token" };
    }
    if (!isSessionRepository(repository)) return "repository";
    if (recoveryKey ? !isSessionRecoveryKey(recoveryKey) : !state.status?.hasKey) return "keyRequired";
    return { link, repository, ...(recoveryKey ? { recoveryKey } : {}) };
  }

  async function send(action: "check" | "save", input: SessionConfigRequest) {
    const result = await run(action, input);
    if (result && (result.error === "keyNotSaved" || result.hasBackup !== null)) {
      setDraft((current) => {
        current.askKeySaved = result.hasBackup !== true;
      });
    }
    return result;
  }

  async function check() {
    const target = readTarget();
    if (typeof target === "string") fail(target);
    else await send("check", { action: "test", ...target });
  }

  async function save() {
    const target = readTarget();
    if (typeof target === "string") {
      fail(target);
      return;
    }
    const result = await send("save", { action: "save", ...target, keySaved: mustStoreKey() && draft.keySaved });
    if (!result || result.error !== null) return;
    close();
    options.onSaved();
  }

  async function reconnect() {
    const result = await run("reconnect", { action: "reconnect" });
    if (!result) return;
    if (result.error === null) {
      close();
      options.onSaved();
    } else if (result.error === "signIn") {
      showForm(result.status);
      reconnectForm = true;
    }
  }

  async function removeFile() {
    await run("removeFile", { action: "removeFile" });
  }

  function close() {
    reconnectForm = false;
    setDraft((current) => {
      Object.assign(current, EMPTY_DRAFT);
    });
    setState((current) => {
      current.open = false;
    });
  }

  function change(next: Partial<SessionSetupDraft>) {
    reconnectForm = false;
    clearResult();
    setDraft((current) => {
      Object.assign(current, { askKeySaved: false }, next);
    });
  }

  function typeKey(recoveryKey: string) {
    reconnectForm = false;
    clearResult();
    setDraft((current) => {
      current.recoveryKey = recoveryKey;
      current.keySaved = false;
    });
  }

  return {
    state,
    draft,
    accountId,
    mustStoreKey,
    refresh,
    loadRepositories,
    check,
    save,
    reconnect,
    removeFile,
    change,
    typeKey,
    edit() {
      clearResult();
      if (state.status) showForm(state.status);
    },
    cancel() {
      clearResult();
      close();
    },
    createKey: () => change({ recoveryKey: createSessionRecoveryKey(), createdKey: true, keySaved: false }),
    dropKey: () => change({ recoveryKey: "", createdKey: false, keySaved: false }),
    confirmKey(keySaved: boolean) {
      setState((current) => {
        current.error = null;
      });
      setDraft((current) => {
        current.keySaved = keySaved;
      });
    },
  };
}
