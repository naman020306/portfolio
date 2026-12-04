import { loadEnvConfig } from "@next/env";
import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

loadEnvConfig(process.cwd());

import {
  GITHUB_USERNAME,
  FEATURED_TOPIC,
  OUTPUT_RELATIVE_PATH,
  MIN_SKILL_BYTES,
  MAX_DERIVED_SKILLS,
} from "../src/config/github.config";
import { MANUAL_SKILLS } from "../src/config/skills.config";
import type {
  ContributionCalendar,
  ContributionDay,
  FeaturedProject,
  PortfolioData,
  RepoLanguageBreakdown,
  SkillEntry,
} from "../src/types/portfolio";

const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

if (!GITHUB_TOKEN) {
  // Local previews can run without a token: the REST calls fall back to the
  // unauthenticated rate limit (60/hour) and the contribution graph (GraphQL,
  // auth-only) is skipped. Production builds should always set GITHUB_TOKEN.
  console.warn(
    "GITHUB_TOKEN is not set — fetching unauthenticated (low rate limit, no contribution graph). Add it to .env.local."
  );
}

const API_BASE = "https://api.github.com";

const HEADERS: Record<string, string> = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "User-Agent": "portfolio-data-fetch-script",
  ...(GITHUB_TOKEN ? { Authorization: `Bearer ${GITHUB_TOKEN}` } : {}),
};

interface GitHubRepo {
  name: string;
  full_name: string;
  description: string | null;
  language: string | null;
  topics: string[];
  stargazers_count: number;
  pushed_at: string;
  html_url: string;
  homepage: string | null;
  fork: boolean;
}

async function githubGet<T>(urlPath: string): Promise<T> {
  const res = await fetch(`${API_BASE}${urlPath}`, { headers: HEADERS });
  if (!res.ok) {
    throw new Error(`${res.status} ${res.statusText} for ${urlPath}`);
  }
  return res.json() as Promise<T>;
}

async function fetchAllRepos(username: string): Promise<GitHubRepo[]> {
  const repos: GitHubRepo[] = [];
  let page = 1;

  while (true) {
    const batch = await githubGet<GitHubRepo[]>(
      `/users/${username}/repos?type=owner&per_page=100&page=${page}`
    );
    if (batch.length === 0) break;
    repos.push(...batch);
    page += 1;
  }

  return repos;
}

async function fetchLanguages(fullName: string): Promise<RepoLanguageBreakdown> {
  try {
    return await githubGet<RepoLanguageBreakdown>(`/repos/${fullName}/languages`);
  } catch (err) {
    console.warn(`Failed to fetch languages for ${fullName}: ${(err as Error).message}`);
    return {};
  }
}

async function fetchReadme(fullName: string): Promise<string | null> {
  try {
    const data = await githubGet<{ content: string; encoding: string }>(
      `/repos/${fullName}/readme`
    );
    if (data.encoding !== "base64") return null;
    return Buffer.from(data.content, "base64").toString("utf-8");
  } catch (err) {
    console.warn(`No README for ${fullName}: ${(err as Error).message}`);
    return null;
  }
}

function mergeLanguageBytes(
  totals: Record<string, number>,
  breakdown: RepoLanguageBreakdown
): void {
  for (const [language, bytes] of Object.entries(breakdown)) {
    totals[language] = (totals[language] ?? 0) + bytes;
  }
}

// Hosts that aren't a project's own web app — screenshotting them is pointless,
// so we skip straight to the GitHub OpenGraph card for these.
const NON_SITE_HOSTS = [
  "drive.google.com",
  "docs.google.com",
  "github.com",
  "youtube.com",
  "youtu.be",
];

function isRealSite(url: string): boolean {
  try {
    const u = new URL(url);
    if (u.protocol !== "http:" && u.protocol !== "https:") return false;
    return !NON_SITE_HOSTS.some((h) => u.hostname === h || u.hostname.endsWith(`.${h}`));
  } catch {
    return false;
  }
}

