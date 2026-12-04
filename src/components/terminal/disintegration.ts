/**
 * Dependency-free "dust disintegration" particle system for the `clear` command.
 *
 * buildField() reads the live terminal DOM (no snapshot library): it rasterizes
 * text nodes to sample per-glyph particles in their real colors, pixel-shards
 * <img> elements (same-origin, so drawImage is untainted), and emits edge dust
 * for bordered boxes (cards, buttons, pills). Every particle then drifts up,
 * swirls, shrinks, greenifies toward neon terminal-green, and fades — cascading
 * by vertical position so the screen collapses top-to-bottom rather than at once.
 *
 * ParticleField owns the array and the rAF-driven update/draw. Rendering uses the
 * "lighter" composite so overlapping green reads as bloom without per-particle
 * shadow blur (which would be too slow for thousands of particles).
 */

export const NEON: readonly [number, number, number] = [0, 255, 136]; // #00ff88

const CASCADE_MS = 560; // top-to-bottom collapse spread (slower, more gradual)
const JITTER_MS = 200; // per-particle randomness on top of the cascade
const MAX_PARTICLES = 9000; // hard budget; excess is thinned randomly

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  r: number;
  g: number;
  b: number;
  alpha: number; // base opacity 0..1
  delay: number; // ms to wait before it starts drifting (cascade)
  life: number; // ms lifespan once it starts
  age: number; // ms since it started moving
  dead: boolean;
  rot: number;
  vrot: number;
  swirlAmp: number;
  swirlPhase: number;
  tintBias: number; // extra push toward neon green (images greenify faster)
  glow: boolean;
  shape: 0 | 1 | 2; // 0 dust square · 1 pixel/rect bit · 2 scanline fragment
  w: number;
  h: number;
}

type Rgba = [number, number, number, number];

function parseColor(input: string): Rgba {
  const m = input.match(/rgba?\(([^)]+)\)/);
  if (!m) return [134, 239, 172, 1]; // fallback terminal green
  const parts = m[1].split(",").map((s) => parseFloat(s.trim()));
  return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0, parts[3] ?? 1];
}

/** Is this element (or an ancestor) decorative / hidden and thus skippable? */
function skippable(el: Element | null): boolean {
  return !el || Boolean(el.closest('[aria-hidden="true"]'));
}

/** Skip content scrolled out of the visible viewport so the budget isn't wasted. */
function outOfView(rect: DOMRect, origin: DOMRect): boolean {
  return rect.bottom < origin.top || rect.top > origin.bottom;
}

export class ParticleField {
  particles: Particle[] = [];
  clock = 0; // ms since the field went live
  alive = 0;

  private readonly height: number;

  constructor(height: number) {
    this.height = Math.max(1, height);
  }

