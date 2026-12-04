import rawPortfolioData from "@/data/generated/portfolio-data.json";
import type { PortfolioData } from "@/types/portfolio";
import { GITHUB_USERNAME } from "@/config/github.config";
import { MAN_PAGES } from "@/data/man-pages";
import { randomFortune } from "@/data/fortune-quotes";
import type { CommandDefinition, CommandOutput } from "./commands";

const portfolioData = rawPortfolioData as unknown as PortfolioData;

const HOSTNAME = "naman";

function formatUptime(sinceIso: string): string {
  const ms = Date.now() - new Date(sinceIso).getTime();
  const totalMinutes = Math.max(0, Math.floor(ms / 60000));
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

const NEOFETCH_ART = [
  "  .--------------.",
  "  |  portfolio   |",
  "  |   terminal   |",
  "  '--------------'",
  "         |",
  "    .----+----.",
  "    |  ~ $     |",
  "    '----------'",
];

function runNeofetch(): CommandOutput {
  const { totalPublicRepos, distinctLanguages, totalStars } = portfolioData.stats;
  const info = [
    `${GITHUB_USERNAME}@${HOSTNAME}`,
    "-".repeat(`${GITHUB_USERNAME}@${HOSTNAME}`.length),
    `Repos:     ${totalPublicRepos}`,
    `Languages: ${distinctLanguages}`,
    `Stars:     ${totalStars}`,
    `Uptime:    ${formatUptime(portfolioData.generatedAt)}`,
    `Shell:     zsh`,
  ];

  const lines: string[] = [];
  const rows = Math.max(NEOFETCH_ART.length, info.length);
  for (let i = 0; i < rows; i++) {
    const art = (NEOFETCH_ART[i] ?? "").padEnd(20);
    const line = info[i] ?? "";
    lines.push(`${art}  ${line}`);
  }
  return { kind: "print", lines };
}

const COW_ART = (bubbleWidth: number, lines: string[]) => {
  const top = ` ${"_".repeat(bubbleWidth + 2)}`;
  const bottom = ` ${"-".repeat(bubbleWidth + 2)}`;
  const body = lines.map((line, i) => {
    const padded = line.padEnd(bubbleWidth);
    const left = lines.length === 1 ? "<" : i === 0 ? "/" : i === lines.length - 1 ? "\\" : "|";
    const right = lines.length === 1 ? ">" : i === 0 ? "\\" : i === lines.length - 1 ? "/" : "|";
    return `${left} ${padded} ${right}`;
  });
  const cow = [
    "        \\   ^__^",
    "         \\  (oo)\\_______",
    "            (__)\\       )\\/\\",
    "                ||----w |",
    "                ||     ||",
  ];
  return [top, ...body, bottom, ...cow];
};

function wrapMessage(message: string, width = 40): string[] {
  const words = message.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    if ((current + " " + word).trim().length > width) {
      if (current) lines.push(current.trim());
      current = word;
    } else {
      current = `${current} ${word}`.trim();
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [""];
}

function runCowsay(args: string[]): CommandOutput {
  const message = args.join(" ").trim() || "moo";
  const lines = wrapMessage(message);
  const width = Math.max(...lines.map((l) => l.length));
  return { kind: "print", lines: COW_ART(width, lines) };
}

function runMan(args: string[]): CommandOutput {
  const topic = args[0]?.toLowerCase();
  const page = topic ? MAN_PAGES[topic] : undefined;
  if (!page) {
    return { kind: "print", lines: [`No manual entry for ${topic ?? ""}`], stderr: true };
  }
  return { kind: "print", lines: page };
}

function refusalCommand(name: string, message: string): CommandDefinition {
  return {
    name,
    description: "(refused — read-only filesystem)",
    run: () => ({ kind: "print", lines: [message], stderr: true }),
  };
}

export const FLAVOR_COMMANDS: CommandDefinition[] = [
  { name: "whoami", description: "Print the current user", run: () => ({ kind: "print", lines: ["guest"] }) },
  { name: "hostname", description: "Print the system hostname", run: () => ({ kind: "print", lines: [HOSTNAME] }) },
  {
    name: "uname",
    description: "Print system information",
    run: (args) => ({
      kind: "print",
      lines: [args.includes("-a") ? `PortfolioOS ${HOSTNAME} 1.0 naman-terminal` : "PortfolioOS"],
    }),
  },
  { name: "date", description: "Print the current date and time", run: () => ({ kind: "print", lines: [new Date().toString()] }) },
  { name: "neofetch", description: "Show a system-info summary with real GitHub stats", run: runNeofetch },
  { name: "fortune", description: "Print a random quote", run: () => ({ kind: "print", lines: [randomFortune()] }) },
  { name: "cowsay", description: "cowsay <message> — a cow says your message", run: runCowsay },
  { name: "man", description: "man <command> — show the manual for a command", run: runMan },
  refusalCommand("sudo", "guest is not in the sudoers file. This incident will not be reported — it's a portfolio."),
  refusalCommand("rm", "rm: cannot remove: Read-only file system"),
  refusalCommand("touch", "touch: cannot touch: Read-only file system"),
  refusalCommand("mkdir", "mkdir: cannot create directory: Read-only file system"),
  refusalCommand("mv", "mv: cannot move: Read-only file system"),
  refusalCommand("cp", "cp: cannot copy: Read-only file system"),
];
