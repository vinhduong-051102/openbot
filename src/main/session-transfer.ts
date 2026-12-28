import { createHash } from "node:crypto";
import { basename } from "node:path";
import {
  decodeModelProfilesFile,
  isAgentImportKey,
  isModelProfileId,
  isProviderAccountId,
  type ModelProfilesFile,
} from "@openbot/contracts/ipc";
import { type DynamicRecord, isDynamicRecord } from "@openbot/contracts/runtime-values";
import { sourceText } from "@openbot/i18n/source";
import { Effect } from "effect";
import { type ArchiveFile, MANIFEST_MAX_BYTES, readEntriesEffect } from "./agent-archive";
import { archiveSync } from "./archive-effects";
import { type ChannelFile, decodeChannelFiles, privateSessionFile } from "./instance-transfer-history";
import { agentPrefix, channelPrefix, type TransferManifest } from "./instance-transfer-manifest";
import { hiddenAgentWasStopped } from "./instance-transfer-preferences";
import { sessionRecord } from "./session-github";
import { canonicalJson, maskSessionText } from "./session-settings";
import type { TransferZipEntry } from "./transfer-zip-writer";

export const EXTRA = "session.json";
export interface SessionThread {
  parent: string;
  title: string;
  archived: boolean;
  prefix: string;
  messages?: string[];
  files?: ChannelFile[];
}
export interface SessionExtras {
  profiles: ModelProfilesFile;
  choices: { key: string; profile?: string; account?: string }[];
  threads: SessionThread[];
}

export function readSessionExtras(archive: ArchiveFile) {
  return Effect.gen(function* () {
    const bytes = (yield* readEntriesEffect(archive, [EXTRA], MANIFEST_MAX_BYTES))[EXTRA];
    return yield* archiveSync((): SessionExtras => {
      const data = sessionRecord(JSON.parse(new TextDecoder().decode(bytes)));
      if (!isDynamicRecord(data) || !Array.isArray(data.choices) || !Array.isArray(data.threads))
        throw new Error("Invalid session.");
      const choices = data.choices.map((value) => {
        if (!isDynamicRecord(value) || !isAgentImportKey(value.key)) throw new Error("Invalid selection.");
        return {
          key: value.key,
          ...(isModelProfileId(value.profile) ? { profile: value.profile } : {}),
          ...(isProviderAccountId(value.account) ? { account: value.account } : {}),
        };
      });
      const threads = data.threads.map((value, index) => {
        const prefix = `session-threads/${index}/`;
        if (
          !isDynamicRecord(value) ||
          !isAgentImportKey(value.parent) ||
          typeof value.title !== "string" ||
          value.title.length > 512 ||
          value.prefix !== prefix ||
          (value.messages !== undefined &&
            (!Array.isArray(value.messages) ||
              !value.messages.every((p, i) => p === `${prefix}messages-${i + 1}.json` && archive.entries.has(p))))
        )
          throw new Error("Invalid channel thread.");
        return {
          prefix,
          parent: value.parent,
          title: value.title,
          archived: value.archived === true,
          messages: value.messages ?? [],
          files: decodeChannelFiles(value.files, prefix),
        };
      });
      return { profiles: decodeModelProfilesFile(data.profiles), choices, threads };
    });
  });
}

// The importer turns off a schedule that is past its end or belongs to a stopped agent. Both sides
// of the comparison read a schedule the same way, so only an unexpected change counts.
function schedules(values: readonly unknown[] | undefined, now: Date, stopped = false) {
  return (values ?? []).map((value) => {
    if (!isDynamicRecord(value)) return null;
    const { key: _key, runs: _runs, model: _model, active, endsAt, ...routine } = value;
    const ended = typeof endsAt === "string" && Date.parse(endsAt) <= now.getTime();
    return { ...routine, active: active === true && !stopped && !ended, endsAt: ended ? undefined : endsAt };
  });
}

type SessionFiles = ReadonlyMap<string, readonly [name: string, size: number, crc: number]>;

