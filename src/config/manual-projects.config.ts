/**
 * Hand-written projects, taken from Naman's resume. Edit directly.
 *
 * These fill in for projects that aren't public, `pf`-tagged GitHub repos yet.
 * Once a repo with the same name (case-insensitive) is tagged `pf`, the
 * GitHub-fetched version replaces the entry here automatically — then delete it.
 *
 * `languages` is the tech stack in display order (higher number = listed
 * first); the keys also make the matching skill pills in `skills` clickable.
 * Set `repoUrl` / `homepage` when the code or a live demo is public. To add
 * screenshots, drop images into public/projects/<name>/1.png, 2.png, ...
 */
import type { FeaturedProject } from "@/types/portfolio";

export const MANUAL_PROJECTS: FeaturedProject[] = [
  {
    name: "SplitEase",
    fullName: "manual/SplitEase",
    description:
      "College expense splitter with dashboards for group, overall, and personal expenses, income, and loans; UPI-based settlement for peer-to-peer payments; and reminders for pending debts.",
    primaryLanguage: "React",
    languages: { React: 4, "Tailwind CSS": 3, Python: 2, MySQL: 1 },
    readme: null,
    stars: 0,
    lastUpdated: "2026-01-31",
    period: "Dec 2025 – Jan 2026",
    repoUrl: null,
    homepage: null,
    topics: [],
    platform: "web",
  },
  {
    name: "ParkEzy",
    fullName: "manual/ParkEzy",
    description:
      "Digital parking management system with real-time vehicle entry/exit tracking, a super-admin dashboard, Supabase authentication and realtime database, and a host mode for listing unused parking spaces.",
    primaryLanguage: "React",
    languages: { React: 4, Python: 3, Supabase: 2, HTML: 1 },
    readme: null,
    stars: 0,
    lastUpdated: "2026-03-31",
    period: "Feb 2026 – Mar 2026",
    repoUrl: null,
    homepage: null,
    topics: [],
    platform: "web",
  },
  {
    name: "FacuTrack",
    fullName: "manual/FacuTrack",
    description:
      "Secure faculty management system with faculty records, performance evaluation, report generation, and a login system, backed by a MySQL database.",
    primaryLanguage: "PHP",
    languages: { HTML: 5, CSS: 4, JavaScript: 3, PHP: 2, MySQL: 1 },
    readme: null,
    stars: 0,
    lastUpdated: "2026-05-31",
    period: "May 2026",
    repoUrl: null,
    homepage: null,
    topics: [],
    platform: "web",
  },
];
