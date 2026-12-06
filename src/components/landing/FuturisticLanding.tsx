"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { IDENTITY } from "@/config/identity.config";
import { ABOUT_BIO } from "@/config/about.config";
import { CONTACT_LINKS } from "@/config/contact.config";
import { EXPERIENCE } from "@/config/experience.config";
import { SKILL_CATEGORIES } from "@/config/skills.data";
import { getEnrichedProjects } from "@/lib/terminal/projects";
import { SocialIcon } from "@/components/identity/SocialIcon";
import { iconColor } from "@/components/terminal/SkillsGrid";
import type { FeaturedProject } from "@/types/portfolio";
import styles from "./FuturisticLanding.module.css";

const ROLES = ["Full-Stack Developer", "React + Node.js", "DSA in Java", "Building Hazri"];
const SECTIONS = ["about", "stack", "work", "journey", "contact"];

const projects = getEnrichedProjects();
const photo = IDENTITY.photos[IDENTITY.photos.length - 1].src;
const email = CONTACT_LINKS.find((l) => l.icon === "email");
const techCount = new Set(SKILL_CATEGORIES.flatMap((c) => c.skills.map((s) => s.name))).size;
const certs = EXPERIENCE.find((e) => e.role === "Certifications")?.points.length ?? 0;
const cgpa = EXPERIENCE[0]?.points[0]?.match(/[\d.]+/)?.[0] ?? "";

function reducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const GLYPHS = "!<>-_\/[]{}=+*^?#01ABCDEF";
const LOGS = [
  "[ OK ] hazri-student.vercel.app deployed",
  "$ git push origin main",
  "[ OK ] 4 projects compiled",
  "> npm run build — 0 errors",
  "[INFO] CGPA 8.31 loaded",
  "[ OK ] REST API online :4000",
  "$ java Solution.java — Accepted",
  "[ OK ] SQLite synced",
  "> learning MERN… 72%",
  "[INFO] open to internships",
];
const STREAMS = [6, 14, 27, 39, 52, 63, 71, 84, 93];
const LOGO_SKILLS = SKILL_CATEGORIES.flatMap((c) => c.skills).filter((s, i, a) => s.icon && a.findIndex((x) => x.name === s.name) === i);

/** Decodes text from random glyphs once it scrolls into view. */
function Scramble({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [out, setOut] = useState(text);
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      let f = 0;
      const run = () => {
        setOut(text.split("").map((ch, i) => (ch === " " || i < f / 2 ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join(""));
        if (f++ < text.length * 2) raf = requestAnimationFrame(run); else setOut(text);
      };
      raf = requestAnimationFrame(run);
    });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [text]);
  return <span ref={ref}>{out}</span>;
}

