import type {
  SessionConfigError,
  SessionConfigRequest,
  SessionConfigResult,
  SessionConfigStatus,
  SessionConfigTarget,
} from "@openbot/contracts/team-protocol/session-sync-config-v1";
import type {
  SessionFolder,
  SessionFoldersRequest,
  SessionFoldersResult,
} from "@openbot/contracts/team-protocol/session-sync-folders-v1";
import type { SessionRequest, SessionStatus } from "@openbot/contracts/team-protocol/session-sync-v1";

const REPOSITORIES = [
  { fullName: "octocat/session-backup", userId: 1, login: "octocat" },
  { fullName: "octocat/private-notes", userId: 1, login: "octocat" },
  { fullName: "octocat/empty-project", userId: 1, login: "octocat" },
  { fullName: "acme-team/office-backup", userId: 2, login: "acme-team" },
];
const BACKUP_REPOSITORIES = ["octocat/private-notes", "acme-team/office-backup"];

const MEBIBYTE = 1024 ** 2;
const FOLDERS: SessionFolder[] = [
  { id: "shared/recordings", owner: "Shared", name: "recordings", bytes: 940 * MEBIBYTE, files: 38, excluded: false },
  { id: "agents/agent-1/reports", owner: "Chief", name: "reports", bytes: 210 * MEBIBYTE, files: 64, excluded: false },
];

export interface MockSessionSyncOptions {
  folders?: SessionFolder[];
  config?: Partial<SessionConfigStatus>;
  session?: Partial<SessionStatus>;
}

export function createMockSessionSync(options: MockSessionSyncOptions = {}) {
  let config: SessionConfigStatus = {
    source: "none",
    mode: null,
    repository: "",
    account: null,
    accounts: [
      { userId: 1, login: "octocat", state: "connected" },
      { userId: 2, login: "acme-team", state: "connected" },
    ],
    hasToken: false,
    hasKey: false,
    locked: false,
    oldFile: false,
    needsReconnect: false,
    agentAccess: false,
    canStore: true,
    ...options.config,
  };
  let session: SessionStatus = {
    phase: "off",
    repository: config.repository,
    automatic: true,
    lastSaved: null,
    error: config.hasKey ? null : "config",
    versions: [],
    preview: null,
    warnings: [],
    occupied: false,
    locked: false,
    ...options.session,
  };

  function targetError({ repository }: SessionConfigTarget): SessionConfigError | null {
    const name = repository.toLowerCase();
    if (name === "octocat/empty-project") return "empty";
    if (name.endsWith("/public")) return "public";
    if (name.endsWith("/offline")) return "network";
    if (name.endsWith("/read-only")) return "write";
    if (config.locked && name !== config.repository.toLowerCase()) return "locked";
    return REPOSITORIES.some(({ fullName }) => fullName.toLowerCase() === name) ? null : "repository";
  }

  async function sessionConfig(input: SessionConfigRequest): Promise<SessionConfigResult> {
    let error: SessionConfigError | null = null;
    let hasBackup: boolean | null = null;
    if (input.action === "test" || input.action === "save") {
      error = targetError(input);
      if (!error && input.action === "save" && input.recoveryKey && !input.keySaved) {
        if (!BACKUP_REPOSITORIES.includes(input.repository.toLowerCase())) error = "keyNotSaved";
      }
      if (!error) hasBackup = BACKUP_REPOSITORIES.includes(input.repository.toLowerCase());
    }
    if (input.action === "save" && !error) {
      const { link } = input;
      config = {
        ...config,
        source: "screen",
        mode: link.mode,
        repository: input.repository,
        account: link.mode === "github" ? (config.accounts.find(({ userId }) => userId === link.userId) ?? null) : null,
        hasToken: link.mode === "token" || config.hasToken,
        hasKey: true,
        needsReconnect: false,
      };
      session = { ...session, repository: input.repository, error: null };
    }
    if (input.action === "reconnect") {
      config = { ...config, needsReconnect: false };
      session = { ...session, error: null };
    }
    if (input.action === "removeFile") config = { ...config, oldFile: false };
    return {
      status: { ...config },
      error,
      hasBackup,
      repositories: input.action === "repositories" ? REPOSITORIES : null,
      moreRepositories: input.action === "repositories",
    };
  }

  let folders = options.folders ?? FOLDERS;
  async function sessionFolders(input: SessionFoldersRequest): Promise<SessionFoldersResult> {
    if (input.action === "set")
      folders = folders.map((folder) => (folder.id === input.id ? { ...folder, excluded: input.excluded } : folder));
    const bytes = folders.reduce((total, folder) => total + (folder.excluded ? 0 : folder.bytes), 4 * MEBIBYTE);
    return { folders: structuredClone(folders), moreFolders: 0, bytes, limit: 1024 * MEBIBYTE, error: null };
  }

  return {
    session: async (input: SessionRequest): Promise<SessionStatus> => {
      if (input.action === "start") {
        session = { ...session, phase: "active", locked: true, lastSaved: new Date().toISOString() };
        config = { ...config, locked: true };
      }
      return { ...session };
    },
    sessionConfig,
    sessionFolders,
  };
}
