/**
 * Builds the app-screenshot manifest consumed by the terminal at runtime.
 *
 * The "publish an app screenshot" workflow is: drop image files into
 *   public/projects/<repo-name>/1.png, 2.png, ...
 * This script globs those folders and writes an ordered manifest to
 *   src/data/generated/galleries.json  ->  { "<repo>": ["/projects/<repo>/1.png", ...] }
 *
 * It touches no network and needs no GITHUB_TOKEN, so adding screenshots and
 * rebuilding never requires the GitHub fetch. Runs in `prebuild` after
 * data:fetch. The single-file previews written by fetch-github-data.ts live at
 * public/projects/<name>.png (files, not folders), so they're ignored here.
 */
import { readdir, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const IMAGE_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".avif"]);
const PROJECTS_DIR = path.join(process.cwd(), "public", "projects");
const OUTPUT_PATH = path.join(process.cwd(), "src", "data", "generated", "galleries.json");

// Natural sort so "2.png" comes before "10.png".
function naturalCompare(a: string, b: string): number {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
}

async function main() {
  // No public/projects yet — fall back to empty so the import never breaks.
  const entries = await readdir(PROJECTS_DIR, { withFileTypes: true }).catch(() => []);

  const manifest: Record<string, string[]> = {};

  for (const entry of entries) {
    if (!entry.isDirectory()) continue; // skip the flat <name>.png previews
    const repo = entry.name;
    const files = await readdir(path.join(PROJECTS_DIR, repo));
    const images = files
      .filter((f) => IMAGE_EXTS.has(path.extname(f).toLowerCase()))
      .sort(naturalCompare)
      .map((f) => `/projects/${repo}/${f}`);
    if (images.length > 0) manifest[repo] = images;
  }

  await mkdir(path.dirname(OUTPUT_PATH), { recursive: true });
  await writeFile(OUTPUT_PATH, JSON.stringify(manifest, null, 2) + "\n", "utf-8");

  const total = Object.values(manifest).reduce((n, imgs) => n + imgs.length, 0);
  console.log(
    `Wrote galleries.json — ${Object.keys(manifest).length} app folder(s), ${total} screenshot(s).`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
