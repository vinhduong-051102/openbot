import { createCipheriv, createDecipheriv, createHash, randomBytes, randomUUID } from "node:crypto";
import { lstat, mkdir, open, readdir, readFile, rename, stat, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { promisify } from "node:util";
import { deflateRaw, inflateRaw } from "node:zlib";
import { isDynamicRecord } from "@openbot/contracts/runtime-values";
import type { SessionConfigError } from "@openbot/contracts/team-protocol/session-sync-config-v1";
import {
  isSessionRepository,
  isSessionVersion,
  type SessionError,
  type SessionVersion,
} from "@openbot/contracts/team-protocol/session-sync-v1";

const REQUEST_MS = 60_000;
const CHECK_REQUEST_MS = 10_000;
const BRANCH = "openbot-session-v1";
const PART = 4 * 1024 * 1024;
const FORMAT = 3;
// AES-256-GCM adds a 12-byte nonce and a 16-byte tag.
const SEAL = 28;
const SECRET =
  /(?:-----BEGIN (?:[A-Z ]+ )?PRIVATE KEY-----|github_pat_[a-zA-Z0-9_]{30,}|gh[pousr]_[A-Za-z0-9._-]{30,}|sk-[a-zA-Z0-9_-]{32,}|(?:password|api[_-]?key|access[_-]?token)\s*["']?\s*[:=]\s*["']?(?!\[redacted\])[a-zA-Z0-9+_./=-]{6,})/iu;
const deflate = promisify(deflateRaw);
const inflate = promisify(inflateRaw);
// Remote parts that failed a check in this process. The next backup sends their data again.
const damaged = new Set<string>();
export const SESSION_LIMIT = 256 * PART;
export class SyncFailure extends Error {
  constructor(
    readonly code: SessionError,
    readonly detail?: string,
  ) {
    super(code);
  }
}
export class SecretFound extends SyncFailure {
  constructor(readonly offset: number) {
    super("incomplete");
  }
}
class UnreadableBlock extends SyncFailure {
  constructor() {
    super("integrity");
  }
}
export type SessionToken = string | ((refused?: string) => Promise<string>);
export type SessionCheck = {
  error: Extract<
    SessionConfigError,
    "repository" | "public" | "empty" | "signIn" | "write" | "key" | "backup" | "network"
  > | null;
  repository: string | null;
  hasBackup: boolean;
};
export function checkSync(ok: unknown, code: SessionError = "integrity"): asserts ok {
  if (!ok) throw new SyncFailure(code);
}

export function isSameRepository(first: string, second: string) {
  return first.toLowerCase() === second.toLowerCase();
}

export function sessionRecord(value: unknown) {
  checkSync(isDynamicRecord(value));
  return value;
}

type GitWrite =
  | { encoding: "base64"; content: string }
  | { tree: { path: string; mode: string; type: string; sha: string }[] }
  | { message: string; tree: string; parents: string[] }
  | {
      query: string;
      variables: {
        input: {
          repositoryId: string;
          refUpdates: { name: string; beforeOid: string; afterOid: string; force: boolean }[];
        };
      };
    };

interface Part {
  sha: string;
  hash: string;
  size: number;
  encoding: "raw" | "deflate";
  /** Bytes after compression and before encryption. */
  stored: number;
}
export interface Snapshot extends SessionVersion {
  parts: Part[];
}
export interface Head {
  sha: string | null;
  writer: string | null;
  versions: Snapshot[];
}

function sha(value: unknown): string {
  checkSync(typeof value === "string" && /^[\da-f]{40}$/.test(value));
  return value;
}
/** Format 2 has no compression, and older backups in it can omit the part size. */
function parseSnapshot(value: unknown, format = FORMAT): Snapshot {
  const parts = sessionRecord(value).parts;
  checkSync(isSessionVersion(value) && value.bytes > 0 && value.bytes <= SESSION_LIMIT);
  checkSync(Array.isArray(parts) && parts.length > 0 && parts.length <= 768);
  let remaining = value.bytes;
  return {
    id: value.id,
    date: value.date,
    bytes: value.bytes,
    agents: value.agents,
    channels: value.channels,
    profiles: value.profiles,
    warnings: value.warnings,
    parts: parts.map((p, i) => {
      checkSync(isDynamicRecord(p) && typeof p.hash === "string" && /^[\da-f]{64}$/.test(p.hash));
      const size = p.size === undefined && format === 2 ? Math.min(remaining, PART) : p.size;
      checkSync(typeof size === "number" && Number.isSafeInteger(size) && size > 0 && size <= PART);
      remaining -= size;
      checkSync(remaining >= 0 && (i !== parts.length - 1 || remaining === 0));
      if (format === 2) return { sha: sha(p.sha), hash: p.hash, size, encoding: "raw", stored: size };
      const { encoding, stored } = p;
      checkSync(typeof stored === "number" && Number.isSafeInteger(stored) && stored > 0);
      checkSync((encoding === "raw" && stored === size) || (encoding === "deflate" && stored < size));
      return { sha: sha(p.sha), hash: p.hash, size, encoding, stored };
    }),
  };
}

function isRateLimited(response: Response) {
  return (
    response.status === 429 ||
    (response.status === 403 &&
      (response.headers.get("x-ratelimit-remaining") === "0" || response.headers.has("retry-after")))
  );
}

function hash(bytes: Buffer) {
  return createHash("sha256").update(bytes).digest("hex");
}

export function fingerprint(snapshot: Snapshot) {
  return createHash("sha256")
    .update(snapshot.parts.map((part) => part.hash).join(""))
    .digest("hex");
}

async function* blocks(path: string, boundaries: number[]) {
  const file = await open(path, "r");
  try {
    const { size } = await file.stat();
    checkSync(size > 0 && size <= SESSION_LIMIT && boundaries.length <= 512, "limit");
    let offset = 0;
    for (const end of [...boundaries, size]) {
      checkSync(Number.isSafeInteger(end) && end > offset && end <= size);
      while (offset < end) {
        const chunk = Buffer.alloc(Math.min(PART, end - offset));
        let n = 0;
        while (n < chunk.length) {
          const read = await file.read(chunk, n, chunk.length - n, offset + n);
          checkSync(read.bytesRead, "changed");
          n += read.bytesRead;
        }
        offset += n;
        yield chunk;
      }
    }
  } finally {
    await file.close();
  }
}

export interface SessionRepository {
  useCache(root: string): void;
  secretAt(data: Buffer): number;
  inspectLocal(path: string, boundaries: number[], target: Snapshot): Promise<string>;
  head(): Promise<Head>;
  upload(
    path: string,
    meta: Pick<SessionVersion, "agents" | "channels" | "profiles" | "warnings">,
    head: Head,
    boundaries?: number[],
  ): Promise<Snapshot>;
  download(snapshot: Snapshot, path: string): Promise<void>;
  publish(head: Head, writer: string | null, versions: Snapshot[], beforeSwitch?: () => void): Promise<Head>;
}

export class SessionGitHub implements SessionRepository {
  #cache?: string;
  #timeout = REQUEST_MS;
  #fullName: string;
  #sealedName: string;
  readonly #tokens = new Set<string>();
  constructor(
    readonly repository: string,
    private readonly token: SessionToken,
    private readonly key: Buffer,
    private readonly send: (url: string, init: RequestInit) => Promise<Response> = fetch,
  ) {
    checkSync(
      isSessionRepository(repository) &&
        !/^(vinhduong-051102|openbot-hub)\/openbot$/iu.test(repository) &&
        token !== "" &&
        key.length === 32,
      "config",
    );
    this.#fullName = repository;
    this.#sealedName = repository;
  }

  async #authorize(refused?: string) {
    const token = typeof this.token === "string" ? this.token : await this.token(refused);
    this.#tokens.add(token);
    return token;
  }

  async #send(path: string, method = "GET", body?: GitWrite) {
    const token = await this.#authorize();
    const result = await this.#sendWith(token, path, method, body);
    if (result.status !== 401) return result;
    const next = await this.#authorize(token);
    return next === token ? result : this.#sendWith(next, path, method, body);
  }

  #sendWith(token: string, path: string, method: string, body?: GitWrite) {
    const url =
      path === "/graphql" ? "https://api.github.com/graphql" : `https://api.github.com/repos/${this.repository}${path}`;
    return this.send(url, {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "Content-Type": "application/json",
      },
      redirect: "error",
      signal: AbortSignal.timeout(this.#timeout),
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  }

  async #request(path: string, method = "GET", body?: GitWrite) {
    const result = await this.#send(path, method, body);
    checkSync(result.status !== 401, "config");
    if (result.status === 404 && path === `/git/ref/heads/${BRANCH}`) return { missing: true };
    checkSync(result.status !== 404 || !path.startsWith("/git/blobs/"));
    checkSync(result.ok, result.status === 409 || result.status === 422 ? "conflict" : "network");
    return sessionRecord(await result.json());
  }

  async check(): Promise<SessionCheck> {
    let repository: string | null = null;
    this.#timeout = CHECK_REQUEST_MS;
    const failed = (error: SessionCheck["error"], hasBackup = false) => ({ error, repository, hasBackup });
    try {
      const found = await this.#send("");
      if (found.status === 401) return failed("signIn");
      if (isRateLimited(found)) return failed("network");
      if (found.status === 403 || found.status === 404) return failed("repository");
      if (!found.ok) return failed("network");
      const info = sessionRecord(await found.json());
      if (!isSessionRepository(info.full_name)) return failed("repository");
      if (info.private !== true || info.visibility !== "private") return failed("public");
      if (!isSameRepository(info.full_name, this.repository) || info.fork !== false || info.archived !== false)
        return failed("repository");
      repository = info.full_name;
      this.#fullName = info.full_name;
      const probe = this.#seal(randomBytes(16), "check");
      const written = await this.#send("/git/blobs", "POST", {
        encoding: "base64",
        content: probe.toString("base64"),
      });
      if (written.status === 401) return failed("signIn");
      if (isRateLimited(written)) return failed("network");
      if (written.status === 403 || written.status === 404) return failed("write");
      if (written.status === 409) return failed("empty");
      if (!written.ok) return failed("network");
      const current = await this.#current();
      if (current === null) return failed(null);
      try {
        await this.#read(current);
        repository = this.#sealedName;
        return failed(null, true);
      } catch (error) {
        if (error instanceof UnreadableBlock) return failed("key", true);
        if (error instanceof SyntaxError || (error instanceof SyncFailure && error.code === "integrity"))
          return failed("backup", true);
        throw error;
      }
    } catch (error) {
      if (!(error instanceof SyncFailure)) return failed("network");
      return failed(error.code === "config" ? "signIn" : error.code === "private" ? "repository" : "network");
    } finally {
      this.#timeout = REQUEST_MS;
    }
  }

  async #private() {
    const repo = await this.#request("");
    checkSync(
      repo.private === true &&
        repo.visibility === "private" &&
        repo.fork === false &&
        repo.archived === false &&
        typeof repo.full_name === "string" &&
        isSameRepository(repo.full_name, this.repository) &&
        typeof repo.node_id === "string" &&
        repo.node_id.length > 0 &&
        typeof repo.default_branch === "string" &&
        repo.default_branch !== BRANCH,
      "private",
    );
    this.#fullName = repo.full_name;
    return repo.node_id;
  }

  useCache(root: string) {
    this.#cache = join(root, "session-block-cache-v1", hash(Buffer.from(this.repository)));
  }

  #seal(data: Buffer, label: string) {
    const nonce = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", this.key, nonce);
    cipher.setAAD(Buffer.from(`${this.#sealedName}/${BRANCH}/${label}`));
    return Buffer.concat([nonce, cipher.update(data), cipher.final(), cipher.getAuthTag()]);
  }

  async #put(data: Buffer, label: string) {
    const bytes = this.#seal(data, label);
    return sha(
      (await this.#request("/git/blobs", "POST", { encoding: "base64", content: bytes.toString("base64") })).sha,
    );
  }

  async #get(id: string) {
    const blob = await this.#request(`/git/blobs/${sha(id)}`);
    checkSync(blob.encoding === "base64" && typeof blob.content === "string" && blob.content.length < 2 * PART);
    return Buffer.from(blob.content, "base64");
  }

  async #store(data: Buffer, digest: string): Promise<Part> {
    const packed = await deflate(data);
    const encoding = packed.length < data.length ? "deflate" : "raw";
    const body = encoding === "deflate" ? packed : data;
    return { sha: await this.#put(body, digest), hash: digest, size: data.length, encoding, stored: body.length };
  }

  async #load(part: Part) {
    try {
      const body = this.#unseal(await this.#get(part.sha), part.hash).data;
      checkSync(body.length === part.stored);
      // The size limit stops a small damaged part from filling the memory.
      let data: Buffer = body;
      if (part.encoding === "deflate") {
        // Some runtimes accept a valid stream followed by junk. Require the entire input to be consumed.
        const result = sessionRecord(
          await inflate(body, { maxOutputLength: part.size, info: true }).catch(() => {
            throw new SyncFailure("integrity");
          }),
        );
        checkSync(
          isDynamicRecord(result.engine) &&
            result.engine.bytesWritten === body.length &&
            Buffer.isBuffer(result.buffer),
        );
        data = result.buffer;
      }
      checkSync(data.length === part.size && hash(data) === part.hash);
      return data;
    } catch (error) {
      if (error instanceof SyncFailure && error.code === "integrity") damaged.add(part.sha);
      throw error;
    }
  }

  #unseal(bytes: Buffer, label: string) {
    checkSync(bytes.length >= SEAL && bytes.length <= PART + SEAL);
    const names = new Set([this.#sealedName, this.repository, this.#fullName, this.repository.toLowerCase()]);
    for (const name of names) {
      const decipher = createDecipheriv("aes-256-gcm", this.key, bytes.subarray(0, 12));
      decipher.setAAD(Buffer.from(`${name}/${BRANCH}/${label}`));
      decipher.setAuthTag(bytes.subarray(-16));
      const data = decipher.update(bytes.subarray(12, -16));
      try {
        return { data: Buffer.concat([data, decipher.final()]), name };
      } catch {
        data.fill(0);
      }
    }
    throw new UnreadableBlock();
  }

  async #cached(part: Part) {
    if (!this.#cache) return;
    try {
      const path = join(this.#cache, `${part.sha}.block`);
      const info = await lstat(path);
      if (!info.isFile() || info.size !== part.size + SEAL) return;
      const { data } = this.#unseal(await readFile(path), `cache/${part.hash}`);
      if (data.length === part.size && hash(data) === part.hash) return data;
    } catch {
      // Missing, unreadable and unauthenticated entries are cache misses.
    }
  }

  async #remember(part: Part, data: Buffer) {
    if (!this.#cache) return;
    const tmp = join(this.#cache, `${randomUUID()}.tmp`);
    try {
      await mkdir(this.#cache, { recursive: true, mode: 0o700 });
      await writeFile(tmp, this.#seal(data, `cache/${part.hash}`), { flag: "wx", mode: 0o600 });
      await rename(tmp, join(this.#cache, `${part.sha}.block`));
    } catch {
      await unlink(tmp).catch(() => undefined);
      throw new SyncFailure("local");
    }
  }

  async #trim(snapshot: Snapshot) {
    if (!this.#cache) return;
    const keep = new Set(snapshot.parts.map((p) => `${p.sha}.block`));
    for (const name of await readdir(this.#cache).catch(() => [])) {
      if (/^[a-f0-9]{40}\.block$/.test(name) && !keep.has(name))
        await unlink(join(this.#cache, name)).catch(() => undefined);
    }
  }

  async inspectLocal(path: string, boundaries: number[], target: Snapshot) {
    const wanted = new Map(target.parts.map((p) => [p.hash, p]));
    const signature = createHash("sha256");
    for await (const chunk of blocks(path, boundaries)) {
      const digest = hash(chunk);
      signature.update(digest);
      const part = wanted.get(digest);
      if (part && part.size === chunk.length && !(await this.#cached(part))) await this.#remember(part, chunk);
    }
    return signature.digest("hex");
  }

  async #current() {
    await this.#private();
    const ref = await this.#request(`/git/ref/heads/${BRANCH}`);
    if (ref.missing) {
      this.#sealedName = this.#fullName;
      return null;
    }
    checkSync(isDynamicRecord(ref.object));
    return sha(ref.object.sha);
  }

  async head(): Promise<Head> {
    const current = await this.#current();
    return current === null ? { sha: null, writer: null, versions: [] } : this.#read(current);
  }

  async #read(current: string, staged = false): Promise<Head> {
    const commit = await this.#request(`/git/commits/${current}`);
    checkSync(isDynamicRecord(commit.tree) && Array.isArray(commit.parents) && commit.parents.length === 0);
    const tree = await this.#request(`/git/trees/${sha(commit.tree.sha)}`);
    checkSync(Array.isArray(tree.tree) && !tree.truncated);
    const index = tree.tree.find((entry) => isDynamicRecord(entry) && entry.path === "index");
    checkSync(isDynamicRecord(index));
    const opened = this.#unseal(await this.#get(sha(index.sha)), "index");
    this.#sealedName = opened.name;
    const meta = sessionRecord(JSON.parse(opened.data.toString("utf8")));
    checkSync(
      isDynamicRecord(meta) &&
        (meta.version === 2 || meta.version === FORMAT) &&
        (meta.writer === null || typeof meta.writer === "string") &&
        Array.isArray(meta.versions) &&
        meta.versions.length === 1,
    );
    const format = meta.version;
    const versions = meta.versions.map((version) => parseSnapshot(version, format));
    const parts = versions[0]?.parts ?? [];
    const entries = new Map<string, { sha: string; size: unknown }>();
    for (const entry of tree.tree) {
      checkSync(
        isDynamicRecord(entry) && entry.mode === "100644" && entry.type === "blob" && typeof entry.path === "string",
      );
      entries.set(entry.path, { sha: sha(entry.sha), size: entry.size });
    }
    checkSync(tree.tree.length === parts.length + 1 && entries.size === tree.tree.length);
    for (const [i, part] of parts.entries()) {
      const entry = entries.get(`part-${i}`);
      checkSync(entry && entry.sha === part.sha);
      // Only block publication. We still need to read the previous index to replace a damaged part on retry.
      if (staged && entry.size !== undefined && entry.size !== part.stored + SEAL) {
        damaged.add(part.sha);
        throw new SyncFailure("integrity");
      }
    }
    return { sha: current, writer: meta.writer, versions };
  }

  secretAt(data: Buffer): number {
    for (const secret of [...this.#tokens, this.key.toString("base64")]) {
      const found = data.indexOf(secret);
      if (found >= 0) return found;
    }
    return SECRET.exec(data.toString("latin1"))?.index ?? -1;
  }

  async upload(
    path: string,
    meta: Pick<SessionVersion, "agents" | "channels" | "profiles" | "warnings">,
    head: Head,
    boundaries: number[] = [],
  ): Promise<Snapshot> {
    const bytes = (await stat(path)).size;
    checkSync(bytes > 0 && bytes <= SESSION_LIMIT, "limit");
    const cached = new Map(
      head.versions.flatMap((v) => v.parts.filter((p) => !damaged.has(p.sha)).map((p) => [p.hash, p] as const)),
    );
    await this.#authorize();
    const parts: Part[] = [];
    let tail = Buffer.alloc(0);
    let start = 0;
    for await (const chunk of blocks(path, boundaries)) {
      const scan = Buffer.concat([tail, chunk]);
      const found = this.secretAt(scan);
      if (found >= 0) throw new SecretFound(start - tail.length + found);
      start += chunk.length;
      tail = scan.subarray(-4096);
      const digest = hash(chunk);
      const part = cached.get(digest) ?? (await this.#store(chunk, digest));
      parts.push(part);
      cached.set(digest, part);
    }
    return { ...meta, id: randomUUID(), date: new Date().toISOString(), bytes, parts };
  }

  async download(snapshot: Snapshot, path: string) {
    const file = await open(path, "wx", 0o600);
    try {
      await this.#verify(snapshot, { cache: true, write: (bytes) => file.writeFile(bytes) });
    } finally {
      await file.close();
    }
  }

  async #verify(
    snapshot: Snapshot,
    how: { cache?: boolean; confirmed?: (part: Part) => boolean; write?: (bytes: Buffer) => Promise<void> },
  ) {
    for (const part of snapshot.parts) {
      if (how.confirmed?.(part)) continue;
      const local = how.cache ? await this.#cached(part) : undefined;
      const bytes = local ?? (await this.#load(part));
      if (!local) await this.#remember(part, bytes);
      await how.write?.(bytes);
    }
    await this.#trim(snapshot);
  }

  async publish(head: Head, writer: string | null, versions: Snapshot[], beforeSwitch?: () => void): Promise<Head> {
    const [version] = versions;
    checkSync(version && versions.length === 1);
    const repositoryId = await this.#private();
    const meta = Buffer.from(JSON.stringify({ version: FORMAT, writer, versions }));
    checkSync(meta.length <= PART, "limit");
    const index = await this.#put(meta, "index");
    const tree = [
      { path: "index", mode: "100644", type: "blob", sha: index },
      ...version.parts.map((part, i) => ({
        path: `part-${i}`,
        mode: "100644",
        type: "blob",
        sha: part.sha,
      })),
    ];
    const root = sha(
      (
        await this.#request("/git/trees", "POST", { tree }).catch(async (error) => {
          // GitHub refuses a tree with a missing part. Find that part, so that the next backup sends it again.
          if (error instanceof SyncFailure && error.code === "conflict") await this.#verify(version, {});
          throw error;
        })
      ).sha,
    );
    const next = sha(
      (
        await this.#request("/git/commits", "POST", {
          message: "OpenBot session",
          tree: root,
          parents: [],
        })
      ).sha,
    );
    // An orphan commit is safe to stage. Only the reserved, authenticated ref can move.
    const staged = await this.#read(next, true);
    checkSync(staged.writer === writer && JSON.stringify(staged.versions) === JSON.stringify([parseSnapshot(version)]));
    const candidate = staged.versions[0];
    checkSync(candidate);
    // Receiving an already published snapshot only changes the writer, so checked local copies are enough.
    const claim =
      head.writer === null &&
      !!writer &&
      head.versions[0]?.id === candidate.id &&
      JSON.stringify(head.versions[0].parts) === JSON.stringify(candidate.parts);
    // A regular save reads back only what it sent. This machine already checked the parts that it keeps, and
    // the staged tree lists them with the same Git ID. The optional size was checked in #read.
    // Before another machine can take over, every part is read back from GitHub.
    const kept = new Set(
      writer !== null && head.writer === writer ? head.versions.flatMap((v) => v.parts.map((p) => p.sha)) : [],
    );
    await this.#verify(candidate, {
      cache: claim,
      confirmed: (part) => kept.has(part.sha),
    });
    // A commit never changes, so its ID also proves the writer and the index that were read from it.
    checkSync((await this.#current()) === head.sha, "conflict");
    beforeSwitch?.();
    // GitHub checks beforeOid atomically, including when two hosts create the first ref.
    const result = await this.#request("/graphql", "POST", {
      query: "mutation SessionRef($input: UpdateRefsInput!) { updateRefs(input: $input) { clientMutationId } }",
      variables: {
        input: {
          repositoryId,
          refUpdates: [
            {
              name: `refs/heads/${BRANCH}`,
              beforeOid: head.sha ?? "0".repeat(40),
              afterOid: next,
              force: head.sha !== null,
            },
          ],
        },
      },
    });
    if (result.errors) {
      checkSync((await this.#current()) === head.sha, "conflict");
      throw new SyncFailure("network");
    }
    checkSync(isDynamicRecord(result.data) && isDynamicRecord(result.data.updateRefs), "network");
    checkSync((await this.#current()) === next, "conflict");
    return staged;
  }
}