function sessionMessage(
  area: string | undefined,
  row: DynamicRecord,
  names: ReadonlyMap<string, string>,
  files: SessionFiles | undefined,
) {
  const message = isDynamicRecord(row.message) ? row.message : row;
  const reactions = Array.isArray(message.reactions) ? message.reactions.filter(isDynamicRecord) : [];
  const author = isDynamicRecord(row.author) ? row.author : null;
  const agent = (id: unknown) => (typeof id === "string" ? names.get(id) : undefined);
  const attachments = [...(Array.isArray(message.attachments) ? message.attachments : []), message.voiceRecording];
  return {
    area,
    author: author ? author.kind : row.author,
    agent: author?.kind === "agent" ? agent(author.id) : undefined,
    sender: agent(message.senderAgentId),
    text: message.text,
    reaction: message.reaction,
    reactions: reactions.map(({ emoji, actor }) => ({ emoji, by: isDynamicRecord(actor) ? actor.kind : null })),
    superseded: row.superseded === true,
    // A file that the backup leaves out is reported on its own and does not count here.
    files: attachments.flatMap((file) => {
      const stored = isDynamicRecord(file) && typeof file.id === "string" ? files?.get(file.id) : undefined;
      return stored ? [JSON.stringify(stored)] : [];
    }),
  };
}

export interface SessionInventory {
  digest: string;
  // The content of each agent, in the order of the manifest.
  agents: string[];
}

