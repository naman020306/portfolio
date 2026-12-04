import type { CommandDefinition, CommandOutput } from "./commands";
import {
  runAbout,
  runContact,
  runProjects,
  runResume,
  runSkills,
  runStats,
} from "./commands";
import { CWD_DISPLAY, README_TEXT, lsOutput, resolveVirtualFile } from "./filesystem";

const RUN_BY_COMMAND_NAME: Record<string, (args: string[]) => CommandOutput> = {
  about: runAbout,
  skills: runSkills,
  projects: runProjects,
  stats: runStats,
  contact: runContact,
  resume: runResume,
};

// `cd` never really nests — it's a fake filesystem, so it just jumps straight
// to a section's content and the prompt's directory segment stays "~" always.
const CD_TARGETS: Record<string, (args: string[]) => CommandOutput> = {
  about: runAbout,
  skills: runSkills,
  projects: runProjects,
  stats: runStats,
  contact: runContact,
};

export const lsCommand: CommandDefinition = {
  name: "ls",
  description: "List home directory contents",
  run: () => ({ kind: "print", lines: lsOutput() }),
};

export const pwdCommand: CommandDefinition = {
  name: "pwd",
  description: "Print working directory",
  run: () => ({ kind: "print", lines: [CWD_DISPLAY] }),
};

export const catCommand: CommandDefinition = {
  name: "cat",
  description: "Print a file's contents (e.g. cat about.txt)",
  run: (args) => {
    const target = args[0];
    if (!target) {
      return { kind: "print", lines: ["cat: missing file operand"], stderr: true };
    }

    if (target === "README") {
      return { kind: "print", lines: README_TEXT };
    }

    const file = resolveVirtualFile(target);
    const runner = file?.commandName ? RUN_BY_COMMAND_NAME[file.commandName] : undefined;
    if (!file || !runner) {
      return {
        kind: "print",
        lines: [`cat: ${target}: No such file or directory`],
        stderr: true,
      };
    }

    return runner([]);
  },
};

export const cdCommand: CommandDefinition = {
  name: "cd",
  description: "Change directory (fake fs — jumps to a section, e.g. cd about)",
  run: (args) => {
    const target = args[0];
    if (!target || target === "~" || target === "/") {
      return { kind: "print", lines: [] };
    }

    const key = target.replace(/\/$/, "").toLowerCase();
    const runner = CD_TARGETS[key];
    if (!runner) {
      return { kind: "print", lines: [`cd: ${target}: No such file or directory`], stderr: true };
    }

    return runner([]);
  },
};

export const VIRTUAL_FS_COMMANDS: CommandDefinition[] = [
  lsCommand,
  pwdCommand,
  cdCommand,
  catCommand,
];