  /** Builds one dust particle with size/velocity/lifespan buckets + cascade delay. */
  makeDust(
    x: number,
    y: number,
    r: number,
    g: number,
    b: number,
    alpha: number,
    opts: { linger?: boolean; image?: boolean } = {}
  ): void {
    if (this.particles.length >= MAX_PARTICLES) return;
    const roll = Math.random();
    let size: number;
    let life: number;
    let vy: number;
    if (roll < 0.5) {
      // tiny dust — floats up slowly, lives longest
      size = 0.6 + Math.random() * 0.9;
      life = 1600 + Math.random() * 800;
      vy = -6 - Math.random() * 16;
    } else if (roll < 0.82) {
      // small — quicker fade, more spread
      size = 1.2 + Math.random() * 1.1;
      life = 1000 + Math.random() * 650;
      vy = -14 - Math.random() * 30;
    } else {
      // medium — drifts
      size = 2 + Math.random() * 1.7;
      life = 1300 + Math.random() * 600;
      vy = -12 - Math.random() * 24;
    }
    if (opts.linger) life *= 1.4; // borders outlast their contents

    // A few particles become explicit digital bits (pixel squares / scanlines).
    let shape: 0 | 1 | 2 = 0;
    let w = size;
    let h = size;
    const bitRoll = Math.random();
    if (bitRoll < 0.03) {
      shape = 2; // horizontal scanline fragment
      w = 4 + Math.random() * 8;
      h = Math.max(1, size * 0.6);
    } else if (bitRoll < 0.06) {
      shape = 1; // pixel / rectangle bit
      w = 1 + Math.random() * 2.5;
      h = 1 + Math.random() * 2.5;
    }

    this.particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 44,
      vy,
      size,
      r,
      g,
      b,
      alpha,
      delay: (y / this.height) * CASCADE_MS + Math.random() * JITTER_MS + (opts.linger ? 80 : 0),
      life,
      age: 0,
      dead: false,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 6,
      swirlAmp: 8 + Math.random() * 22,
      swirlPhase: Math.random() * Math.PI * 2,
      tintBias: opts.image ? 0.5 : 0.15,
      glow: Math.random() < (opts.image ? 0.06 : 0.09),
      shape,
      w,
      h,
    });
  }

  /** If we blew the budget, randomly thin so motion stays smooth. */
  thin(): void {
    if (this.particles.length <= MAX_PARTICLES) return;
    const keep = MAX_PARTICLES / this.particles.length;
    this.particles = this.particles.filter(() => Math.random() < keep);
  }

  update(dtMs: number): void {
    this.clock += dtMs;
    let alive = 0;
    for (const p of this.particles) {
      if (p.dead) continue;
      if (this.clock < p.delay) {
        alive++; // waiting its turn — still on screen (frozen fragment)
        continue;
      }
      p.age += dtMs;
      const t = p.age / p.life;
      if (t >= 1) {
        p.dead = true;
        continue;
      }
      const swirl = Math.sin(p.swirlPhase + p.age * 0.004) * p.swirlAmp;
      const s = dtMs / 1000;
      p.x += (p.vx + swirl) * s;
      p.y += p.vy * s;
      p.vy -= 5 * s; // gentle buoyancy so dust keeps rising
      p.rot += p.vrot * s;
      alive++;
    }
    this.alive = alive;
  }

  draw(ctx: CanvasRenderingContext2D): void {
    ctx.globalCompositeOperation = "lighter";
    for (const p of this.particles) {
      if (p.dead) continue;
      const started = this.clock >= p.delay;
      const t = started ? p.age / p.life : 0;
      const fade = started ? Math.pow(1 - t, 1.4) : 1;
      const a = p.alpha * fade;
      if (a <= 0.015) continue;

      const tint = Math.min(1, t * (0.6 + p.tintBias));
      const r = (p.r + (NEON[0] - p.r) * tint) | 0;
      const g = (p.g + (NEON[1] - p.g) * tint) | 0;
      const b = (p.b + (NEON[2] - p.b) * tint) | 0;
      const size = p.size * (started ? Math.max(0.25, 1 - t * 0.7) : 1);

      ctx.fillStyle = `rgb(${r},${g},${b})`;

      if (p.glow) {
        ctx.globalAlpha = a * 0.3;
        ctx.fillRect(p.x - size, p.y - size, size * 2, size * 2);
      }
      ctx.globalAlpha = a;

      if (p.shape === 0) {
        ctx.fillRect(p.x, p.y, size, size);
      } else if (p.shape === 2) {
        ctx.fillRect(p.x, p.y, p.w, Math.max(1, p.h * (started ? 1 - t * 0.5 : 1)));
      } else {
        // Rotated digital bit — few of these, so save/restore is affordable.
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  }
}

/** Rasterizes one text node and samples its glyph pixels into dust particles. */
function sampleText(node: Text, origin: DOMRect, field: ParticleField): void {
  const el = node.parentElement;
  if (skippable(el) || !el) return;
  const cs = getComputedStyle(el);
  const color = parseColor(cs.color);
  if (color[3] < 0.05) return;

  const range = document.createRange();
  range.selectNodeContents(node);
  const bb = range.getBoundingClientRect();
  if (bb.width < 1 || bb.height < 1 || outOfView(bb, origin)) return;

  const w = Math.min(1200, Math.ceil(bb.width));
  const h = Math.ceil(bb.height);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d");
  if (!c) return;

  const fontPx = parseFloat(cs.fontSize) || 14;
  c.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  c.fillStyle = "#fff"; // draw as a white mask; real color comes from computed style
  c.textBaseline = "alphabetic";
  const baseline = Math.min(h - 1, fontPx * 0.8 + (h - fontPx) / 2);
  c.fillText(node.nodeValue ?? "", 0, baseline);

  let data: Uint8ClampedArray;
  try {
    data = c.getImageData(0, 0, w, h).data;
  } catch {
    return;
  }

  const step = fontPx < 16 ? 2 : 3;
  const ox = bb.left - origin.left;
  const oy = bb.top - origin.top;
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const alpha = data[(y * w + x) * 4 + 3];
      if (alpha < 40) continue;
      field.makeDust(ox + x, oy + y, color[0], color[1], color[2], (alpha / 255) * color[3]);
    }
  }
}