// The importer regenerates IDs. Compare portable content instead of raw archive names, and keep each
// file and message with the agent, channel or thread that owns it.
export function sessionInventory(archive: ArchiveFile, manifest: TransferManifest, extra: SessionExtras, now: Date) {
  return Effect.gen(function* () {
    const readJson = Effect.fnUntraced(function* (name: string) {
      const data = (yield* readEntriesEffect(archive, [name], MANIFEST_MAX_BYTES))[name];
      return yield* archiveSync((): unknown => JSON.parse(new TextDecoder().decode(data)));
    });
    const attachments = new Map<string, SessionFiles>();
    const attach = (prefix: string, values: unknown, folder = prefix) =>
      attachments.set(
        prefix,
        new Map(
          decodeChannelFiles(values, folder).flatMap(({ id, name, path }) => {
            const entry = archive.entries.get(path);
            return entry ? [[id, [name, entry.size, entry.crc]] as const] : [];
          }),
        ),
      );
    for (const a of manifest.agents) {
      if (!a.history) continue;
      const index = yield* readJson(a.history);
      attach(agentPrefix(a.key), isDynamicRecord(index) ? index.files : [], `${agentPrefix(a.key)}history/`);
    }
    for (const c of manifest.channels) attach(channelPrefix(c.key), c.files);
    for (const t of extra.threads) attach(t.prefix, t.files);

    const names = new Map(manifest.agents.map((a) => [a.key, a.name]));
    const shared: string[] = [];
    const owned = new Map<string, { files: string[]; messages: string[] }>();
    const contentOf = (prefix: string) => {
      const known = owned.get(prefix);
      if (known) return known;
      const content = { files: [], messages: [] };
      owned.set(prefix, content);
      return content;
    };
    for (const entry of archive.entries.values()) {
      const name = entry.name;
      if (name.startsWith("shared/")) shared.push(JSON.stringify([name, entry.size, entry.crc]));
      const owner = /^((agents|channels|session-threads)\/[^/]+\/)(.+)$/u.exec(name);
      const [, prefix, area, path] = owner ?? [];
      if (!prefix || !path) continue;
      if (area === "agents" && /^(?:workspace|skills)\//u.test(path))
        contentOf(prefix).files.push(JSON.stringify([path, entry.size, entry.crc]));
      if (!(area === "agents" ? /^history\/chat-\d+-\d+\.json$/u : /^messages-\d+\.json$/u).test(path)) continue;
      const values = yield* readJson(name);
      const rows = yield* archiveSync(() => {
        if (!Array.isArray(values)) throw new Error("Invalid message part.");
        return values.map((value) =>
          createHash("sha256")
            .update(canonicalJson(sessionMessage(area, sessionRecord(value), names, attachments.get(prefix))))
            .digest("hex"),
        );
      });
      contentOf(prefix).messages.push(...rows);
    }
    const agents = manifest.agents.map((a) =>
      canonicalJson({
        ...contentOf(agentPrefix(a.key)),
        name: a.name,
        title: a.title,
        description: a.description,
        profile: extra.choices.find((c) => c.key === a.key)?.profile,
        notifications: a.notifications,
        busyMessageMode: a.busyMessageMode,
        taskLimit: a.taskLimit,
        memories: a.memories.map((m) => m.text),
        archivedMemories: a.archivedMemories ?? [],
        routines: schedules([...a.routines, ...(a.oneTimeRoutines ?? [])], now, hiddenAgentWasStopped(a.preferences)),
        webhookRoutines: schedules(a.webhookRoutines, now, hiddenAgentWasStopped(a.preferences)),
      }),
    );
    const channels = manifest.channels.map((c) =>
      canonicalJson({
        ...contentOf(channelPrefix(c.key)),
        name: c.name,
        title: c.title,
        instructions: c.instructions,
        members: c.members.flatMap((key) => names.get(key) ?? []),
        lead: c.lead ? names.get(c.lead) : undefined,
        archived: c.archived,
        memories: c.memories,
        routines: schedules(c.routines, now),
        webhookRoutines: schedules(c.webhookRoutines, now),
      }),
    );
    const channelNames = new Map(manifest.channels.map((c) => [c.key, c.name]));
    const threads = extra.threads.map((t) =>
      canonicalJson({
        ...contentOf(t.prefix),
        channel: channelNames.get(t.parent),
        title: t.title,
        archived: t.archived,
      }),
    );
    const skills = manifest.sharedSkills.map((value) => {
      const skill = isDynamicRecord(value) ? value : {};
      const folder = `${skill.path}/`;
      return canonicalJson({
        name: skill.name,
        files: [...archive.entries.values()].flatMap((entry) =>
          entry.name.startsWith(folder)
            ? [JSON.stringify([entry.name.slice(folder.length), entry.size, entry.crc])]
            : [],
        ),
      });
    });
    const profiles = extra.profiles.profiles.map(({ id, name, description, autoReturn, entries }) =>
      // The entries are tried in order, so their position is part of the profile.
      canonicalJson({ id, name, description, autoReturn, entries: { ...entries } }),
    );
    const digest = createHash("sha256")
      .update(JSON.stringify([shared, agents, channels, threads, skills, profiles].map((part) => part.toSorted())))
      .digest("hex");
    return { digest, agents } satisfies SessionInventory;
  });
}

export interface SessionAgentModel {
  // The content of the agent, because the importer gives it another ID.
  agent: string;
  name: string;
  provider: string;
  model: string;
  // Null when this server does not offer the effort, so the importer uses the default.
  effort: string | null;
}

// A model profile chooses the model itself, and a model that this server does not offer is replaced
// with a warning. Every other agent must keep its own model.
export function sessionAgentModels(
  manifest: TransferManifest,
  extra: SessionExtras,
  inventory: SessionInventory,
  effortsOf: (provider: string, model: string) => readonly string[] | null,
): SessionAgentModel[] {
  return manifest.agents.flatMap((a, index) => {
    const efforts = effortsOf(a.provider, a.model);
    if (!efforts || extra.choices.some((c) => c.key === a.key && c.profile)) return [];
    const effort = efforts.includes(a.reasoningEffort) ? a.reasoningEffort : null;
    return [{ agent: inventory.agents[index] ?? "", name: a.name, provider: a.provider, model: a.model, effort }];
  });
}

export function changedAgentModels(
  expected: readonly SessionAgentModel[],
  imported: readonly SessionAgentModel[],
): string[] {
  const left = [...imported];
  // An exact effort takes its match first, so that an agent with any effort cannot use it up.
  return expected
    .toSorted((a, b) => Number(a.effort === null) - Number(b.effort === null))
    .flatMap((want) => {
      const index = left.findIndex(
        (own) =>
          own.agent === want.agent &&
          own.provider === want.provider &&
          own.model === want.model &&
          (want.effort === null || own.effort === want.effort),
      );
      if (index < 0) return [`${want.name}: ${want.model}${want.effort ? ` (${want.effort})` : ""}`];
      left.splice(index, 1);
      return [];
    });
}

export function sessionEntries(entries: TransferZipEntry[], warnings: string[]) {
  let skipped = 0;
  // By entry, because the writer can read an entry again.
  const masked = new Map<string, number>();
  const safe = entries.flatMap((entry): TransferZipEntry[] => {
    if (privateSessionFile(entry.name) || ("path" in entry && privateSessionFile(basename(entry.path)))) {
      skipped++;
      return [];
    }
    if ("read" in entry && entry.name.endsWith(".json")) {
      return [
        {
          ...entry,
          read: async () => {
            const bytes = await entry.read();
            const raw = Buffer.from(bytes).toString("utf8");
            const result = maskSessionText(raw);
            masked.set(entry.name, result.masked);
            return raw === result.text ? bytes : Buffer.from(result.text);
          },
        },
      ];
    }
    return [entry];
  });
  if (skipped) warnings.push(sourceText("error.import.sessionExcluded", { count: skipped }));
  // The entries are masked while the file is written, so ask for this only after that.
  const maskWarnings = () => {
    const count = [...masked.values()].reduce((sum, value) => sum + value, 0);
    return count ? [sourceText("error.import.sessionMasked", { count })] : [];
  };
  return { entries: safe, maskWarnings };
}
