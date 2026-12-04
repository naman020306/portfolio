/**
 * Hand-curated, categorized skills shown by the `skills` command, each paired
 * with its brand logo (via simple-icons). Edit directly — add a skill by giving
 * a name and, when simple-icons has the brand, its `si…` icon; omit `icon` to
 * fall back to a generic glyph. Derived from Naman's resume.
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
};

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    title: "Programming",
    skills: [
      { name: "Java" },
      { name: "Python", icon: siPython },
      { name: "JavaScript", icon: siJavascript },
    ],
  },
  {
    title: "Frontend",
    skills: [
      { name: "HTML" },
      { name: "CSS" },
      { name: "Tailwind CSS", icon: siTailwindcss },
      { name: "React", icon: siReact },
    ],
  },
  {
    title: "Backend & Databases",
    skills: [
      { name: "Python", icon: siPython },
      { name: "Supabase", icon: siSupabase },
      { name: "MySQL" },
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
    ],
  },
  {
    title: "Spoken Languages",
    skills: [{ name: "Hindi (native)" }, { name: "English" }],
  },
];