/** Pixel-shards an <img> (same-origin) preserving its colors before green-tint. */
function sampleImage(img: HTMLImageElement, origin: DOMRect, field: ParticleField): void {
  if (skippable(img)) return;
  const rect = img.getBoundingClientRect();
  if (rect.width < 2 || rect.height < 2 || !img.complete || img.naturalWidth === 0) return;
  if (outOfView(rect, origin)) return;

  const maxDim = 100;
  const scale = Math.min(1, maxDim / Math.max(rect.width, rect.height));
  const w = Math.max(1, Math.round(rect.width * scale));
  const h = Math.max(1, Math.round(rect.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d");
  if (!c) return;
  try {
    c.drawImage(img, 0, 0, w, h);
  } catch {
    return;
  }
  let data: Uint8ClampedArray;
  try {
    data = c.getImageData(0, 0, w, h).data;
  } catch {
    return; // tainted (cross-origin) — skip rather than throw
  }

  const ox = rect.left - origin.left;
  const oy = rect.top - origin.top;
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      const i = (y * w + x) * 4;
      const alpha = data[i + 3];
      if (alpha < 30) continue;
      const px = ox + (x / w) * rect.width;
      const py = oy + (y / h) * rect.height;
      field.makeDust(px, py, data[i], data[i + 1], data[i + 2], (alpha / 255) * 0.9, { image: true });
    }
  }
}

/** Emits dust along an element's border rectangle (borders linger a beat longer). */
function sampleBorder(rect: DOMRect, origin: DOMRect, color: Rgba, field: ParticleField): void {
  const ox = rect.left - origin.left;
  const oy = rect.top - origin.top;
  const step = 5;
  const emit = (x: number, y: number) =>
    field.makeDust(ox + x, oy + y, color[0], color[1], color[2], 0.85 * color[3], { linger: true });
  for (let x = 0; x <= rect.width; x += step) {
    emit(x, 0);
    emit(x, rect.height);
  }
  for (let y = 0; y <= rect.height; y += step) {
    emit(0, y);
    emit(rect.width, y);
  }
}

/**
 * Reads the live DOM under `target` and returns a ready-to-run ParticleField.
 * Recomputes `target`'s rect at call time so any transient transform (screen
 * shake) cancels out in the child-relative coordinates.
 */
export function buildField(target: HTMLElement): ParticleField {
  const origin = target.getBoundingClientRect();
  const field = new ParticleField(origin.height);

  // Text — per-glyph particles in their true colors.
  const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const v = node.nodeValue;
      if (!v || !v.trim()) return NodeFilter.FILTER_REJECT;
      return skippable(node.parentElement) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
    },
  });
  let node = walker.nextNode();
  while (node) {
    sampleText(node as Text, origin, field);
    node = walker.nextNode();
  }

  // Images — real pixel shards.
  target.querySelectorAll("img").forEach((img) => sampleImage(img as HTMLImageElement, origin, field));

  // Bordered boxes — edge dust that lingers.
  target.querySelectorAll("*").forEach((el) => {
    if (skippable(el)) return;
    const cs = getComputedStyle(el);
    const bw = parseFloat(cs.borderTopWidth);
    if (bw < 1) return;
    const color = parseColor(cs.borderTopColor);
    if (color[3] < 0.15) return;
    const rect = el.getBoundingClientRect();
    if (rect.width < 4 || rect.height < 4 || outOfView(rect, origin)) return;
    sampleBorder(rect, origin, color, field);
  });

  field.thin();
  return field;
}
