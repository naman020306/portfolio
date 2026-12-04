import type { CommandDefinition, CommandOutput } from "./commands";
import { CORE_COMMANDS } from "./commands";
import { VIRTUAL_FS_COMMANDS } from "./virtualfs-commands";
import { FLAVOR_COMMANDS } from "./flavor-commands";

function runHelp(): CommandOutput {
  return {
    kind: "print",
    lines: [
      "Available commands:",
      ...COMMANDS.map((c) => `  ${c.name.padEnd(10)} ${c.description}`),
    ],
  };
}

const helpCommand: CommandDefinition = {
  name: "help",
  description: "List available commands",
  run: runHelp,
};

export const COMMANDS: CommandDefinition[] = [
  helpCommand,
  ...CORE_COMMANDS,
  ...VIRTUAL_FS_COMMANDS,
  ...FLAVOR_COMMANDS,
];

export function findCommand(name: string): CommandDefinition | undefined {
  return COMMANDS.find((c) => c.name === name.toLowerCase());
}
