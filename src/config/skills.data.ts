/**
 * Hand-curated, categorized skills shown by the `skills` command, each paired
 * with its brand logo (via simple-icons). Edit directly — add a skill by giving
 * a name and, when simple-icons has the brand, its `si…` icon; omit `icon` to
 * fall back to a generic glyph. Derived from Naman's resume and projects (incl. Hazri).
 *
 * (The GitHub-derived language list still powers `stats`; this is the curated
 * display so categories and logos stay clean instead of raw repo languages.)
 */
import {
  siPython,
  siJavascript,
  siReact,
  siTailwindcss,
  siSupabase,
  siGit,
  siGithub,
  siTypescript,
  siNodedotjs,
  siSqlite,
  siVite,
  siReactrouter,
  siDjango,
  siFastapi,
  siPostgresql,
  siMediapipe,
  siGooglegemini,
  siFramer,
  type SimpleIcon,
} from "simple-icons";

export interface Skill {
  name: string;
  icon?: SimpleIcon; // omitted -> generic glyph (no brand logo in simple-icons)
}

export interface SkillCategory {
  title: string;
  skills: Skill[];
}

/**
 * Maps a skill (by display name) to the project language/platform tokens it
 * should resolve to when clicked in `skills`. This lets related skills fold into
 * a parent and lets framework skills GitHub reports only as a base language
 * ("React" -> JS/TS) still find their projects.
 *
 * A skill matches a project when any of its tokens is either a language key in
 * the repo (e.g. "Python") or the repo's inferred platform (e.g. "web").
 * Skills with no entry fall back to matching on their own name; those that
 * resolve to zero projects render as plain, non-clickable pills.
 */
export const SKILL_ALIASES: Record<string, string[]> = {
  Java: ["Java"],
  Python: ["Python"],
  JavaScript: ["JavaScript"],
  HTML: ["HTML"],
  CSS: ["CSS"],
  React: ["React", "JavaScript", "TypeScript"],
  "Tailwind CSS": ["Tailwind CSS", "CSS"],
  MySQL: ["MySQL"],
  TypeScript: ["TypeScript"],
  "Node.js": ["Node.js"],
  SQLite: ["SQLite"],
  Vite: ["Vite"],
  Recharts: ["Recharts"],
  "Tesseract.js (OCR)": ["Tesseract.js"],
};

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    title: "Programming",
    skills: [
      { name: "Java" },
      { name: "Python", icon: siPython },
      { name: "JavaScript", icon: siJavascript },
      { name: "TypeScript", icon: siTypescript },
    ],
  },
  {
    title: "Frontend",
    skills: [
      { name: "HTML" },
      { name: "CSS" },
      { name: "Tailwind CSS", icon: siTailwindcss },
      { name: "React", icon: siReact },
      { name: "React Router", icon: siReactrouter },
      { name: "Vite", icon: siVite },
      { name: "Recharts" },
      { name: "Framer Motion", icon: siFramer },
    ],
  },
  {
    title: "Backend & Databases",
    skills: [
      { name: "Node.js", icon: siNodedotjs },
      { name: "Python", icon: siPython },
      { name: "REST APIs" },
      { name: "Django", icon: siDjango },
      { name: "FastAPI", icon: siFastapi },
      { name: "Supabase", icon: siSupabase },
      { name: "MySQL" },
      { name: "SQLite", icon: siSqlite },
      { name: "PostgreSQL", icon: siPostgresql },
    ],
  },
  {
    title: "AI / ML",
    skills: [
      { name: "MediaPipe", icon: siMediapipe },
      { name: "Gemini API", icon: siGooglegemini },
      { name: "Groq (Llama)" },
    ],
  },
  {
    title: "Concepts",
    skills: [{ name: "OOP" }, { name: "Problem Solving" }],
  },
  {
    title: "Tools",
    skills: [
      { name: "VS Code" },
      { name: "Git", icon: siGit },
      { name: "GitHub", icon: siGithub },
      { name: "Eclipse" },
      { name: "Tesseract.js (OCR)" },
    ],
  },
  {
    title: "Spoken Languages",
    skills: [{ name: "Hindi (native)" }, { name: "English" }],
  },
];
