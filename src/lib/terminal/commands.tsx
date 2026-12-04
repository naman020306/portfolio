import type { ReactNode } from "react";
import { ABOUT_BIO } from "@/config/about.config";
import { getEnrichedProjects, findEnrichedProject } from "./projects";
import { ProjectsGrid } from "@/components/terminal/ProjectsGrid";
import { ContactCard } from "@/components/terminal/ContactCard";
import { SkillsGrid } from "@/components/terminal/SkillsGrid";
import { StatsPanel } from "@/components/terminal/StatsPanel";

export type CommandOutput =
  | { kind: "print"; lines: string[]; stderr?: boolean }
  | { kind: "clear" }
  | { kind: "open"; url: string; lines: string[] }
  | { kind: "component"; node: ReactNode };

export interface CommandDefinition {
  name: string;
  description: string;
  run: (args: string[]) => CommandOutput;
}

export function runAbout(): CommandOutput {
  return {
    kind: "print",
    lines: ABOUT_BIO.flatMap((paragraph, i) => (i === 0 ? [paragraph] : ["", paragraph])),
  };
}

export function runSkills(): CommandOutput {
  return { kind: "component", node: <SkillsGrid /> };
}

export function runProjects(args: string[]): CommandOutput {
  const query = args.join(" ").trim();

  if (!query) {
    return { kind: "component", node: <ProjectsGrid projects={getEnrichedProjects()} /> };
  }

  const project = findEnrichedProject(query);
  if (!project) {
    return {
      kind: "print",
      lines: [`project not found: ${query} — run 'projects' to see the full list`],
      stderr: true,
    };
  }

  // A single-card view: short description, screenshot gallery, and links —
  // deliberately no full README dump.
  return { kind: "component", node: <ProjectsGrid projects={[project]} title={`~/projects/${project.name}`} /> };
}

export function runStats(): CommandOutput {
  return { kind: "component", node: <StatsPanel /> };
}

export function runContact(): CommandOutput {
  return { kind: "component", node: <ContactCard /> };
}

export function runResume(): CommandOutput {
  return {
    kind: "open",
    url: "/resume.pdf",
    lines: ["Opening resume.pdf in a new tab...", "Direct link: /resume.pdf"],
  };
}

export function runClear(): CommandOutput {
  return { kind: "clear" };
}

export const CORE_COMMANDS: CommandDefinition[] = [
  { name: "about", description: "About Naman", run: runAbout },
  {
    name: "skills",
    description: "Skills — languages, frameworks, databases, and tools",
    run: runSkills,
  },
  {
    name: "projects",
    description: "List featured projects (or 'projects <name>' for details)",
    run: runProjects,
  },
  { name: "stats", description: "Computed GitHub stats", run: runStats },
  { name: "contact", description: "Contact links", run: runContact },
  { name: "resume", description: "Open resume PDF", run: runResume },
  { name: "clear", description: "Clear the terminal screen", run: runClear },
];
