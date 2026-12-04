# Terminal Portfolio

Naman Sharma's portfolio — a full terminal interface (Next.js + TypeScript + Tailwind), deployed on
Vercel. Project data, skills, and stats are pulled from GitHub **at build time** and baked into
static JSON. There's no live client-side GitHub API call, so nothing updates until a new build
runs.

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## How content gets on the site

Everything below Vercel does automatically on **every deploy**, via the `prebuild` script
(`npm run data:fetch && npm run galleries:build`, see `package.json`). Adding the `pf` topic to a
repo on GitHub, or dropping a screenshot into `public/projects/`, does **not** update the live
site by itself — it only updates the source. You still need a new deploy for it to show up.

### Adding/updating a featured project

1. On GitHub, add the topic **`pf`** to the repo you want featured (Settings → Topics, or the
   gear icon next to "About" on the repo page).
2. That's it for content — name, description, language breakdown, README body, stars, and
   last-updated date are all pulled automatically from the repo.
3. **Trigger a rebuild** so the site picks it up — adding a topic on GitHub doesn't touch this
   repo, so nothing rebuilds on its own. Either:
   - Vercel dashboard → this project → Deployments → **Redeploy** on the latest deployment, or
   - push any commit here (e.g. `git commit --allow-empty -m "rebuild" && git push`).
4. To check locally before deploying:
   ```bash
   npm run data:fetch   # needs GITHUB_TOKEN in .env.local
   npm run dev
   ```

Un-tag a repo (remove the `pf` topic) and redeploy to remove it from the site the same way.

Config: `src/config/github.config.ts` (GitHub username, topic name, skill-derivation thresholds).

### Adding a project screenshot / gallery

1. Drop image files into `public/projects/<repo-name>/1.png`, `2.png`, `3.png`, ... — the folder
   name **must exactly match** the GitHub repo name, and images are shown in filename order.
2. These files are git-tracked (unlike the generated JSON), so `git add` / commit / push them.
3. Regenerate the manifest so `dev`/build picks them up:
   ```bash
   npm run galleries:build
   ```
   This also reruns automatically as part of `prebuild` on every Vercel deploy — but the images
   themselves only exist on the deployed site if you've pushed them.

If a project has no `homepage` URL set on GitHub, or no hand-dropped gallery, the build falls back
to a live-site screenshot (via thum.io) or a GitHub OpenGraph card — see `captureScreenshot` in
`scripts/fetch-github-data.ts`.

To replace that auto preview with your own single (landscape) image, put it at
`public/thumbnails/<repo-name>.png` (or `.jpg`/`.jpeg`/`.webp`) and commit it. Don't edit
`public/projects/<repo-name>.png` directly — those files are gitignored and regenerated on every build.

### Editing skills

- **Auto-derived** (languages/frameworks): computed from language bytes across *all* public repos
  (not just `pf`-tagged ones). Nothing to edit — update by pushing code in your repos, then
  redeploy this site.
- **Manual** (frameworks, databases, tools GitHub can't see — Supabase, MySQL, etc.): edit
  `src/config/skills.config.ts` directly, commit, push.
- **Curated `skills` display** (categories + logos): `src/config/skills.data.ts`.

### Editing bio, contact links, education, resume

These are hand-written only — no fetch involved, just edit and push:

- **Name, title, tagline, photo**: `src/config/identity.config.ts` (photo files live in `public/`).
- **About/bio copy**: `src/config/about.config.ts` — array of paragraphs.
- **Education & certifications** (landing page): `src/config/experience.config.ts`.
- **Contact links**: `src/config/contact.config.ts`.
- **Resume PDF**: replace `public/resume.pdf` with the new file (same filename).

## The three build-time scripts

| Script | What it does | Needs `GITHUB_TOKEN`? |
|---|---|---|
| `npm run data:fetch` | Fetches repos/languages/READMEs/contributions from GitHub, writes `src/data/generated/portfolio-data.json` | Yes |
| `npm run galleries:build` | Globs `public/projects/<repo>/*.png` into `src/data/generated/galleries.json` | No |
| `npm run build` | Runs both of the above via `prebuild`, then `next build` | Yes |

`GITHUB_TOKEN` lives in `.env.local` locally, and as a build-time environment variable in the
Vercel project settings — never exposed client-side. `src/data/generated/` is gitignored; it's
regenerated fresh on every build.

## Learn more

- [Next.js Documentation](https://nextjs.org/docs)
- [Vercel deployment docs](https://nextjs.org/docs/app/building-your-application/deploying)
