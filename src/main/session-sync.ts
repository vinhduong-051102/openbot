import { createHash, randomUUID } from "node:crypto";
import { lstat, mkdir, mkdtemp, readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { isDynamicRecord, isOneOf } from "@openbot/contracts/runtime-values";
import { isSessionRecoveryKey, isSessionToken } from "@openbot/contracts/team-protocol/session-sync-config-v1";
import {
  isSessionFolderId,
  SESSION_FOLDERS_LIMIT,
  type SessionFoldersRequest,
  type SessionFoldersResult,
} from "@openbot/contracts/team-protocol/session-sync-folders-v1";
import {
  isSessionRepository,
  SESSION_PHASES,
  type SessionError,
  type SessionPhase,
  type SessionRequest,
  type SessionStatus,
} from "@openbot/contracts/team-protocol/session-sync-v1";
import { sourceText } from "@openbot/i18n/source";
import { redactSecrets } from "@openbot/logging";
import { Effect } from "effect";
import { writeJsonFileAtomically } from "../backend/atomic-json-file";
import { isMissingFileError } from "../backend/file-errors";
import { ArchiveOperationError } from "./archive-effects";
import type { InstanceTransferService } from "./instance-transfer-service";
import { type SessionExportRules, SessionLimitError } from "./session-files";
import {
  checkSync,
  fingerprint,
  type Head,
  isSameRepository,
  SESSION_LIMIT,
  SecretFound,
  SessionGitHub,
  type SessionRepository,
  type Snapshot,
  SyncFailure,
  sessionRecord,
} from "./session-github";
import {
  hasMaskedText,
  isSessionSettingsBase,
  mergeSessionSettings,
  receivedSessionSettings,
  type SessionSettingsBase,
  sentSessionSettings,
  sessionSettingWarnings,
  unappliedSessionSettings,
  unappliedSettingWarnings,
} from "./session-settings";
import { changedAgentModels } from "./session-transfer";

const STATE = "openbot-session-state.json";
export const SESSION_FILE = "session-sync.json";
const FOLDERS_FILE = "session-sync-folders.json";
interface State {
  version: 1;
  machine: string;
  repository: string;
  phase: SessionPhase;
  automatic: boolean;
  workspace: string | null;
  lastSaved: string | null;
  pendingId?: string | null;
  baseline?: string | null;
  reviewHead?: string | null;
  settings?: SessionSettingsBase;
  pendingSettings?: SessionSettingsBase | null;
  // This workspace came from a backup with hidden text, so its next backups do not have the original text.
  masked?: boolean;
  warnings: string[];
}
export async function sessionBoot(root: string) {
  const initial: State = {
    version: 1,
    machine: randomUUID(),
    repository: "",
    phase: "off",
    automatic: true,
    workspace: null,
    lastSaved: null,
    warnings: [],
  };
  let data: unknown;
  try {
    data = JSON.parse(await readFile(join(root, STATE), "utf8"));
  } catch (error) {
    if (isMissingFileError(error)) return initial;
    throw new SyncFailure("local");
  }
  checkSync(
    isDynamicRecord(data) &&
      data.version === 1 &&
      typeof data.machine === "string" &&
      /^[\da-f-]{36}$/.test(data.machine) &&
      isSessionRepository(data.repository) &&
      isOneOf(SESSION_PHASES, data.phase) &&
      data.phase !== "off" &&
      typeof data.automatic === "boolean" &&
      (data.workspace === null || (typeof data.workspace === "string" && /^[\da-f-]{36}$/.test(data.workspace))) &&
      (data.pendingId === undefined ||
        data.pendingId === null ||
        (typeof data.pendingId === "string" && /^[\da-f-]{36}$/.test(data.pendingId))) &&
      (data.baseline == null || (typeof data.baseline === "string" && /^[a-f0-9]{64}$/.test(data.baseline))) &&
      (data.reviewHead == null || (typeof data.reviewHead === "string" && /^[a-f0-9]{40}$/.test(data.reviewHead))) &&
      (data.settings === undefined || isSessionSettingsBase(data.settings)) &&
      (data.pendingSettings == null || isSessionSettingsBase(data.pendingSettings)) &&
      (data.masked === undefined || typeof data.masked === "boolean") &&
      (data.lastSaved === null || typeof data.lastSaved === "string") &&
      Array.isArray(data.warnings) &&
      data.warnings.every((w) => typeof w === "string"),
    "local",
  );
  const state: State = {
    version: 1,
    machine: data.machine,
    workspace: data.workspace,
    repository: data.repository,
    automatic: data.automatic,
    lastSaved: data.lastSaved,
    baseline: data.baseline ?? null,
    reviewHead: data.reviewHead ?? null,
    pendingId: data.pendingId ?? null,
    settings: data.settings ?? {},
    pendingSettings: data.pendingSettings ?? null,
    masked: data.masked ?? false,
    phase: data.phase === "restart" ? "standby" : data.phase,
    warnings: data.warnings,
  };
  return state;
}

export type SessionFile = { repository: string; token: string; recoveryKey: string };

export async function readSessionFile(root: string): Promise<SessionFile> {
  try {
    const path = join(root, SESSION_FILE);
    const info = await lstat(path);
    checkSync(info.isFile() && info.size < 8192 && (process.platform === "win32" || !(info.mode & 0o077)), "config");
    const value = sessionRecord(JSON.parse((await readFile(path, "utf8")).replace(/^\uFEFF/u, "")));
    checkSync(
      isDynamicRecord(value) &&
        isSessionRepository(value.repository) &&
        isSessionToken(value.token) &&
        isSessionRecoveryKey(value.recoveryKey),
      "config",
    );
    return { repository: value.repository, token: value.token, recoveryKey: value.recoveryKey };
  } catch {
    throw new SyncFailure("config");
  }
}

export async function sessionConnection(root: string) {
  const { repository, token, recoveryKey } = await readSessionFile(root);
  return new SessionGitHub(repository, token, Buffer.from(recoveryKey, "base64"));
}

function notes(warnings: string[]) {
  return Array.from(new Set(warnings.map((w) => redactSecrets(w).slice(0, 512)))).slice(0, 100);
}
function failureDetail(error: unknown): string | undefined {
  const cause = error instanceof ArchiveOperationError ? error.cause : error;
  return cause instanceof Error && cause.message ? cause.message : undefined;
}
async function readFolders(root: string, workspace: string | null): Promise<Set<string>> {
  try {
    const value = sessionRecord(JSON.parse(await readFile(join(root, FOLDERS_FILE), "utf8")));
    checkSync(
      isDynamicRecord(value) &&
        value.version === 1 &&
        (value.workspace === null || typeof value.workspace === "string") &&
        Array.isArray(value.excluded) &&
        value.excluded.every(isSessionFolderId),
    );
    return new Set(value.workspace === workspace ? value.excluded : []);
  } catch (error) {
    if (isMissingFileError(error)) return new Set();
    throw new SyncFailure("local", sourceText("error.import.sessionFoldersDamaged", { name: FOLDERS_FILE }));
  }
}
function same(a: Snapshot | undefined, b: Snapshot) {
  return (
    a?.bytes === b.bytes &&
    a.parts.length === b.parts.length &&
    // A damaged part is sent again with the same data, so the ID on GitHub must match too.
    a.parts.every((p, i) => p.hash === b.parts[i]?.hash && p.sha === b.parts[i]?.sha) &&
    JSON.stringify(a.warnings) === JSON.stringify(b.warnings)
  );
}

interface Options {
  root: string;
  state: State;
  connect: () => Promise<SessionRepository & { repository: string }>;
  transfer: Pick<
    InstanceTransferService,
    "exportSession" | "sessionFolders" | "sessionPreview" | "apply" | "discard" | "sessionSummary"
  >;
  busy: () => boolean;
  pause: (paused: boolean) => void;
}

export class SessionSync {
  #state: State;
  #error: SessionError | null = null;
  #detail: string | null = null;
  #head: Head | null = null;
  #preview: { id: string; head: string | null; local: string; occupied: boolean; warnings: string[] } | null = null;
  #repository = "";
  #timer: NodeJS.Timeout | undefined;
  #tail = Promise.resolve();
  #queued = false;
  #again = false;
  #stopped = false;
  #ready = false;
  #revision = 0;

  constructor(private readonly options: Options) {
    this.#state = options.state;
    options.pause(this.#state.phase !== "off");
  }

  start() {
    if (this.#timer) return;
    this.#timer = setInterval(() => this.tick(), 5 * 60_000);
    this.#timer.unref();
    if (this.#state.phase === "active" || this.#state.phase === "sending") void this.request({ action: "list" });
  }

  async stop() {
    this.#stopped = true;
    clearInterval(this.#timer);
    await this.#tail;
  }

  changed(completed: boolean) {
    this.#revision++;
    if (completed) this.tick();
  }

  tick() {
    if (this.#stopped) return;
    if (this.#queued) {
      this.#again = true;
      return;
    }
    const { phase, automatic } = this.#state;
    if (phase !== "active" && phase !== "sending") return;
    this.#queued = true;
    void this.request({ action: phase === "sending" ? "handoff" : automatic ? "save" : "list" }).finally(() => {
      this.#queued = false;
      if (this.#again) {
        this.#again = false;
        this.tick();
      }
    });
  }

  get startedRepository(): string | null {
    return this.#state.phase === "off" ? null : this.#state.repository;
  }

  exclusive<T>(run: () => Promise<T>): Promise<T> {
    const work = this.#tail.then(run);
    this.#tail = work.then(
      () => undefined,
      () => undefined,
    );
    return work;
  }

  folders(input: SessionFoldersRequest): Promise<SessionFoldersResult> {
    return this.exclusive(async () => {
      try {
        checkSync(!this.#stopped, "local");
        const { root, transfer } = this.options;
        const { workspace } = this.#state;
        const excluded = await readFolders(root, workspace);
        if (input.action === "set") {
          if (input.excluded) excluded.add(input.id);
          else excluded.delete(input.id);
          await Effect.runPromise(
            writeJsonFileAtomically(join(root, FOLDERS_FILE), {
              version: 1,
              workspace,
              excluded: [...excluded].sort(),
            }),
          );
        }
        const { folders, bytes } = await Effect.runPromise(transfer.sessionFolders(excluded));
        const first = [...folders].sort((a, b) => Number(b.excluded) - Number(a.excluded));
        const shown = new Set(first.slice(0, SESSION_FOLDERS_LIMIT));
        return {
          folders: folders.filter((folder) => shown.has(folder)),
          moreFolders: folders.length - shown.size,
          bytes,
          limit: SESSION_LIMIT,
          error: null,
        };
      } catch (error) {
        const detail =
          (error instanceof SyncFailure ? error.detail : failureDetail(error)) ??
          sourceText("error.import.sessionFoldersFailed");
        return { folders: [], moreFolders: 0, bytes: 0, limit: SESSION_LIMIT, error: notes([detail])[0] ?? detail };
      }
    });
  }

  recheck() {
    if (this.startedRepository !== null && !this.#stopped) void this.request({ action: "list" });
  }

  request(input: SessionRequest): Promise<SessionStatus> {
    const work = this.#tail.then(async () => {
      try {
        checkSync(!this.#stopped, "local");
        const repo = await this.options.connect();
        repo.useCache(this.options.root);
        this.#repository = repo.repository;
        checkSync(!this.#state.repository || isSameRepository(this.#state.repository, repo.repository), "config");
        if (input.action !== "status") {
          this.#error = null;
          this.#detail = null;
          await this.#execute(input, repo);
        } else if (this.#error === "config") {
          this.#error = null;
          this.#detail = null;
        }
      } catch (error) {
        this.#error = error instanceof SyncFailure ? error.code : "network";
        this.#detail = (error instanceof SyncFailure && error.detail) || null;
        if (this.#state.phase !== "off" && this.#error !== "busy" && this.#error !== "changed") {
          this.options.pause(true);
          this.#ready = false;
        }
      }
      return this.#status();
    });
    this.#tail = work.then(
      () => undefined,
      () => undefined,
    );
    return work;
  }

  #occupied() {
    const count = this.options.transfer.sessionSummary();
    return !!(count.agentIds.length || count.channels || count.profiles);
  }

  #status(): SessionStatus {
    const head = this.#head;
    const warnings = this.#preview?.warnings ?? this.#state.warnings;
    return {
      phase: this.#state.phase,
      repository: this.#repository,
      automatic: this.#state.automatic,
      lastSaved: this.#state.lastSaved,
      versions: (head?.versions ?? []).map(({ parts: _parts, ...version }) => version),
      preview: this.#preview?.id ?? null,
      warnings: this.#detail ? notes([this.#detail, ...warnings]) : warnings,
      error: this.#error,
      occupied: this.#occupied() || !!this.#preview?.occupied,
      locked: !!head?.writer && head.writer !== this.#state.machine,
    };
  }

  async #persist(change: Partial<State>) {
    const next = { ...this.#state, repository: this.#repository, ...change };
    try {
      await Effect.runPromise(writeJsonFileAtomically(join(this.options.root, STATE), next));
    } catch {
      throw new SyncFailure("local");
    }
    this.#state = next;
    this.options.pause(next.phase !== "active" || !this.#ready);
  }

  async #scratch<T>(run: (path: string) => Promise<T>) {
    const root = join(this.options.root, "session-staging");
    await mkdir(root, { recursive: true, mode: 0o700 });
    const dir = await mkdtemp(join(root, "sync-"));
    try {
      return await run(join(dir, "transfer.zip"));
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  }

  get #settingsCopies() {
    return join(this.options.root, "session-local-preferences");
  }

  async #export(repo: SessionRepository, path: string, rules: SessionExportRules) {
    const secretAt = (data: Buffer) => repo.secretAt(data);
    return Effect.runPromise(this.options.transfer.exportSession(path, { secretAt, ...rules })).catch((error) => {
      const cause = error instanceof ArchiveOperationError ? error.cause : error;
      throw new SyncFailure(cause instanceof SessionLimitError ? "limit" : "local", failureDetail(error));
    });
  }

  async #local(
    repo: SessionRepository,
    target: Snapshot,
    { preserveSettings = false, everything = false }: { preserveSettings?: boolean; everything?: boolean } = {},
  ) {
    return this.#scratch(async (path) => {
      const transfer = this.options.transfer;
      const excluded = everything ? new Set<string>() : await readFolders(this.options.root, this.#state.workspace);
      const result = await this.#export(repo, path, { excluded });
      checkSync(result.saved, "local");
      const info = await Effect.runPromise(transfer.sessionPreview(path)).catch((error) => {
        throw new SyncFailure("local", failureDetail(error));
      });
      await Effect.runPromise(transfer.discard(info.preview.token));
      if (preserveSettings) {
        // Some preferences live outside the workspace. Retain only their local,
        // export-filtered representation, never the credential store or messages.
        checkSync(info.preferences, "local");
        const digest = createHash("sha256").update(JSON.stringify(info.preferences)).digest("hex");
        const name = `${this.#state.workspace ?? "default"}-${digest}.json`;
        await Effect.runPromise(
          writeJsonFileAtomically(join(this.#settingsCopies, name), info.preferences, {
            createDirectory: true,
          }),
        ).catch(() => {
          throw new SyncFailure("local");
        });
      }
      return {
        local: await repo.inspectLocal(path, info.boundaries, target),
        occupied: this.#occupied() || info.hasShared || result.leftOut.length > 0,
        leftOut: result.leftOut.length > 0 ? result.folder : null,
        inventory: info.inventory,
        models: info.models,
        settings: info.settings.local,
      };
    });
  }

  async #capture(repo: SessionRepository, head: Head) {
    return this.#scratch(async (path) => {
      const transfer = this.options.transfer;
      const count = transfer.sessionSummary();
      checkSync(count.agentIds.length, "incomplete");
      const excluded = await readFolders(this.options.root, this.#state.workspace);
      const result = await this.#export(repo, path, { excluded, limit: SESSION_LIMIT });
      const info = await Effect.runPromise(transfer.sessionPreview(path)).catch((error) => {
        throw new SyncFailure("incomplete", failureDetail(error));
      });
      await Effect.runPromise(transfer.discard(info.preview.token));
      checkSync(
        result.saved &&
          info.preview.hasSettings &&
          info.preview.agents.length === count.agentIds.length &&
          info.channels === count.channels &&
          info.profiles === count.profiles,
        "incomplete",
      );
      const snapshot = await repo
        .upload(
          path,
          {
            agents: count.agentIds.length,
            channels: count.channels,
            profiles: count.profiles,
            warnings: notes([
              ...(this.#state.masked ? [sourceText("error.import.sessionMaskedBefore")] : []),
              ...result.warnings,
              ...info.warnings,
            ]),
          },
          head,
          info.boundaries,
        )
        .catch((error) => {
          const place = error instanceof SecretFound ? info.placeAt(error.offset) : null;
          if (place === null) throw error;
          const name = result.labels.get(place) ?? place;
          throw new SyncFailure("incomplete", sourceText("error.import.sessionSecretFound", { name }));
        });
      // The exported file, not a later read, tells which settings are in this backup.
      return { snapshot, settings: sentSessionSettings(this.#state.settings ?? {}, info.settings.remote) };
    });
  }

  #confirmedSettings() {
    return { settings: this.#state.pendingSettings ?? this.#state.settings ?? {}, pendingSettings: null };
  }

  async #save(repo: SessionRepository, head: Head, release: boolean) {
    const machine = this.#state.machine;
    checkSync(head.writer === machine, "conflict");
    if (release) checkSync(!this.options.busy(), "busy");
    const revision = this.#revision;
    const { snapshot: next, settings } = await this.#capture(repo, head);
    const previous = head.versions[0];
    const saved = previous && same(previous, next) ? previous : next;
    if (release) {
      const { snapshot: final } = await this.#capture(repo, { ...head, versions: [saved] });
      checkSync(same(saved, final), "changed");
      // Save the ID, not a success timestamp, before the conditional switch.
      await this.#persist({ pendingId: saved.id, pendingSettings: settings });
      this.#head = await repo.publish(head, null, [saved], () => {
        checkSync(revision === this.#revision && !this.options.busy(), "changed");
        checkSync(!this.#stopped, "local");
      });
      await this.#persist({
        phase: "standby",
        pendingId: null,
        settings,
        pendingSettings: null,
        lastSaved: saved.date,
        baseline: fingerprint(saved),
        warnings: saved.warnings,
      });
      return;
    }
    if (saved !== previous) this.#head = await repo.publish(head, machine, [saved]);
    await this.#persist({ lastSaved: saved.date, baseline: fingerprint(saved), settings, warnings: saved.warnings });
  }

  async #execute(input: SessionRequest, repo: SessionRepository) {
    const { action } = input;
    if (action === "handoff" && this.#state.phase === "active") {
      checkSync(!this.options.busy(), "busy");
      this.options.pause(true);
      this.#ready = false;
      await this.#persist({ phase: "sending" });
    }
    const { phase, machine } = this.#state;
    const transfer = this.options.transfer;
    checkSync(phase !== "restart", "local");
    const head = await repo.head();
    this.#head = head;
    const latest = head.versions[0];
    if (phase === "sending" && head.writer !== machine) {
      checkSync(latest, "conflict");
      if (latest.id !== this.#state.pendingId) {
        // The receiver may already have advanced. Never report that our save was confirmed.
        await this.#persist({ phase: "standby", pendingId: null, pendingSettings: null, lastSaved: null });
        throw new SyncFailure("conflict");
      }
      await this.#persist({
        phase: "standby",
        pendingId: null,
        ...this.#confirmedSettings(),
        lastSaved: latest.date,
        baseline: fingerprint(latest),
        warnings: latest.warnings,
      });
      return;
    }
    if (phase === "standby" && latest && head.writer === machine && latest.id === this.#state.pendingId) {
      this.#ready = true;
      await this.#persist({
        phase: "active",
        pendingId: null,
        ...this.#confirmedSettings(),
        lastSaved: latest.date,
        baseline: fingerprint(latest),
        warnings: latest.warnings,
      });
      return;
    }
    if (phase === "active") {
      checkSync(head.writer === machine, "conflict");
      this.#ready = true;
      this.options.pause(false);
    }
    if (action === "list") {
      this.#preview = null;
      return;
    }
    if (action === "start") {
      this.#preview = null;
      checkSync((phase === "off" || phase === "standby") && !head.sha, "conflict");
      const { snapshot: first, settings } = await this.#capture(repo, head);
      await this.#persist({ phase: "standby", pendingId: first.id, pendingSettings: settings });
      this.#head = await repo.publish(head, machine, [first]);
      this.#ready = true;
      await this.#persist({
        phase: "active",
        pendingId: null,
        settings,
        pendingSettings: null,
        lastSaved: first.date,
        baseline: fingerprint(first),
        warnings: first.warnings,
      });
      return;
    }
    if (action === "resume") {
      checkSync(phase === "sending" && head.writer === machine && this.#occupied(), "conflict");
      // Fence out an earlier handoff whose response timed out.
      this.#head = await repo.publish(head, machine, head.versions);
      this.#ready = true;
      await this.#persist({ phase: "active", pendingId: null, pendingSettings: null });
      return;
    }
    if (action === "pauseAuto" || action === "auto") {
      checkSync(phase === "active", "conflict");
      return this.#persist({ automatic: action === "auto" });
    }
    if (action === "handoff" || action === "save") {
      checkSync(phase === "active" || (phase === "sending" && action === "handoff"), "conflict");
      return this.#save(repo, head, action === "handoff");
    }
    if (action === "accept") {
      checkSync(phase === "review" && latest && !this.options.busy(), "conflict");
      // A successful claim may have lost its reply. Only the reviewed snapshot can resume.
      const claimed = head.writer === machine && this.#state.pendingId === latest.id;
      if (!claimed && (head.writer || this.#state.reviewHead !== head.sha || latest.id !== this.#state.pendingId)) {
        await this.#persist({ phase: "failed" });
        throw new SyncFailure("conflict");
      }
      const revision = this.#revision;
      const local = await this.#local(repo, latest, { everything: true });
      if (local.local !== this.#state.baseline) {
        await this.#persist({ phase: "failed" });
        throw new SyncFailure("changed");
      }
      if (!claimed)
        this.#head = await repo.publish(head, machine, head.versions, () => {
          checkSync(!this.#stopped && !this.options.busy() && revision === this.#revision, "changed");
        });
      this.#ready = true;
      return this.#persist({ phase: "active", pendingId: null, reviewHead: null });
    }
    if (action === "fresh") {
      checkSync(["off", "standby", "failed", "receiving"].includes(phase) && !this.options.busy(), "busy");
      checkSync(latest && this.#preview?.head === head.sha && (!head.writer || head.writer === machine), "conflict");
      const local = await this.#local(repo, latest, { preserveSettings: true });
      if (this.#preview.local !== local.local || this.options.busy()) {
        this.#preview = null;
        throw new SyncFailure("changed");
      }
      // Server settings belong to this computer, not to the workspace. Keep their record of what was sent.
      await this.#persist({
        phase: "restart",
        pendingId: null,
        pendingSettings: null,
        baseline: null,
        reviewHead: null,
        workspace: randomUUID(),
        lastSaved: null,
        masked: false,
        warnings: local.leftOut ? [sourceText("error.import.sessionFilesStay", { path: local.leftOut })] : [],
      });
      this.#preview = null;
      return;
    }
    if (action !== "preview" && action !== "restore") throw new SyncFailure("conflict");
    checkSync(phase !== "review" && phase !== "active" && phase !== "sending", "conflict");
    const version = head.versions.find((v) => v.id === input.id);
    checkSync(version, "integrity");
    if (action === "restore") {
      checkSync(
        (phase === "off" || phase === "standby" || phase === "receiving" || phase === "failed") &&
          (!head.writer || head.writer === machine),
        "conflict",
      );
      checkSync(this.#preview?.id === version.id && this.#preview.head === head.sha, "changed");
      checkSync(!this.#preview.occupied && !this.#occupied() && !this.options.busy(), "busy");
    }
    const previous = this.#preview;
    this.#preview = null;
    const local = await this.#local(repo, version);
    if (action === "restore") checkSync(!local.occupied && previous?.local === local.local, "changed");
    await this.#scratch(async (path) => {
      await repo.download(version, path);
      const info = await Effect.runPromise(transfer.sessionPreview(path)).catch(() => {
        throw new SyncFailure("integrity");
      });
      const { preview } = info;
      try {
        checkSync(
          preview.agents.length === version.agents &&
            info.channels === version.channels &&
            info.profiles === version.profiles &&
            preview.hasSettings,
          "incomplete",
        );
        const base = this.#state.settings ?? {};
        const { remote, ownIdentity } = info.settings;
        const settingsKept = sessionSettingWarnings(local.settings, remote, base, ownIdentity);
        const expected = mergeSessionSettings(local.settings, remote, base).apply;
        if (settingsKept.length || expected.size)
          settingsKept.push(sourceText("error.import.sessionSettingsCopy", { path: this.#settingsCopies }));
        const warnings = notes([...settingsKept, ...version.warnings, ...info.unavailable, ...info.warnings]);
        if (action === "preview") {
          if ((local.occupied || this.#state.baseline) && this.#state.baseline !== local.local)
            warnings.unshift(sourceText("error.import.sessionConflict"));
          this.#preview = {
            id: version.id,
            head: head.sha,
            local: local.local,
            occupied: local.occupied || !!this.#state.baseline,
            warnings: notes(warnings),
          };
          return;
        }
        const checked = await this.#local(repo, version, { preserveSettings: true });
        checkSync(!checked.occupied && checked.local === local.local, "changed");
        checkSync((await repo.head()).sha === head.sha, "conflict");
        const masked = hasMaskedText(version.warnings);
        await this.#persist({ phase: "receiving", pendingId: null, pendingSettings: null, masked, warnings });
        checkSync(!this.#occupied() && !this.options.busy(), "busy");
        try {
          const result = await Effect.runPromise(
            transfer.apply(
              {
                token: preview.token,
                keys: preview.agents.map((a) => a.key),
                includeSettings: true,
                includeServerPreferences: true,
              },
              undefined,
              undefined,
              undefined,
              base,
            ),
          );
          const count = transfer.sessionSummary();
          const imported = await this.#local(repo, version, { everything: true });
          const unapplied = unappliedSessionSettings(expected, imported.settings, remote);
          const same = !!info.inventory && info.inventory === imported.inventory;
          const changedModels = same ? changedAgentModels(info.models, imported.models) : [];
          const incomplete =
            unapplied.length > 0 ||
            changedModels.length > 0 ||
            !same ||
            result.warnings.includes(sourceText("error.import.transferPartSkipped")) ||
            result.skipped.length ||
            count.agentIds.length !== version.agents ||
            count.channels !== version.channels ||
            count.profiles !== version.profiles;
          await this.#persist({
            phase: incomplete ? "failed" : "review",
            reviewHead: head.sha,
            pendingId: version.id,
            baseline: incomplete ? null : imported.local,
            lastSaved: version.date,
            settings: receivedSessionSettings(base, imported.settings, remote),
            warnings: notes([
              ...unappliedSettingWarnings(unapplied),
              ...changedModels.map((detail) => sourceText("error.import.sessionSettingNotApplied", { detail })),
              ...sessionSettingWarnings(imported.settings, remote, base, ownIdentity),
              ...warnings,
              ...result.warnings,
              ...result.skipped.map((s) => `${s.name}: ${s.reason}`),
              ...result.signIn.map((id) => sourceText("error.import.sessionSignIn", { name: id })),
            ]),
          });
          checkSync(!incomplete, "incomplete");
        } catch (error) {
          await this.#persist({ phase: "failed" });
          throw new SyncFailure("incomplete", error instanceof SyncFailure ? error.detail : failureDetail(error));
        }
      } finally {
        await Effect.runPromise(transfer.discard(preview.token));
      }
    });
  }
}
