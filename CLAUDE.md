# Project: Terminal Portfolio (portfolio.sh-style)

## What this is

A personal portfolio website for **Naman Sharma**, built as a **full terminal interface** —
not a scrollable site with a terminal bolted on. The entire experience is
command-in / response-out, in the spirit of the reference project
(anupPradhan0/portfolio.sh), but content-automated instead of hand-maintained.

Inspiration repo (structure/tech reference only, not to be copied wholesale):
https://github.com/anupPradhan0/portfolio.sh

## Core principle: automation over hand-maintenance

Naman does not want to hand-edit project cards, skill lists, or stats every
time something changes. The site must pull real data at **build time** from
GitHub and bake it into static JSON. No live client-side API calls to GitHub
(avoids rate limits and visitor-facing latency). Rebuilds (on every push to
Vercel) refresh the content automatically.

The only things Naman will ever hand-write are:
- identity (name, title, tagline, photo) — `src/config/identity.config.ts`
- the `about` bio copy — `src/config/about.config.ts`
- curated skills — `src/config/skills.data.ts` (display) and
  `src/config/skills.config.ts` (tools GitHub can't see)
- contact links — `src/config/contact.config.ts`
- education, certifications and any work experience
  (`src/config/experience.config.ts`, shown on the landing page)
- a resume PDF file (`public/resume.pdf`)
- resume projects that aren't public `pf`-tagged repos yet
  (`src/config/manual-projects.config.ts`; a same-named `pf` repo replaces
  the hand-written entry automatically)

Everything else — languages, stats, and `pf`-tagged projects — is derived.

## Tech stack

- Next.js + TypeScript + Tailwind CSS
- Deployed on Vercel
- No backend/database needed for v1 — fully static after build-time data fetch
- No AI chat feature (explicitly descoped for v1 — may revisit in a future version)

## GitHub data pipeline (the important part)

- GitHub username: **naman020306**
- At build time, fetch all public repos for this user via the GitHub REST API
- **Filter to only repos tagged with the GitHub topic `pf`** — Naman adds this
  topic to any repo he wants featured; that's the entire "publish a project"
  workflow going forward
- For each matching repo, extract:
  - name
  - description
  - primary language + full language breakdown (`/languages` endpoint)
  - README content
  - stars, last-updated date
- **Skills list** = union of:
  1. Languages detected across **all** of Naman's public repos
     (broader signal than just the `pf`-tagged ones)
  2. A small static config file (`skills.config.ts`) for frameworks, databases
     and tools GitHub can't infer from repo languages — e.g. React, Supabase,
     MySQL, Git, VS Code, Eclipse.
- **Stats** = computed counts, not hand-typed numbers — e.g. total public
  repos, distinct languages used, total stars across repos. Regenerated
  automatically on every build, never require manual updates.
- All of the above gets written to static JSON at build time and imported by
  the terminal's command handlers. No runtime fetch to GitHub from the
  deployed site.
- Implementation note: use a GitHub personal access token (unauthenticated
  requests hit a low rate limit) stored as a build-time environment variable
  — never expose it client-side.

## Interface / commands (v1 scope)

Full terminal only. No separate scrollable "pages." Command set:

- `help` — list available commands
- `about` — bio/background (B.Tech CSE student at SRM University, web
  developer working with React, Python, Supabase and MySQL; Java & Python)
- `skills` — categorized skills
- `projects` — list of `pf`-tagged repos (name, one-line description, language)
- `projects <name>` — a single project card (description, screenshots, links)
- `stats` — computed numbers (repo count, languages, etc.)
- `contact` — static links only (email, GitHub, LinkedIn) — **no backend
  contact form**, just displays info in-terminal
- `resume` — serves/links the static PDF from `/public`
- `clear` — clears the terminal
- Clicking the terminal's red window dot plays a close animation and swaps to a
  scrollable landing page (`src/components/landing/`, modelled on
  honoursbhaduria/port_home); its `>_ terminal` button reopens the terminal.
- Command history navigable via up/down arrow keys
- A short fake "boot sequence" animation on first load before the prompt
  becomes interactive

## Explicitly out of scope for v1 (do not build yet)

These were considered and deliberately deferred to a future version — don't
implement them now, but the architecture shouldn't actively make them harder
to add later:

- AI chat / Gemini integration
- Blog / MDX content system
- Research notebook / lab notes section
- Global search / Ctrl+K command palette
- Working contact form with email backend
- Any client-side live GitHub API calls

## Design direction

- Minimal, clean terminal aesthetic — monospace font, dark background,
  green matrix-rain accents. Keep it clean over gimmicky.

## Still to be provided by Naman

- LinkedIn profile URL (resume shows only the display name)
- Public repos / live links / screenshots for SplitEase, ParkEzy, FacuTrack
  (none of these is a public repo on his GitHub as of 2026-12-05)

## Notes for whoever picks this up

- Don't build the GitHub fetch as a live/client-side call — build-time only.
- Don't scaffold out v2 features "just in case" — keep v1 lean and shippable.
- If a `pf`-tagged repo has a thin or missing README, the project view will
  look sparse — that's expected until the READMEs improve; don't fake/pad
  content to compensate.
