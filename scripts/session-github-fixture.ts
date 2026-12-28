import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { SessionGitHub } from "../src/main/session-github";

export function sessionGitHubFixture() {
  const key = randomBytes(32);
  const token = randomBytes(32).toString("hex");
  const repository = "example/session-fixture";
  const blobs = new Map<string, string>();
  const trees = new Map<string, { tree: { path: string; sha: string }[] }>();
  const reads: string[] = [];
  const size = (id: string) => Buffer.from(blobs.get(id) ?? "", "base64").length;
  const total = (ids: Iterable<string>) => Array.from(ids).reduce((sum, id) => sum + size(id), 0);
  function metrics() {
    const entries = trees.get(commits.get(head)?.tree.sha ?? "")?.tree ?? [];
    const blocks = new Set(entries.filter((e) => e.path !== "index").map((e) => e.sha));
    const data = reads.filter((id) => blocks.has(id));
    return {
      currentBytes: total(new Set(entries.map((e) => e.sha))),
      retainedBlobBytes: total(blobs.keys()),
      dataBytes: total(data),
      dataReads: data.length,
      indexBytes: total(reads) - total(data),
      uniqueParts: blocks.size,
    };
  }
  const commits = new Map<string, { tree: { sha: string }; parents: { sha: string }[] }>();
  const flags = {
    private: true,
    offline: false,
    failRead: "",
    corrupt: false,
    lostReply: false,
    failSwitch: false,
    corruptNewPart: false,
    failUpload: false,
    reservedDefault: false,
    omitSize: false,
    wrongPartId: false,
    missing: false,
    readOnly: false,
    empty: false,
    fullName: repository,
  };
  const accepted = new Set([token]);
  let head = "";
  async function send(input: Parameters<typeof fetch>[0], init?: RequestInit) {
    if (flags.offline) throw new Error("Offline");
    const address = String(input);
    const base = `https://api.github.com/repos/${repository}`;
    const inRepository = address.toLowerCase().startsWith(base);
    const route = address === "https://api.github.com/graphql" ? "/graphql" : address.slice(base.length);
    const body = JSON.parse(String(init?.body ?? "{}"));
    const sha = randomBytes(20).toString("hex");
    const response = <T>(data: T, status = 200) => Response.json(data, { status });
    const authorization = new Headers(init?.headers).get("authorization") ?? "";
    if (!accepted.has(authorization.replace("Bearer ", ""))) return response({}, 401);
    if (route !== "/graphql" && (!inRepository || flags.missing)) return response({}, 404);
    if (init?.method === "POST" && flags.readOnly) return response({}, 403);
    if (init?.method === "POST" && flags.empty) return response({}, 409);
    if (!route)
      return response({
        private: flags.private,
        visibility: "private",
        fork: false,
        archived: false,
        full_name: flags.fullName,
        node_id: "fake-node",
        default_branch: flags.reservedDefault ? "openbot-session-v1" : "main",
      });
    if (route === "/git/ref/heads/openbot-session-v1")
      return head ? response({ object: { sha: head } }) : response({}, 404);
    if (route === "/graphql") {
      const request = body.variables.input;
      const change = request.refUpdates[0];
      if (flags.failSwitch) throw new Error("Interrupted before update");
      if (
        init?.method !== "POST" ||
        !body.query.includes("updateRefs(input: $input)") ||
        request.repositoryId !== "fake-node" ||
        request.refUpdates.length !== 1 ||
        change.name !== "refs/heads/openbot-session-v1" ||
        !commits.has(change.afterOid) ||
        change.beforeOid !== (head || "0".repeat(40)) ||
        change.force !== !!head
      )
        return response({ errors: [{ message: "Update rejected" }] });
      head = change.afterOid;
      if (flags.lostReply) {
        flags.lostReply = false;
        throw new Error("Disconnected after write");
      }
      return response({ data: { updateRefs: { clientMutationId: null } } });
    }
    if (route === "/git/blobs") {
      if (flags.failUpload) throw new Error("Upload interrupted");
      blobs.set(sha, flags.corruptNewPart ? "AA==" : body.content);
      flags.corruptNewPart = false;
    } else if (route === "/git/trees") {
      if (body.tree.some((entry: { sha: string }) => !blobs.has(entry.sha))) return response({}, 422);
      trees.set(sha, body);
    } else if (route === "/git/commits")
      commits.set(sha, { tree: { sha: body.tree }, parents: body.parents.map((parent: string) => ({ sha: parent })) });
    else {
      const id = route.split("/").at(-1) ?? "";
      const content = blobs.get(id);
      if (id === flags.failRead) throw new Error("Interrupted block");
      if (content) reads.push(id);
      if (content)
        return response({
          encoding: "base64",
          content: flags.corrupt ? (content.startsWith("A") ? "B" : "A") + content.slice(1) : content,
        });
      const tree = trees.get(id);
      if (tree)
        return response({
          tree: tree.tree.map((entry) => ({
            ...entry,
            sha: flags.wrongPartId && entry.path === "part-0" ? sha : entry.sha,
            size: flags.omitSize ? undefined : size(entry.sha),
          })),
        });
      const commit = commits.get(id);
      return commit ? response(commit) : response({}, 404);
    }
    return response({ sha });
  }
  /** Stores bytes that are encrypted correctly, whatever they contain. */
  function forge(data: Buffer, label: string) {
    const nonce = randomBytes(12);
    const cipher = createCipheriv("aes-256-gcm", key, nonce);
    cipher.setAAD(Buffer.from(`${repository}/openbot-session-v1/${label}`));
    const sha = randomBytes(20).toString("hex");
    const sealed = Buffer.concat([nonce, cipher.update(data), cipher.final(), cipher.getAuthTag()]);
    blobs.set(sha, sealed.toString("base64"));
    return sha;
  }
  /** Makes the branch point to an index that OpenBot did not write. */
  function forgeHead(meta: { version: number; writer: string | null; versions: { parts: { sha: string }[] }[] }) {
    const entry = (path: string, sha: string) => ({ path, mode: "100644", type: "blob", sha });
    const parts = meta.versions[0]?.parts ?? [];
    const tree = randomBytes(20).toString("hex");
    const index = forge(Buffer.from(JSON.stringify(meta)), "index");
    trees.set(tree, { tree: [entry("index", index), ...parts.map((part, i) => entry(`part-${i}`, part.sha))] });
    head = randomBytes(20).toString("hex");
    commits.set(head, { tree: { sha: tree }, parents: [] });
  }
  function sealedFor(name: string) {
    const entries = trees.get(commits.get(head)?.tree.sha ?? "")?.tree ?? [];
    const open = (path: string, label: string) => {
      const id = entries.find((entry) => entry.path === path)?.sha ?? "";
      return unseal(Buffer.from(blobs.get(id) ?? "", "base64"), name, label);
    };
    const index = open("index", "index");
    if (!index) return false;
    const parts: { hash: string }[] = JSON.parse(index.toString("utf8")).versions[0].parts;
    return parts.every((part, i) => open(`part-${i}`, part.hash) !== null);
  }
  function unseal(sealed: Buffer, name: string, label: string) {
    const decipher = createDecipheriv("aes-256-gcm", key, sealed.subarray(0, 12));
    decipher.setAAD(Buffer.from(`${name}/openbot-session-v1/${label}`));
    decipher.setAuthTag(sealed.subarray(-16));
    try {
      return Buffer.concat([decipher.update(sealed.subarray(12, -16)), decipher.final()]);
    } catch {
      return null;
    }
  }
  const connect = async (name = repository) => new SessionGitHub(name, token, key, send);
  return {
    accepted,
    key: key.toString("base64"),
    repository,
    send,
    token,
    flags,
    reads,
    metrics,
    connect,
    forge,
    forgeHead,
    sealedFor,
    commits,
    blobs,
    current: () => head,
    reset: () => {
      head = "";
    },
    wrongKey: new SessionGitHub(repository, token, randomBytes(32), send),
  };
}
