import { VIRTUAL_FILES } from "./filesystem";

export interface TabResult {
  type: "none" | "single" | "multiple";
  value?: string;
  candidates?: string[];
}

const CD_TARGET_NAMES = VIRTUAL_FILES.filter((f) => f.commandName && f.commandName !== "resume").map(
  (f) => f.commandName as string
);
const CAT_TARGET_NAMES = VIRTUAL_FILES.map((f) => f.name);

function commonPrefix(candidates: string[]): string {
  if (candidates.length === 0) return "";
  let prefix = candidates[0];
  for (const c of candidates.slice(1)) {
    while (!c.startsWith(prefix)) {
      prefix = prefix.slice(0, -1);
    }
  }
  return prefix;
}

/** Pure, no-React tab completion: single match autofills, multiple matches surface as candidates. */
export function getTabCompletion(input: string, commandNames: string[]): TabResult {
  const endsWithSpace = /\s$/.test(input);
  const parts = input.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0 || (parts.length === 1 && !endsWithSpace)) {
    const partial = parts[0] ?? "";
    const matches = commandNames.filter((c) => c.startsWith(partial));
    if (matches.length === 0) return { type: "none" };
    if (matches.length === 1) return { type: "single", value: `${matches[0]} ` };
    return { type: "multiple", candidates: matches };
  }

  const [cmd] = parts;
  const argPartial = endsWithSpace ? "" : (parts[parts.length - 1] ?? "");

  if (cmd === "cat" || cmd === "cd") {
    const names = cmd === "cat" ? CAT_TARGET_NAMES : CD_TARGET_NAMES;
    const matches = names.filter((n) => n.startsWith(argPartial));
    if (matches.length === 0) return { type: "none" };
    if (matches.length === 1) return { type: "single", value: `${cmd} ${matches[0]}` };
    const prefix = commonPrefix(matches);
    if (prefix.length > argPartial.length) {
      return { type: "single", value: `${cmd} ${prefix}` };
    }
    return { type: "multiple", candidates: matches };
  }

  return { type: "none" };
}
