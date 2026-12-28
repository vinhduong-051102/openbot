import { lstat, readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import {
  isSessionRecoveryKey,
  isSessionToken,
  type SessionAccount,
  type SessionConfigError,
  type SessionConfigRequest,
  type SessionConfigResult,
  type SessionConfigStatus,
  type SessionConfigTarget,
  type SessionLink,
  type SessionRepositoryChoice,
} from "@openbot/contracts/team-protocol/session-sync-config-v1";
import { isSessionRepository } from "@openbot/contracts/team-protocol/session-sync-v1";
import { registerSecretValue } from "@openbot/logging";
import { Effect } from "effect";
import { writeJsonFileAtomically } from "../backend/atomic-json-file";
import { isMissingFileError } from "../backend/file-errors";
import type { SecretStorageCipher } from "./secret-storage-cipher";
import { checkSync, isSameRepository, SessionGitHub, SyncFailure, sessionRecord } from "./session-github";
import { readSessionFile, SESSION_FILE, type SessionSync } from "./session-sync";

const CONNECTION_FILE = "session-sync.connection.json";
const MAX_FILE_BYTES = 64 * 1024;
const MAX_REPOSITORIES = 5000;

type StoredLink = { mode: "github"; userId: number; login: string } | { mode: "token"; token: string };
interface Connection {
  link: StoredLink;
  repository: string;
  recoveryKey: string;
}

export interface SessionAccounts {
  accounts(): SessionAccount[];
  token(userId: number, refused: string | null): Promise<string | null>;
  repositories(): Promise<{ repositories: SessionRepositoryChoice[]; more: boolean }>;
  protect(repository: string | null): Promise<void>;
  reaches(repository: string): boolean;
}

interface Options {
  root: string;
  cipher: SecretStorageCipher;
  github: SessionAccounts;
  sync: () => Pick<SessionSync, "startedRepository" | "exclusive" | "recheck">;
  send?: (url: string, init: RequestInit) => Promise<Response>;
}

type Outcome = Partial<Omit<SessionConfigResult, "status">>;

class ConfigFailure extends Error {
  constructor(readonly code: SessionConfigError) {
    super(code);
  }
}

function parseConnection(value: unknown): Connection {
  const data = sessionRecord(value);
  const link = sessionRecord(data.link);
  checkSync(isSessionRepository(data.repository) && isSessionRecoveryKey(data.recoveryKey), "config");
  const { repository, recoveryKey } = data;
  if (link.mode === "github" && typeof link.userId === "number" && typeof link.login === "string")
    return { link: { mode: "github", userId: link.userId, login: link.login }, repository, recoveryKey };
  checkSync(link.mode === "token" && isSessionToken(link.token), "config");
  return { link: { mode: "token", token: link.token }, repository, recoveryKey };
}

export class SessionConnection {
  #saved: Connection | null = null;
  #unreadable = false;
  readonly #refused = new Set<string>();
  #accountReady: boolean | null = null;

  constructor(private readonly options: Options) {}

  async load() {
    this.#saved = null;
    this.#unreadable = false;
    try {
      const path = join(this.options.root, CONNECTION_FILE);
      const info = await lstat(path);
      checkSync(info.isFile() && info.size <= MAX_FILE_BYTES, "config");
      const envelope = sessionRecord(JSON.parse(await readFile(path, "utf8")));
      checkSync(envelope.version === 1 && typeof envelope.record === "string", "config");
      this.#saved = parseConnection(JSON.parse(this.options.cipher.decrypt(Buffer.from(envelope.record, "base64"))));
      this.#register(this.#saved);
    } catch (error) {
      this.#unreadable = !isMissingFileError(error);
    }
    this.#accountReady = this.#isAccountReady();
    await this.#protect(await this.#current());
  }

  async connect(): Promise<SessionGitHub> {
    const current = await this.#current();
    checkSync(current && !this.#needsReconnect(current), "config");
    await this.#protect(current);
    return this.#open(current);
  }

  accountsChanged() {
    const ready = this.#isAccountReady();
    if (ready === this.#accountReady) return;
    this.#accountReady = ready;
    if (ready !== null) this.options.sync().recheck();
  }

  async request(input: SessionConfigRequest): Promise<SessionConfigResult> {
    let outcome: Outcome;
    try {
      outcome = await this.#execute(input);
    } catch (error) {
      outcome = { error: error instanceof ConfigFailure ? error.code : "storage" };
    }
    return {
      error: null,
      hasBackup: null,
      repositories: null,
      moreRepositories: false,
      ...outcome,
      status: await this.#status(),
    };
  }

  async #execute(input: SessionConfigRequest): Promise<Outcome> {
    switch (input.action) {
      case "status":
        return {};
      case "repositories":
        return this.#repositories();
      case "removeFile":
        if (!this.#saved) throw new ConfigFailure("missing");
        await rm(join(this.options.root, SESSION_FILE), { force: true });
        return {};
    }
    const current = await this.#current();
    if (input.action === "test") {
      const checked = await this.#check(this.#resolve(input, current));
      return { error: checked.error, hasBackup: checked.hasBackup };
    }
    if (input.action === "save") return this.#save(input, input.keySaved, current);
    return this.#reconnect(input.link, current);
  }

  async #reconnect(link: SessionLink | undefined, current: Connection | null): Promise<Outcome> {
    if (!current) throw new ConfigFailure("missing");
    if (link) return this.#save({ link, repository: current.repository }, false, current);
    if (current.link.mode === "token") this.#refused.delete(current.link.token);
    const checked = await this.#check(current);
    if (checked.error === null) this.options.sync().recheck();
    return { error: checked.error, hasBackup: checked.hasBackup };
  }

  async #save(target: SessionConfigTarget, keySaved: boolean, current: Connection | null): Promise<Outcome> {
    if (!this.options.cipher.canPersist()) throw new ConfigFailure("storage");
    const wanted = this.#resolve(target, current);
    const { error, hasBackup, connection } = await this.#check(wanted);
    if (error !== null) return { error, hasBackup };
    if (!hasBackup && !keySaved && wanted.recoveryKey !== current?.recoveryKey)
      return { error: "keyNotSaved", hasBackup };
    const sync = this.options.sync();
    const store = async () => {
      this.#requireUnlocked(target, await this.#current());
      await this.#write(connection);
    };
    if (sync.startedRepository === null) await sync.exclusive(store);
    else await store();
    sync.recheck();
    return { hasBackup };
  }

  async #write(connection: Connection) {
    const record = this.options.cipher.encrypt(JSON.stringify(connection)).toString("base64");
    await Effect.runPromise(
      writeJsonFileAtomically(
        join(this.options.root, CONNECTION_FILE),
        { version: 1, record },
        { createDirectory: true },
      ),
    );
    this.#saved = connection;
    this.#unreadable = false;
    this.#accountReady = this.#isAccountReady();
    await this.#protect(connection);
  }

  async #check(wanted: Connection) {
    const { error, hasBackup, repository } = await this.#probe(wanted);
    if (error === null && wanted.link.mode === "token") this.#refused.delete(wanted.link.token);
    return { error, hasBackup, connection: { ...wanted, repository: repository ?? wanted.repository } };
  }

  #probe(connection: Connection) {
    try {
      return this.#open(connection).check();
    } catch {
      throw new ConfigFailure("repository");
    }
  }

  #open({ link, repository, recoveryKey }: Connection) {
    const token = async (refused?: string) => {
      if (link.mode === "token") {
        if (refused !== undefined) {
          this.#refused.add(link.token);
          throw new SyncFailure("config");
        }
        return link.token;
      }
      const next = await this.options.github.token(link.userId, refused ?? null).catch(() => {
        throw new SyncFailure("network");
      });
      checkSync(next, "config");
      registerSecretValue(next);
      return next;
    };
    return new SessionGitHub(repository, token, Buffer.from(recoveryKey, "base64"), this.options.send);
  }

  #resolve(target: SessionConfigTarget, current: Connection | null): Connection {
    this.#requireUnlocked(target, current);
    const recoveryKey = target.recoveryKey ?? current?.recoveryKey;
    if (!recoveryKey) throw new ConfigFailure("keyRequired");
    const repository = this.options.sync().startedRepository ?? target.repository;
    const connection = { link: this.#resolveLink(target.link, current), repository, recoveryKey };
    this.#register(connection);
    return connection;
  }

  #resolveLink(link: SessionLink, current: Connection | null): StoredLink {
    if (link.mode === "github") {
      const account = this.options.github.accounts().find(({ userId }) => userId === link.userId);
      if (account?.state !== "connected") throw new ConfigFailure("signIn");
      return { mode: "github", userId: account.userId, login: account.login };
    }
    const token = link.token ?? (current?.link.mode === "token" ? current.link.token : null);
    if (!token) throw new ConfigFailure("tokenRequired");
    return { mode: "token", token };
  }

  #requireUnlocked(target: SessionConfigTarget, current: Connection | null) {
    const started = this.options.sync().startedRepository;
    if (started === null) return;
    const changesKey = target.recoveryKey !== undefined && current && target.recoveryKey !== current.recoveryKey;
    if (!isSameRepository(target.repository, started) || changesKey) throw new ConfigFailure("locked");
  }

  async #repositories(): Promise<Outcome> {
    if (!this.options.github.accounts().some(({ state }) => state === "connected")) throw new ConfigFailure("signIn");
    const listed = await this.options.github.repositories().catch(() => {
      throw new ConfigFailure("network");
    });
    const repositories = listed.repositories.filter(({ fullName }) => isSessionRepository(fullName));
    return {
      repositories: repositories.slice(0, MAX_REPOSITORIES),
      moreRepositories: listed.more || repositories.length > MAX_REPOSITORIES,
    };
  }

  async #current(): Promise<Connection | null> {
    if (this.#saved || this.#unreadable) return this.#saved;
    try {
      const { token, repository, recoveryKey } = await readSessionFile(this.options.root);
      const connection: Connection = { link: { mode: "token", token }, repository, recoveryKey };
      this.#register(connection);
      return connection;
    } catch {
      return null;
    }
  }

  #register({ link, recoveryKey }: Connection) {
    registerSecretValue(recoveryKey);
    if (link.mode === "token") registerSecretValue(link.token);
  }

  #protect(connection: Connection | null) {
    return this.options.github.protect(connection?.repository ?? this.options.sync().startedRepository);
  }

  #account({ link }: Connection): SessionAccount | null {
    if (link.mode !== "github") return null;
    const found = this.options.github.accounts().find(({ userId }) => userId === link.userId);
    return found ?? { userId: link.userId, login: link.login, state: "removed" };
  }

  #isAccountReady(): boolean | null {
    const account = this.#saved ? this.#account(this.#saved) : null;
    return account ? account.state === "connected" : null;
  }

  #needsReconnect(connection: Connection) {
    const { link } = connection;
    if (link.mode === "token") return this.#refused.has(link.token);
    return this.#account(connection)?.state !== "connected";
  }

  async #status(): Promise<SessionConfigStatus> {
    const current = await this.#current();
    const started = this.options.sync().startedRepository;
    const oldFile = await lstat(join(this.options.root, SESSION_FILE)).then(
      () => true,
      (error: unknown) => !isMissingFileError(error),
    );
    const repository = current?.repository ?? started ?? "";
    return {
      source: this.#saved || this.#unreadable ? "screen" : current ? "file" : "none",
      mode: current?.link.mode ?? null,
      repository,
      account: current ? this.#account(current) : null,
      accounts: this.options.github.accounts(),
      hasToken: current?.link.mode === "token",
      hasKey: current !== null,
      locked: started !== null,
      oldFile,
      needsReconnect: current ? this.#needsReconnect(current) : this.#unreadable || started !== null,
      agentAccess: repository !== "" && this.options.github.reaches(repository),
      canStore: this.options.cipher.canPersist(),
    };
  }
}
