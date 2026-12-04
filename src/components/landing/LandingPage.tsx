"use client";

import type { ReactNode } from "react";
import { IDENTITY } from "@/config/identity.config";
import { ABOUT_BIO } from "@/config/about.config";
import { CONTACT_LINKS } from "@/config/contact.config";
import { EXPERIENCE } from "@/config/experience.config";
import { getEnrichedProjects } from "@/lib/terminal/projects";
import { ContributionGraph } from "@/components/identity/ContributionGraph";
import { SocialIcon } from "@/components/identity/SocialIcon";
import { SkillsGrid } from "@/components/terminal/SkillsGrid";
import { ProjectsGrid } from "@/components/terminal/ProjectsGrid";
import { MatrixRain } from "@/components/effects/MatrixRain";
import styles from "./LandingPage.module.css";

const SECTIONS = [
  { id: "intro", label: "Intro" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "experience", label: "Education" },
  { id: "contact", label: "Contact" },
];

function Section({ id, cmd, heading, sub, children }: {
  id: string;
  cmd: string;
  heading?: string;
  sub?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={styles.section}>
      <p className={styles.prompt}>
        <span className={styles.promptUser}>naman@portfolio</span>
        <span className={styles.promptDir}>:~$</span> {cmd}
      </p>
      {heading && <h2 className={styles.heading}>&gt; {heading}</h2>}
      {sub && <p className={styles.sub}>{sub}</p>}
      {children}
    </section>
  );
}

export function LandingPage({ onOpenTerminal }: { onOpenTerminal: () => void }) {
  const email = CONTACT_LINKS.find((l) => l.icon === "email");

  return (
    <div className={styles.page}>
      <div className={styles.rain} aria-hidden="true">
        <MatrixRain />
      </div>
      <nav className={styles.nav}>
        <span className={styles.logo}>~/{IDENTITY.name.toLowerCase()}</span>
        <ul className={styles.navLinks}>
          {SECTIONS.map((s) => (
            <li key={s.id}>
              <button type="button" onClick={() => document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth" })}>
                {s.label}
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className={styles.terminalBtn} onClick={onOpenTerminal}>
          &gt;_ terminal
        </button>
      </nav>

      <main className={styles.main}>
        <Section id="intro" cmd="whoami">
          {IDENTITY.hasPhoto && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className={styles.avatar} src={IDENTITY.photos[IDENTITY.photos.length - 1].src} alt={IDENTITY.name} />
          )}
          <h1 className={styles.title}>
            Hi, I&apos;m {IDENTITY.name}<span className={styles.cursor} aria-hidden="true">_</span>
          </h1>
          <p className={styles.lead}>{IDENTITY.title}</p>
          {ABOUT_BIO.map((para) => (
            <p key={para} className={styles.body}>{para}</p>
          ))}
          <ContributionGraph />
        </Section>

        <Section id="skills" cmd="cat skills" heading="My Toolkit" sub="The languages, frameworks, and tools I build with.">
          <SkillsGrid />
        </Section>

        <Section id="projects" cmd="ls ~/projects" heading="Things I've Built">
          <ProjectsGrid projects={getEnrichedProjects()} />
        </Section>

        <Section id="experience" cmd="cat education.log" heading="Education & Certifications">
          {EXPERIENCE.map((e) => (
            <article key={`${e.org}-${e.role}`} className={styles.card}>
              <div className={styles.cardHead}>
                <div>
                  <h3 className={styles.cardTitle}>{e.role}</h3>
                  <p className={styles.cardOrg}>{e.org}</p>
                </div>
                <span className={styles.period}>{e.period}</span>
              </div>
              <ul className={styles.points}>
                {e.points.map((p) => <li key={p}>{p}</li>)}
              </ul>
            </article>
          ))}
        </Section>

        <Section id="contact" cmd="./contact.sh" heading="Get in Touch" sub="Reach out for internships, collaborations, or just a chat.">
          <div className={`${styles.card} ${styles.contact}`}>
            <div className={styles.socials}>
              {CONTACT_LINKS.map((l) => (
                <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" aria-label={l.label} title={l.label}>
                  <SocialIcon name={l.icon} size={20} />
                </a>
              ))}
            </div>
            {email && (
              <a className={styles.email} href={email.href}>
                {email.href.replace("mailto:", "")}
              </a>
            )}
          </div>
        </Section>
      </main>
    </div>
  );
}
