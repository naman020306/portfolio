/**
 * Hand-written per-project overrides GitHub can't infer. Edit directly.
 *
 * Platform is auto-inferred from a repo's languages/homepage (see
 * getEnrichedProjects in src/lib/terminal/projects.ts). Add an entry here only
 * when that guess is wrong — e.g. an embedded/firmware repo whose primary
 * language is HTML would otherwise be classed as "web".
 */
import type { ProjectPlatform } from "@/types/portfolio";

// Keyed by repo name (case-insensitive match at lookup time).
export const PLATFORM_OVERRIDES: Record<string, ProjectPlatform> = {
  // "some-repo": "other",
};
