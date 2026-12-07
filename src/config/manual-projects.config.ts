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
    // Public repo, but not `pf`-tagged yet. Once it is, the GitHub version
    // takes over (and still uses public/thumbnails/Hazri.png as its preview).
    name: "Hazri",
    fullName: "naman020306/Hazri",
    description:
      "Smart attendance platform for colleges: hour-wise attendance, a 75% planner showing how many classes you can skip or must attend, internal marks with an SGPA predictor, proxy-proof QR attendance (rotating QR, geofence and device binding), faculty analytics, and timetable import from a photo via OCR. Separate student, faculty, and admin sign-in.",
    primaryLanguage: "TypeScript",
    languages: { React: 8, TypeScript: 7, "Node.js": 6, SQLite: 5, "Tailwind CSS": 4, Vite: 3, Recharts: 2, "Tesseract.js": 1 },
    readme: null,
    stars: 0,
    lastUpdated: "2026-12-05",
    period: "Dec 2026",
    repoUrl: "https://github.com/naman020306/Hazri",
    homepage: "https://hazri-student.vercel.app",
    screenshot: "/thumbnails/Hazri.png",
    topics: [],
    platform: "web",
  },
  {
    // shortcut: repo is "Arize-" but shown as "Arize"; if it gets the `pf` tag, rename the repo
    // to "Arize" (or set name to "Arize-") so the GitHub version replaces this one.
    name: "Arize",
    fullName: "naman020306/Arize-",
    description:
      "Free AI fitness coach: counts reps and checks posture through the webcam with in-browser pose detection (MediaPipe), an AI trainer chat (Groq Llama with Gemini fallback), calorie and macro estimates from a food name or photo, plus a dashboard with streaks, sleep logs and progress photos. Ships as a web app and an Android APK.",
    primaryLanguage: "JavaScript",
    languages: { React: 8, Python: 7, Django: 6, FastAPI: 5, MediaPipe: 4, PostgreSQL: 3, Vite: 2, "Framer Motion": 1 },
    readme: null,
    stars: 0,
    lastUpdated: "2026-12-07",
    period: "Dec 2026",
    repoUrl: "https://github.com/naman020306/Arize-",
    homepage: "https://arize-tawny.vercel.app",
    screenshot: "/thumbnails/Arize.jpg",
    topics: [],
    platform: "web",
  },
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
