import { createReadStream } from "node:fs";
import { basename } from "node:path";
import { createFormat } from "@openbot/i18n/format";
import { sourceText } from "@openbot/i18n/source";
import { isMissingFileError } from "../backend/file-errors";
import { privateSessionFile } from "./instance-transfer-history";
import { transferFileLabel, unreadableTransferFile } from "./transfer-zip-writer";

const LISTED_FILES = 40;
const LISTED_OTHERS = 20;
const LARGEST = 3;
const OVERLAP = 4096;
const ENTRY_BYTES = 256;
const NEXT_ENTRY = Buffer.from("PK");

export type SecretAt = (data: Buffer) => number;

export interface SessionExportRules {
  secretAt?: SecretAt;
  excluded?: ReadonlySet<string>;
  limit?: number;
}

export interface SessionFileEntry {
  entry: string;
  owner: string;
  name: string;
  size: number;
  path?: string;
  data?: Uint8Array;
}

export class SessionLimitError extends Error {}

function privatePart(name: string): string {
  const parts = name.split("/");
  const end = parts.findIndex((_part, i) => privateSessionFile(parts.slice(0, i + 1).join("/")));
  return end < 0 ? name : parts.slice(0, end + 1).join("/");
}

export class SessionFiles {
  readonly #leftOut = new Set<string>();
  readonly #refused = new Set<string>();
  readonly #chosen = new Set<string>();
  readonly #labels = new Map<string, string>();
  readonly #folders = new Map<string, number>();
  #bytes = 0;

  constructor(private readonly rules: SessionExportRules | null) {}

  get leftOut(): string[] {
    return [...this.#leftOut, ...this.#refused, ...this.#chosen];
  }

  get labels(): ReadonlyMap<string, string> {
    return this.#labels;
  }

  excludes(id: string, owner: string, name: string): boolean {
    if (!this.rules?.excluded?.has(id)) return false;
    this.#chosen.add(transferFileLabel(owner, name));
    return true;
  }

  leavePrivate(owner: string, name: string): void {
    this.#leftOut.add(transferFileLabel(owner, privatePart(name)));
  }

  leaveRefused(owner: string, name: string): void {
    if (/(?:^|\/)(?:\.git|node_modules)$/u.test(name)) return;
    const items = /(?:^|\/)[^/]+\.(?:zip|tar|tgz|gz|7z|rar)$/iu.test(name) ? this.#refused : this.#leftOut;
    items.add(transferFileLabel(owner, name));
  }

  async keep(file: SessionFileEntry): Promise<boolean> {
    if (!this.rules) return true;
    if (privateSessionFile(file.entry) || (file.path && privateSessionFile(basename(file.path)))) {
      this.leavePrivate(file.owner, file.name);
      return false;
    }
    const over = this.rules.limit !== undefined && this.#bytes > this.rules.limit;
    if (!over && this.rules.secretAt && (await holdsSecret(file, this.rules.secretAt))) {
      this.#leftOut.add(transferFileLabel(file.owner, file.name));
      return false;
    }
    this.#labels.set(file.entry, transferFileLabel(file.owner, file.name));
    this.#bytes += file.size + Buffer.byteLength(file.entry) * 2 + ENTRY_BYTES;
    const folder = transferFileLabel(file.owner, file.name.split("/")[0] ?? file.name);
    this.#folders.set(folder, (this.#folders.get(folder) ?? 0) + file.size);
    return true;
  }

  checkLimit(bytes: number): void {
    const limit = this.rules?.limit;
    if (limit === undefined || Math.max(bytes, this.#bytes) <= limit) return;
    const format = createFormat("en");
    const largest = [...this.#folders]
      .sort(([, a], [, b]) => b - a)
      .slice(0, LARGEST)
      .map(([name, size]) => `${name} (${format.fileSize(size)})`);
    throw new SessionLimitError(
      sourceText("error.import.sessionOverLimit", {
        size: format.fileSize(Math.max(bytes, this.#bytes)),
        limit: format.fileSize(limit),
        items: largest.join(", ") || "-",
      }),
    );
  }

  warnings(): string[] {
    const list = (items: Set<string>, limit: number, text: (name: string) => string) => {
      const names = [...items].sort((a, b) => a.localeCompare(b));
      const more = names.length - limit;
      return [
        ...names.slice(0, limit).map(text),
        ...(more > 0 ? [sourceText("error.import.sessionMoreLeftOut", { count: more })] : []),
      ];
    };
    return [
      ...list(this.#leftOut, LISTED_FILES, (name) => sourceText("error.import.sessionFileLeftOut", { name })),
      ...list(this.#refused, LISTED_OTHERS, (name) => sourceText("error.import.sessionFileRefused", { name })),
      ...list(this.#chosen, LISTED_OTHERS, (name) => sourceText("error.import.sessionFolderLeftOut", { name })),
    ];
  }
}

async function holdsSecret(file: SessionFileEntry, secretAt: SecretAt): Promise<boolean> {
  const name = Buffer.from(file.entry);
  const found = (...parts: Uint8Array[]) => secretAt(Buffer.concat(parts)) >= 0;
  if (found(name, NEXT_ENTRY)) return true;
  if (file.data) return found(name, file.data, NEXT_ENTRY);
  if (!file.path) return false;
  let tail: Buffer = name;
  try {
    for await (const chunk of createReadStream(file.path, { highWaterMark: 1024 * 1024 })) {
      const scan = Buffer.concat([tail, chunk]);
      if (secretAt(scan) >= 0) return true;
      tail = scan.subarray(-OVERLAP);
    }
  } catch (error) {
    if (isMissingFileError(error)) return false;
    throw unreadableTransferFile(transferFileLabel(file.owner, file.name), error);
  }
  return found(tail, NEXT_ENTRY);
}
