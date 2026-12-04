import rawPortfolioData from "@/data/generated/portfolio-data.json";
import galleries from "@/data/generated/galleries.json";
import type { FeaturedProject, PortfolioData, ProjectPlatform } from "@/types/portfolio";
import { PLATFORM_OVERRIDES } from "@/config/projects.config";
import { MANUAL_PROJECTS } from "@/config/manual-projects.config";
import { SKILL_ALIASES } from "@/config/skills.data";

const portfolioData = rawPortfolioData as unknown as PortfolioData;
const galleryManifest = galleries as Record<string, string[]>;

const IOS_LANGS = new Set(["Swift", "Objective-C", "Objective-C++"]);
const ANDROID_LANGS = new Set(["Kotlin", "Java"]);
const WEB_LANGS = new Set(["HTML", "CSS", "JavaScript", "TypeScript", "Vue", "Svelte"]);

// Hosts that aren't a project's own web app (a Drive folder, a repo link) —
// having one of these as the homepage doesn't make a project "web".
const NON_SITE_HOSTS = ["drive.google.com", "docs.google.com", "github.com", "youtube.com", "youtu.be"];

function hasRealSite(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    const u = new URL(url);
    if (u.protocol !== "http:" && u.protocol !== "https:") return false;
    return !NON_SITE_HOSTS.some((h) => u.hostname === h || u.hostname.endsWith(`.${h}`));
  } catch {
    return false;
  }
}

/**
 * Infers a project's platform from its stack, so `projects` can bucket iOS apps,
 * Android apps, and web apps without hand-tagging each repo. A native
 * language wins over a homepage (an iOS app with a marketing site is still iOS);
 * PLATFORM_OVERRIDES wins over everything.
 */
function inferPlatform(p: FeaturedProject): ProjectPlatform {
  const override = PLATFORM_OVERRIDES[p.name] ?? p.platform;
  if (override) return override;

  const langs = Object.keys(p.languages);
  if (langs.some((l) => IOS_LANGS.has(l))) return "ios";
  if (langs.some((l) => ANDROID_LANGS.has(l))) return "android";
  if (hasRealSite(p.homepage) || langs.some((l) => WEB_LANGS.has(l))) return "web";
  return "other";
}

// GitHub `pf` repos first, then hand-written resume projects that don't (yet)
// have a same-named `pf` repo — so tagging a repo takes over automatically.
const githubNames = new Set(portfolioData.projects.map((p) => p.name.toLowerCase()));
const ALL_PROJECTS: FeaturedProject[] = [
  ...portfolioData.projects,
  ...MANUAL_PROJECTS.filter((p) => !githubNames.has(p.name.toLowerCase())),
];

/**
 * The single source of enriched projects for the terminal: GitHub data plus
 * hand-written projects, each with an inferred `platform` and any dropped-in
 * screenshot `gallery`. Computed once at module load — the inputs are static.
 */
export const ENRICHED_PROJECTS: FeaturedProject[] = ALL_PROJECTS.map((p) => ({
  ...p,
  platform: inferPlatform(p),
  gallery: galleryManifest[p.name] ?? [],
}));

export function getEnrichedProjects(): FeaturedProject[] {
  return ENRICHED_PROJECTS;
}

export function findEnrichedProject(query: string): FeaturedProject | undefined {
  return ENRICHED_PROJECTS.find((p) => p.name.toLowerCase() === query.toLowerCase());
}

/**
 * Projects a skill resolves to (see SKILL_ALIASES). A token matches when it's a
 * language key in the repo or equals the repo's platform. Returns [] when the
 * skill maps to nothing — the caller then renders it as a plain pill.
 */
export function projectsForSkill(skillName: string): FeaturedProject[] {
  const tokens = SKILL_ALIASES[skillName] ?? [skillName];
  return ENRICHED_PROJECTS.filter((p) =>
    tokens.some((tok) => tok in p.languages || tok === p.platform)
  );
}
