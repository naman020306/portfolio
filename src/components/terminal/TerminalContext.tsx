"use client";

import { createContext, useContext } from "react";
import type { FeaturedProject } from "@/types/portfolio";

/**
 * Lets nodes rendered *inside* terminal output (SkillsGrid, ProjectsGrid…) reach
 * back into the terminal — e.g. a skill pill that opens its related projects.
 * Terminal.tsx provides it; the output nodes it stores are rendered within that
 * provider's tree, so useContext resolves.
 */
export interface TerminalApi {
  /** Run a raw command line exactly as if the user typed it. */
  runCommand: (raw: string) => void;
  /** Echo an input line and render a projects grid over a specific subset. */
  showProjects: (payload: { echo: string; title: string; projects: FeaturedProject[] }) => void;
}

const TerminalContext = createContext<TerminalApi | null>(null);

export const TerminalProvider = TerminalContext.Provider;

/** Returns the terminal API, or null when rendered outside a terminal (SSR/tests). */
export function useTerminal(): TerminalApi | null {
  return useContext(TerminalContext);
}
