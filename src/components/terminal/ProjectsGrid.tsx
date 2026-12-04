"use client";

import { useMemo, useState } from "react";
import { siGithub } from "simple-icons";
import type { FeaturedProject, ProjectPlatform } from "@/types/portfolio";
import { ProjectGallery } from "./ProjectGallery";
import styles from "./ProjectsGrid.module.css";

const PAGE_SIZE = 2;

// Tab order + display labels. "all" is prepended; only platforms actually
// present get a tab, so this list stays automatic as project types are added.
const PLATFORM_ORDER: ProjectPlatform[] = ["ios", "macos", "android", "web", "other"];
const PLATFORM_LABEL: Record<ProjectPlatform, string> = {
  ios: "iOS",
  macos: "macOS",
  android: "Android",
  web: "Web",
  other: "Other",
};

function topLanguages(p: FeaturedProject, max = 5): string[] {
  return Object.entries(p.languages)
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([lang]) => lang);
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

// Prefer dropped-in app screenshots; fall back to the single build-time site
// shot; empty means the striped text placeholder.
function previewImages(p: FeaturedProject): string[] {
  if (p.gallery && p.gallery.length > 0) return p.gallery;
  return p.screenshot ? [p.screenshot] : [];
}

function GithubIcon() {
  return (
    <svg role="img" viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true">
      <path d={siGithub.path} />
    </svg>
  );
}

function ProjectPreview({ project }: { project: FeaturedProject }) {
  const images = previewImages(project);
  // Dropped-in app screenshots are shown in full (contain). Phone apps get a
  // tall frame; macOS apps keep the landscape frame. Site/OG-card previews fill.
  const hasGallery = Boolean(project.gallery && project.gallery.length > 0);
  const isPhoneGallery = hasGallery && project.platform !== "macos";
  // Hand-picked thumbnails (public/thumbnails/) can be any shape — never crop them.
  const showWhole = hasGallery || Boolean(project.screenshot?.startsWith("/thumbnails/"));
  // The whole preview links to the live site when there is one, else the repo;
  // a hand-written project with neither renders as a plain, unlinked frame.
  const href = project.homepage || project.repoUrl;
  const frameClass = isPhoneGallery ? styles.previewPortrait : styles.preview;

  const content =
    images.length > 0 ? (
        <ProjectGallery
          images={images}
          alt={`${project.name} preview`}
          objectFit={showWhole ? "contain" : "cover"}
          sizes="(max-width: 520px) 100vw, 40vw"
        />
    ) : (
      <div className={styles.previewFallback} aria-hidden="true">
        <span>{project.name}</span>
      </div>
    );

  if (!href) return <div className={frameClass}>{content}</div>;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={frameClass}
      aria-label={`Open ${project.name}`}
    >
      {content}
    </a>
  );
}

function ProjectCard({ project, index }: { project: FeaturedProject; index: number }) {
  const langs = topLanguages(project);

  return (
    <article className={styles.card} style={{ animationDelay: `${index * 90}ms` }}>
      <ProjectPreview project={project} />

      <div className={styles.info}>
        <h3 className={styles.title}>{project.name}</h3>
        <p className={styles.description}>{project.description ?? "No description provided."}</p>

        {langs.length > 0 && (
          <div className={styles.pillRow}>
            {langs.map((lang) => (
              <span key={lang} className={styles.pill}>
                {lang}
              </span>
            ))}
          </div>
        )}

        <div className={styles.meta}>
          {project.period ?? `★ ${project.stars} · updated ${formatDate(project.lastUpdated)}`}
        </div>

        {(project.homepage || project.repoUrl) && (
          <div className={styles.actions}>
            {project.homepage && (
              <a
                href={project.homepage}
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.btn} ${styles.btnPrimary}`}
              >
                Visit Live Site ↗
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`${styles.btn} ${styles.iconBtn}`}
                aria-label="View source on GitHub"
                title="View source on GitHub"
              >
                <GithubIcon />
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}

type Filter = "all" | ProjectPlatform;

export function ProjectsGrid({ projects, title }: { projects: FeaturedProject[]; title?: string }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [page, setPage] = useState(0);

  // Tabs for whatever platforms are present — only worth showing with >1 platform.
  const presentPlatforms = useMemo(() => {
    const set = new Set(projects.map((p) => p.platform).filter((p): p is ProjectPlatform => Boolean(p)));
    return PLATFORM_ORDER.filter((p) => set.has(p));
  }, [projects]);
  const showTabs = presentPlatforms.length > 1;

  const filtered = filter === "all" ? projects : projects.filter((p) => p.platform === filter);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const start = page * PAGE_SIZE;
  const visible = filtered.slice(start, start + PAGE_SIZE);

  function changeFilter(next: Filter) {
    setFilter(next);
    setPage(0); // avoid landing on an out-of-range page after the set shrinks
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <span>{title ?? "~/projects"}</span>
        <span className={styles.headerCount}>
          {filtered.length} {filtered.length === 1 ? "repo" : "repos"}
        </span>
      </div>

      {showTabs && (
        <div className={styles.tabs} role="tablist" aria-label="Filter projects by platform">
          {(["all", ...presentPlatforms] as Filter[]).map((f) => (
            <button
              key={f}
              type="button"
              role="tab"
              aria-selected={filter === f}
              className={`${styles.tab} ${filter === f ? styles.tabActive : ""}`}
              onClick={() => changeFilter(f)}
            >
              {f === "all" ? "all" : PLATFORM_LABEL[f]}
            </button>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <p className={styles.emptyState}>No projects here yet.</p>
      ) : (
        <>
          <div className={`${styles.grid} ${visible.length === 1 ? styles.gridSingle : ""}`}>
            {visible.map((p, i) => (
              <ProjectCard key={p.fullName} project={p} index={i} />
            ))}
          </div>

          {filtered.length > PAGE_SIZE && (
            <div className={styles.paginationRow}>
              <button
                type="button"
                className={styles.pageButton}
                disabled={page === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
              >
                ‹ prev
              </button>
              <span>
                Page {page + 1} of {totalPages} · showing {start + 1}-{Math.min(start + PAGE_SIZE, filtered.length)} of{" "}
                {filtered.length}
              </span>
              <button
                type="button"
                className={styles.pageButton}
                disabled={page >= totalPages - 1}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              >
                next ›
              </button>
            </div>
          )}

          <p className={styles.hint}>Run &apos;projects &lt;name&gt;&apos; for a closer look.</p>
        </>
      )}
    </div>
  );
}
