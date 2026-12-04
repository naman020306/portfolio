/**
 * A fake home-directory listing so `ls`/`cat`/`cd` have something to point at.
 * Each entry maps a "file" name to the real command that produces its content —
 * `cat about.txt` and running `about` show byte-identical output.
 */
export interface VirtualFile {
  name: string;
  commandName: string | null; // null => handled specially (e.g. README)
  isDir?: boolean;
}

export const VIRTUAL_FILES: VirtualFile[] = [
  { name: "README", commandName: null },
  { name: "about.txt", commandName: "about" },
  { name: "skills.txt", commandName: "skills" },
  { name: "projects", commandName: "projects", isDir: true },
  { name: "stats.txt", commandName: "stats" },
  { name: "contact.txt", commandName: "contact" },
  { name: "resume.pdf", commandName: "resume" },
];

export const CWD_DISPLAY = "~";

export function lsOutput(): string[] {
  return [VIRTUAL_FILES.map((f) => (f.isDir ? `${f.name}/` : f.name)).join("  ")];
}

export function resolveVirtualFile(token: string): VirtualFile | undefined {
  const stripped = token.replace(/\/$/, "");
  return VIRTUAL_FILES.find(
    (f) => f.name === token || f.name.replace(/\.(txt|pdf)$/, "") === stripped
  );
}

export const README_TEXT: string[] = [
  "Welcome to naman@portfolio.",
  "",
  "Type 'help' to see available commands, or 'ls' to look around.",
];
