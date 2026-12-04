/** Raw bytes-per-language, as returned by GitHub's /languages endpoint. */
export interface RepoLanguageBreakdown {
  [language: string]: number;
}

/**
 * Which surface a project targets. iOS/Android apps have no live URL, so they
 * show a screenshot gallery; web projects show a single site preview. Inferred
 * from the repo's languages/homepage (see src/lib/terminal/projects.ts), with a
 * hand-written override in projects.config.ts for the rare misfire.
 */
export type ProjectPlatform = "ios" | "macos" | "android" | "web" | "other";

export interface FeaturedProject {
  name: string;
  fullName: string; // "naman020306/repo-name"
  description: string | null;
  primaryLanguage: string | null;
  languages: RepoLanguageBreakdown;
  readme: string | null; // decoded markdown; null if missing/unfetchable — never faked
  stars: number;
  lastUpdated: string; // ISO 8601, from repo.pushed_at
  repoUrl: string | null; // null only for hand-written projects with no public repo
  topics: string[];
  // Hand-written projects only (src/config/manual-projects.config.ts): the
  // resume date range, shown instead of stars/last-updated.
  period?: string;
  // Optional — from repo.homepage, only present once fetch-github-data.ts has
  // been rerun after this field was added. Absent (not just null) in older
  // generated JSON, so always treat as possibly undefined.
  homepage?: string | null;
  // Local path (e.g. "/projects/name.png") to a build-time-captured preview:
  // a live-site screenshot (via thum.io) when the repo has a real homepage,
  // else the GitHub OpenGraph repo card. null when both fail. Optional for the
  // same reason as homepage — absent in JSON generated before this field.
  screenshot?: string | null;
  // Filled at import time by getEnrichedProjects() — never written to the
  // generated JSON, so always optional on the raw type.
  platform?: ProjectPlatform;
  // Ordered public paths to app screenshots dropped into public/projects/<name>/,
  // discovered by scripts/build-galleries.ts. Empty/absent for web projects.
  gallery?: string[];
}

export type SkillSource = "github" | "manual";

export interface SkillEntry {
  name: string;
  source: SkillSource;
  bytesUsed?: number; // only set for source: "github" — used for familiarity ranking
}

export interface SkillsData {
  derived: SkillEntry[]; // languages across ALL public repos (forks included)
  manual: SkillEntry[]; // from skills.config.ts
}

export interface StatsData {
  totalPublicRepos: number; // all public repos, forks included
  distinctLanguages: number; // distinct languages across all public repos, forks included
  totalStars: number; // sum of stargazers_count across pf-tagged repos ONLY
  reposByLanguage: Record<string, number>; // repo count per primary language, all public repos
}

/** One day in the GitHub contribution calendar. */
export interface ContributionDay {
  date: string; // YYYY-MM-DD
  count: number;
  level: 0 | 1 | 2 | 3 | 4; // GitHub's quartile bucket, 0 = none
}

/** Last-year contribution calendar, grouped into weeks (each Sun..Sat). */
export interface ContributionCalendar {
  totalContributions: number;
  weeks: ContributionDay[][];
}

export interface PortfolioData {
  generatedAt: string;
  username: string;
  projects: FeaturedProject[];
  skills: SkillsData;
  stats: StatsData;
  // null when the GraphQL contributions fetch fails — component hides itself.
  // Optional: absent in JSON generated before this field was added.
  contributions?: ContributionCalendar | null;
}
