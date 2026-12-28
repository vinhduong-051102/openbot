import { posix } from "node:path";

export function githubRepositoryPath(path: string): [string, string] {
  const decoded = path.replace(/%([\da-f]{2})/giu, (_, hex: string) => String.fromCharCode(Number.parseInt(hex, 16)));
  const pathname = decoded.replaceAll("\\", "/").split(/[?#]/u, 1)[0] ?? "";
  const [, owner = "", name = ""] = posix.normalize(`/${pathname}`).split("/", 3);
  return [owner, name.replace(/\.git$/iu, "")];
}