async function fetchImageBytes(url: string, minBytes: number): Promise<Buffer | null> {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(50_000) });
    if (!res.ok) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    // Guard against tiny error/placeholder payloads returned with a 200.
    return buf.length >= minBytes ? buf : null;
  } catch {
    return null;
  }
}

const THUMBNAIL_EXTS = [".png", ".jpg", ".jpeg", ".webp"];

/**
 * Captures a build-time preview for a project: a live-site screenshot via
 * thum.io when the repo has a real homepage, otherwise the GitHub OpenGraph
 * repo card. Writes to public/projects/<name>.png and returns the public path,
 * or null when both sources fail (card then renders a text placeholder).
 * All failures are swallowed so a flaky screenshot service never breaks a build.
 */
async function captureScreenshot(
  name: string,
  fullName: string,
  homepage: string | null
): Promise<string | null> {
  // A hand-picked thumbnail in public/thumbnails/<name>.<ext> (committed to git)
  // always wins over the auto-captured preview.
  for (const ext of THUMBNAIL_EXTS) {
    const file = `${name}${ext}`;
    if (existsSync(path.join(process.cwd(), "public", "thumbnails", file))) return `/thumbnails/${file}`;
  }

  let buf: Buffer | null = null;

  if (homepage && isRealSite(homepage)) {
    // wait/8 gives JS-heavy apps time to paint before the capture. (A spun-down
    // free host that cold-starts slower than this will still capture its wake
    // page — that corrects itself on a rebuild once the site is warm.)
    const shotUrl = `https://image.thum.io/get/width/1200/crop/800/wait/8/noanimate/${homepage}`;
    buf = await fetchImageBytes(shotUrl, 15_000);
  }
  if (!buf) {
    buf = await fetchImageBytes(`https://opengraph.githubassets.com/1/${fullName}`, 3_000);
  }
  if (!buf) return null;

  const outDir = path.join(process.cwd(), "public", "projects");
  await mkdir(outDir, { recursive: true });
  const fileName = `${name}.png`;
  await writeFile(path.join(outDir, fileName), buf);
  return `/projects/${fileName}`;
}

const CONTRIB_LEVELS: Record<string, ContributionDay["level"]> = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
};

interface GraphQLContributionDay {
  date: string;
  contributionCount: number;
  contributionLevel: string;
}

/**
 * Fetches the last-year contribution calendar via the GitHub GraphQL API
 * (the REST API doesn't expose it). Returns null on any failure so a hiccup
 * here never breaks the build — the heatmap component just hides itself.
 */
async function fetchContributions(username: string): Promise<ContributionCalendar | null> {
  if (!GITHUB_TOKEN) return null; // GraphQL API rejects unauthenticated requests
  const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount contributionLevel}}}}}}`;
  try {
    const res = await fetch(`${API_BASE}/graphql`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${GITHUB_TOKEN}`,
        "Content-Type": "application/json",
        "User-Agent": "portfolio-data-fetch-script",
      },
      body: JSON.stringify({ query, variables: { login: username } }),
    });
    if (!res.ok) {
      console.warn(`Contributions fetch failed: ${res.status} ${res.statusText}`);
      return null;
    }
    const json = (await res.json()) as {
      data?: {
        user?: {
          contributionsCollection?: {
            contributionCalendar?: {
              totalContributions: number;
              weeks: { contributionDays: GraphQLContributionDay[] }[];
            };
          };
        };
      };
    };
    const calendar = json.data?.user?.contributionsCollection?.contributionCalendar;
    if (!calendar) {
      console.warn("Contributions fetch returned no calendar.");
      return null;
    }
    const weeks: ContributionDay[][] = calendar.weeks.map((week) =>
      week.contributionDays.map((day) => ({
        date: day.date,
        count: day.contributionCount,
        level: CONTRIB_LEVELS[day.contributionLevel] ?? 0,
      }))
    );
    return { totalContributions: calendar.totalContributions, weeks };
  } catch (err) {
    console.warn(`Contributions fetch error: ${(err as Error).message}`);
    return null;
  }
}