/** Fades children in once they scroll into view. */
function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setShown(true), io.disconnect()), { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className={`${styles.reveal} ${shown ? styles.in : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/** Cycles through ROLES with a typewriter effect. */
function Typed() {
  const [text, setText] = useState("");
  useEffect(() => {
    let w = 0, c = 0, del = false, t: ReturnType<typeof setTimeout>;
    if (reducedMotion()) {
      t = setTimeout(() => setText(ROLES[0]));
      return () => clearTimeout(t);
    }
    const tick = () => {
      const word = ROLES[w];
      setText(word.slice(0, c));
      if (!del && c === word.length) { del = true; t = setTimeout(tick, 1400); return; }
      if (del && c === 0) { del = false; w = (w + 1) % ROLES.length; }
      c += del ? -1 : 1;
      t = setTimeout(tick, del ? 40 : 85);
    };
    t = setTimeout(tick, 300);
    return () => clearTimeout(t);
  }, []);
  return <>{text}<span className={styles.caret} /></>;
}

/** Rotating wireframe globe of points, tilted by the cursor. */
function Globe() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const N = 520;
    const pts = Array.from({ length: N }, (_, i) => {
      const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963; // golden angle
      return [Math.cos(th) * r, y, Math.sin(th) * r];
    });
    let rot = 0, tiltX = 0.35, targetTilt = 0.35, raf = 0;
    const onMove = (e: PointerEvent) => { targetTilt = 0.15 + (e.clientY / innerHeight) * 0.5; };
    addEventListener("pointermove", onMove);
    const draw = () => {
      const dpr = devicePixelRatio || 1, S = cv.clientWidth * dpr;
      if (cv.width !== S) { cv.width = S; cv.height = S; }
      ctx.clearRect(0, 0, S, S);
      const R = S * 0.42, cx = S / 2, cy = S / 2;
      tiltX += (targetTilt - tiltX) * 0.05;
      const cr = Math.cos(rot), sr = Math.sin(rot), ct = Math.cos(tiltX), st = Math.sin(tiltX);
      for (const [x, y, z] of pts) {
        const x1 = x * cr - z * sr, z1 = x * sr + z * cr;
        const y2 = y * ct - z1 * st, z2 = y * st + z1 * ct;
        const a = (z2 + 1.2) / 2.2;
        ctx.fillStyle = z2 > 0 ? `rgba(34,211,238,${a})` : `rgba(167,139,250,${a * 0.45})`;
        const s = (z2 > 0 ? 2 : 1.3) * dpr;
        ctx.fillRect(cx + x1 * R, cy + y2 * R, s, s);
      }
      ctx.strokeStyle = "rgba(34,211,238,.25)";
      ctx.lineWidth = dpr;
      ctx.beginPath(); ctx.ellipse(cx, cy, R * 1.18, R * 0.32, -0.35, 0, Math.PI * 2); ctx.stroke();
      rot += 0.004;
      if (!reducedMotion()) raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); removeEventListener("pointermove", onMove); };
  }, []);
  return <canvas ref={ref} className={styles.globe} aria-hidden="true" />;
}

/** Counts up to a number when it scrolls into view. */
function Count({ to, dec = 0, suffix = "" }: { to: number; dec?: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [v, setV] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (t: number) => {
        const p = Math.min((t - t0) / 1300, 1);
        setV(to * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
    io.observe(el);
    return () => io.disconnect();
  }, [to]);
  return <span ref={ref}>{v.toFixed(dec)}{v === to ? suffix : ""}</span>;
}

function ProjectCard({ p, feature }: { p: FeaturedProject; feature: boolean }) {
  const shot = p.gallery?.[0] ?? p.screenshot;
  const stack = Object.entries(p.languages).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([l]) => l);
  return (
    <article
      className={`${styles.card} ${feature ? styles.feature : ""}`}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        e.currentTarget.style.setProperty("--cx", `${e.clientX - r.left}px`);
        e.currentTarget.style.setProperty("--cy", `${e.clientY - r.top}px`);
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        e.currentTarget.style.transform = `perspective(900px) rotateX(${-y * 6}deg) rotateY(${x * 6}deg) translateY(-4px)`;
      }}
      onPointerLeave={(e) => { e.currentTarget.style.transform = ""; }}
    >
      <div className={styles.cardTop}>
        <span className={styles.badge}>{p.homepage ? "● LIVE" : "PROJECT"}</span>
        <span className={styles.when}>{p.period ?? new Date(p.lastUpdated).getFullYear()}</span>
      </div>
      <h3>{p.name}</h3>
      <p>{p.description ?? "No description provided."}</p>
      {shot && (
        // eslint-disable-next-line @next/next/no-img-element
        <div className={styles.shot}><img src={shot} alt={`${p.name} preview`} /></div>
      )}
      <div className={styles.stack}>{stack.map((s) => <span key={s}>{s}</span>)}</div>
      {(p.homepage || p.repoUrl) && (
        <div className={styles.actions}>
          {p.homepage && <a className={`${styles.btn} ${styles.primary}`} href={p.homepage} target="_blank" rel="noopener noreferrer">Live demo ↗</a>}
          {p.repoUrl && <a className={styles.btn} href={p.repoUrl} target="_blank" rel="noopener noreferrer">Source</a>}
        </div>
      )}
    </article>
  );
}

function Heading({ index, label, children }: { index: string; label: string; children: ReactNode }) {
  return (
    <Reveal>
      <div className={styles.eyebrow}><span>[{index}]</span> <Scramble text={label} /></div>
      <h2 className={styles.h2}>{children}</h2>
    </Reveal>
  );
}

export function FuturisticLanding({ onOpenTerminal }: { onOpenTerminal: () => void }) {
  const pageRef = useRef<HTMLDivElement>(null);
  const progRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [booted, setBooted] = useState(false);

  // trailing cursor ring (eases toward the pointer every frame)
  useEffect(() => {
    if (reducedMotion() || matchMedia("(hover: none)").matches) return;
    let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, raf = 0;
    const move = (e: PointerEvent) => { tx = e.clientX; ty = e.clientY; };
    const loop = () => {
      x += (tx - x) * 0.16; y += (ty - y) * 0.16;
      if (ringRef.current) ringRef.current.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    };
    addEventListener("pointermove", move);
    raf = requestAnimationFrame(loop);
    return () => { removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, []);
  const [time, setTime] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setBooted(true), reducedMotion() ? 0 : 1300);
    const clock = setInterval(() => setTime(new Date().toLocaleTimeString("en-IN", { hour12: false, timeZone: "Asia/Kolkata" })), 1000);
    return () => { clearTimeout(t); clearInterval(clock); };
  }, []);

  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  return (
    <div
      ref={pageRef}
      className={styles.page}
      onScroll={(e) => {
        const el = e.currentTarget;
        if (progRef.current) progRef.current.style.transform = `scaleX(${el.scrollTop / (el.scrollHeight - el.clientHeight || 1)})`;
      }}
      onPointerMove={(e) => {
        pageRef.current?.style.setProperty("--mx", `${e.clientX}px`);
        pageRef.current?.style.setProperty("--my", `${e.clientY}px`);
      }}
    >
      <div className={`${styles.boot} ${booted ? styles.bootDone : ""}`} aria-hidden="true">
        <div className={styles.bootBox}>
          <div className={styles.bootLogo}>NS<span>_</span></div>
          <div className={styles.bar}><i /></div>
          <code>&gt; establishing secure link… ok</code>
        </div>
      </div>

      <div ref={progRef} className={styles.progress} aria-hidden="true" />
      <div ref={ringRef} className={styles.ring} aria-hidden="true" />
      <div className={styles.streams} aria-hidden="true">
        {STREAMS.map((left, i) => <i key={left} style={{ left: `${left}%`, animationDelay: `${-i * 1.3}s`, animationDuration: `${6 + (i % 4) * 2}s` }} />)}
      </div>
      <div className={styles.bgGrid} aria-hidden="true" />
      <div className={styles.spot} aria-hidden="true" />
      <div className={styles.scan} aria-hidden="true" />

      <nav className={styles.nav}>
        <button className={styles.logo} onClick={() => go("top")}>NS<span>.</span>dev</button>
        <div className={styles.links}>
          {SECTIONS.map((s) => <button key={s} onClick={() => go(s)}>{s}</button>)}
        </div>
        <div className={styles.navRight}>
          <span className={styles.clock}>IST {time}</span>
          <button className={`${styles.btn} ${styles.primary}`} onClick={onOpenTerminal}>&gt;_ terminal</button>
        </div>
      </nav>

      <main className={styles.main}>
        {/* HERO */}
        <section id="top" className={styles.hero}>
          <Reveal>
            <span className={styles.pill}><span className={styles.dot} />SYSTEM ONLINE · open to internships</span>
            <h1 className={styles.h1}>
              <span className={styles.hello}>Hi, I&apos;m</span>
              <span className={styles.name} data-text={IDENTITY.name}>{IDENTITY.name}</span>
            </h1>
            <div className={styles.typed}>&gt; <Typed /></div>
            <p className={styles.lead}>{IDENTITY.title}. {IDENTITY.tagline}</p>
            <div className={styles.cta}>
              <button className={`${styles.btn} ${styles.primary}`} onClick={() => go("work")}>View projects →</button>
              <a className={styles.btn} href="/resume.pdf" target="_blank" rel="noopener noreferrer">Download résumé</a>
            </div>
            <div className={styles.socials}>
              {CONTACT_LINKS.map((l) => (
                <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" aria-label={l.label} title={l.label}>
                  <SocialIcon name={l.icon} size={19} />
                </a>
              ))}
            </div>
          </Reveal>

          <Reveal delay={150} className={styles.heroRight}>
            <div className={styles.orbit}>
              <Globe />
              <div className={styles.hudRing} />
              <div className={`${styles.hudRing} ${styles.hudRing2}`} />
              <div className={styles.avatar}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo} alt={IDENTITY.name} />
              </div>
              <span className={`${styles.chip} ${styles.c1}`}>⚛ React</span>
              <span className={`${styles.chip} ${styles.c2}`}>⬢ Node.js</span>
              <span className={`${styles.chip} ${styles.c3}`}>☕ Java</span>
            </div>
          </Reveal>
        </section>

        {/* HUD STATS */}
        <Reveal>
          <div className={styles.hud}>
            <div><b><Count to={projects.length} /></b><small>projects shipped</small></div>
            <div><b><Count to={Number(cgpa) || 0} dec={2} /></b><small>CGPA · SRM</small></div>
            <div><b><Count to={certs} /></b><small>certifications</small></div>
            <div><b><Count to={techCount} suffix="+" /></b><small>technologies</small></div>
          </div>
        </Reveal>

        <div className={styles.ticker} aria-hidden="true">
          <div className={styles.tickerTrack}>
            {[...LOGS, ...LOGS].map((l, i) => <span key={i}>{l}</span>)}
          </div>
        </div>

        {/* ABOUT + CODE WINDOW */}
        <section id="about" className={styles.section}>
          <Heading index="01" label="about.ts">Engineer in progress, <em>builder by default.</em></Heading>
          <div className={styles.aboutGrid}>
            <Reveal className={styles.panel}>
              {ABOUT_BIO.map((para) => <p key={para}>{para}</p>)}
            </Reveal>
            <Reveal delay={120} className={styles.code}>
              <div className={styles.codeBar}><i /><i /><i /><span>naman.ts</span></div>
              <pre>
                {[
                  <><span className={styles.k}>const</span> naman = {"{"}</>,
                  <>  role: <span className={styles.s}>&quot;Full-Stack Developer&quot;</span>,</>,
                  <>  education: <span className={styles.s}>&quot;B.Tech CSE @ SRM&quot;</span>,</>,
                  <>  cgpa: <span className={styles.n}>{cgpa}</span>,</>,
                  <>  stack: [<span className={styles.s}>&quot;React&quot;</span>, <span className={styles.s}>&quot;TypeScript&quot;</span>, <span className={styles.s}>&quot;Node.js&quot;</span>],</>,
                  <>  practising: <span className={styles.s}>&quot;DSA in Java&quot;</span>,</>,
                  <>  shipping: <span className={styles.s}>&quot;Hazri&quot;</span>,</>,
                  <>  openToWork: <span className={styles.n}>true</span>,</>,
                  <>{"};"}<span className={styles.caret} /></>,
                ].map((line, i) => (
                  <span key={i} className={styles.codeLine} style={{ animationDelay: `${300 + i * 260}ms` }}>
                    <span className={styles.ln}>{i + 1}</span>{line}
                  </span>
                ))}
              </pre>
            </Reveal>
          </div>
        </section>

        {/* STACK */}
        <section id="stack" className={styles.section}>
          <Heading index="02" label="stack.json">The tools I <em>ship</em> with.</Heading>
          <div className={styles.logoRail} aria-hidden="true">
            <div className={styles.logoTrack}>
              {[...LOGO_SKILLS, ...LOGO_SKILLS].map((sk, i) => (
                <span key={i} className={styles.logoItem}>
                  <svg viewBox="0 0 24 24" width="26" height="26" fill={iconColor(sk.icon!.hex)}><path d={sk.icon!.path} /></svg>
                  {sk.name}
                </span>
              ))}
            </div>
          </div>
          <div className={styles.stackGrid}>
            {SKILL_CATEGORIES.map((cat, i) => (
              <Reveal key={cat.title} delay={i * 70} className={styles.panel}>
                <h4 className={styles.catTitle}>{cat.title}</h4>
                <div className={styles.skillList}>
                  {cat.skills.map((s) => (
                    <span key={s.name} className={styles.skill}>
                      {s.icon ? (
                        <svg viewBox="0 0 24 24" width="15" height="15" fill={iconColor(s.icon.hex)} aria-hidden="true"><path d={s.icon.path} /></svg>
                      ) : <span className={styles.glyph}>{"</>"}</span>}
                      {s.name}
                    </span>
                  ))}
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* WORK */}
        <section id="work" className={styles.section}>
          <Heading index="03" label="projects/">Things I&apos;ve <em>built.</em></Heading>
          <div className={styles.bento}>
            {projects.map((p, i) => (
              <Reveal key={p.fullName} delay={i * 80} className={i === 0 ? styles.featureWrap : ""}>
                <ProjectCard p={p} feature={i === 0} />
              </Reveal>
            ))}
          </div>
        </section>

        {/* JOURNEY */}
        <section id="journey" className={styles.section}>
          <Heading index="04" label="journey.log">The road <em>so far.</em></Heading>
          <div className={styles.timeline}>
            {EXPERIENCE.map((e, i) => (
              <Reveal key={`${e.org}-${e.role}`} delay={i * 80} className={`${styles.panel} ${styles.tl}`}>
                <div className={styles.tlHead}><h4>{e.role}</h4><span>{e.period}</span></div>
                <div className={styles.org}>{e.org}</div>
                <ul>{e.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
              </Reveal>
            ))}
          </div>
        </section>

        {/* CONTACT */}
        <section id="contact" className={styles.section}>
          <Reveal className={`${styles.panel} ${styles.contact}`}>
            <div className={styles.eyebrow}><span>[05]</span> contact.sh</div>
            <h2 className={styles.big}>Let&apos;s build <em>something real.</em></h2>
            <p>Open to internships, hackathon teams and interesting projects.</p>
            <div className={styles.cta}>
              {email && <a className={`${styles.btn} ${styles.primary}`} href={email.href}>{email.href.replace("mailto:", "")}</a>}
              <button className={styles.btn} onClick={onOpenTerminal}>Try terminal mode &gt;_</button>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className={styles.footer}>© {new Date().getFullYear()} {IDENTITY.name} · built with Next.js · <span>v2.0</span></footer>
    </div>
  );
}
