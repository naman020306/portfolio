"use client";

import type { SimpleIcon } from "simple-icons";
import { SKILL_CATEGORIES, type Skill } from "@/config/skills.data";
import { projectsForSkill } from "@/lib/terminal/projects";
import { useTerminal } from "./TerminalContext";
import styles from "./SkillsGrid.module.css";

// Use the brand color, unless it's too dark to read on the near-black tile
// (Next.js, Vercel, GitHub, Django…), in which case fall back to light ink.
export function iconColor(hex: string): string {
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.28 ? "#e5e5e5" : `#${hex}`;
}

function BrandIcon({ icon }: { icon: SimpleIcon }) {
  return (
    <svg role="img" viewBox="0 0 24 24" width="14" height="14" fill={iconColor(icon.hex)} aria-hidden="true">
      <path d={icon.path} />
    </svg>
  );
}

function GenericIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      fill="none"
      stroke="#4ade80"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="8 6 3 12 8 18" />
      <polyline points="16 6 21 12 16 18" />
    </svg>
  );
}

function SkillPill({ skill, order }: { skill: Skill; order: number }) {
  const terminal = useTerminal();
  const style = { animationDelay: `${order * 30}ms` };
  const icon = (
    <span className={styles.pillIcon}>{skill.icon ? <BrandIcon icon={skill.icon} /> : <GenericIcon />}</span>
  );

  // Clickable only when the skill resolves to at least one project.
  const matches = terminal ? projectsForSkill(skill.name) : [];
  if (matches.length === 0) {
    return (
      <span className={styles.pill} style={style}>
        {icon}
        {skill.name}
      </span>
    );
  }

  return (
    <button
      type="button"
      className={`${styles.pill} ${styles.pillLink}`}
      style={style}
      onClick={() =>
        terminal!.showProjects({
          echo: `projects --skill ${skill.name}`,
          title: `~/projects · ${skill.name}`,
          projects: matches,
        })
      }
      title={`Show ${matches.length} project${matches.length === 1 ? "" : "s"} using ${skill.name}`}
    >
      {icon}
      {skill.name}
    </button>
  );
}

export function SkillsGrid() {
  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>~/skills</div>
      <div className={styles.categories}>
        {(() => {
          let order = 0; // running index across all categories -> one continuous cascade
          return SKILL_CATEGORIES.map((category) => (
            <section key={category.title} className={styles.category}>
              <h3 className={styles.categoryTitle}>{category.title}</h3>
              <div className={styles.pills}>
                {category.skills.map((skill) => (
                  <SkillPill key={skill.name} skill={skill} order={order++} />
                ))}
              </div>
            </section>
          ));
        })()}
      </div>
    </div>
  );
}