async function main() {
  console.log(`Fetching public repos for ${GITHUB_USERNAME}...`);
  const allRepos = await fetchAllRepos(GITHUB_USERNAME);
  console.log(`Fetched ${allRepos.length} repos (forks included).`);

  const featuredRepos = allRepos.filter((repo) => repo.topics?.includes(FEATURED_TOPIC));
  console.log(`${featuredRepos.length} repos tagged "${FEATURED_TOPIC}".`);

  // Language breakdown across ALL public repos (forks included) -> skills + stats.
  const languageTotals: Record<string, number> = {};
  const allLanguageResults = await Promise.all(
    allRepos.map(async (repo) => ({
      repo,
      languages: await fetchLanguages(repo.full_name),
    }))
  );
  for (const { languages } of allLanguageResults) {
    mergeLanguageBytes(languageTotals, languages);
  }

  const reposByLanguage: Record<string, number> = {};
  for (const repo of allRepos) {
    if (!repo.language) continue;
    reposByLanguage[repo.language] = (reposByLanguage[repo.language] ?? 0) + 1;
  }

  // Per-project detail (languages + README) for pf-tagged repos only.
  const projects: FeaturedProject[] = await Promise.all(
    featuredRepos.map(async (repo) => {
      const [languages, readme] = await Promise.all([
        fetchLanguages(repo.full_name),
        fetchReadme(repo.full_name),
      ]);

      const project: FeaturedProject = {
        name: repo.name,
        fullName: repo.full_name,
        description: repo.description,
        primaryLanguage: repo.language,
        languages,
        readme,
        stars: repo.stargazers_count,
        lastUpdated: repo.pushed_at,
        repoUrl: repo.html_url,
        topics: repo.topics,
        homepage: repo.homepage,
      };
      return project;
    })
  );

  // Build-time preview capture — sequential to stay gentle on the screenshot
  // service. Each project gets a live-site screenshot or a GitHub OG fallback.
  for (const project of projects) {
    project.screenshot = await captureScreenshot(
      project.name,
      project.fullName,
      project.homepage ?? null
    );
    console.log(`  preview ${project.name}: ${project.screenshot ?? "none"}`);
  }

  const derivedSkills: SkillEntry[] = Object.entries(languageTotals)
    .filter(([, bytes]) => bytes >= MIN_SKILL_BYTES)
    .sort((a, b) => b[1] - a[1])
    .slice(0, MAX_DERIVED_SKILLS)
    .map(([name, bytesUsed]) => ({ name, source: "github", bytesUsed }));

  const manualSkills: SkillEntry[] = MANUAL_SKILLS.map((name) => ({
    name,
    source: "manual",
  }));

  const totalStars = featuredRepos.reduce((sum, repo) => sum + repo.stargazers_count, 0);

  const contributions = await fetchContributions(GITHUB_USERNAME);
  console.log(
    `Contributions: ${contributions ? `${contributions.totalContributions} in the last year` : "unavailable"}`
  );

  const data: PortfolioData = {
    generatedAt: new Date().toISOString(),
    username: GITHUB_USERNAME,
    projects,
    skills: {
      derived: derivedSkills,
      manual: manualSkills,
    },
    stats: {
      totalPublicRepos: allRepos.length,
      distinctLanguages: Object.keys(languageTotals).length,
      totalStars,
      reposByLanguage,
    },
    contributions,
  };

  const outputPath = path.join(process.cwd(), OUTPUT_RELATIVE_PATH);
  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, JSON.stringify(data, null, 2), "utf-8");

  console.log(`Wrote ${OUTPUT_RELATIVE_PATH}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
