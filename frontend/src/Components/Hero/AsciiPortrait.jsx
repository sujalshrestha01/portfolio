import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import portraitSrc from "../../assets/portrait-cutout.webp";

// Density ramp, sparse -> dense (bright pixels get denser glyphs on a dark bg)
const RAMP = " .,:;-~=+*o?x%#&@";
const GLITCH = "!<>-_\\/[]{}=+*^?#01$%&@";
const ACCENT = [245, 165, 36];

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

function hslToRgb(h, s, l) {
  if (s === 0) return [l, l, l];
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const f = (t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  return [f(h + 1 / 3), f(h), f(h - 1 / 3)];
}

function rgbToHsl(r, g, b) {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return [h / 6, s, l];
}

/** Unsharp-mask style local contrast over a cols×rows grid, using integral images. */
function localContrast(lum, alpha, cols, rows, radius, amount) {
  const W = cols + 1;
  const sumLA = new Float64Array(W * (rows + 1));
  const sumA = new Float64Array(W * (rows + 1));
  for (let y = 0; y < rows; y++) {
    let rowLA = 0;
    let rowA = 0;
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x;
      rowLA += lum[i] * alpha[i];
      rowA += alpha[i];
      sumLA[(y + 1) * W + x + 1] = sumLA[y * W + x + 1] + rowLA;
      sumA[(y + 1) * W + x + 1] = sumA[y * W + x + 1] + rowA;
    }
  }
  const box = (S, x0, y0, x1, y1) => S[y1 * W + x1] - S[y0 * W + x1] - S[y1 * W + x0] + S[y0 * W + x0];

  const out = new Float32Array(lum.length);
  for (let y = 0; y < rows; y++) {
    const y0 = Math.max(0, y - radius);
    const y1 = Math.min(rows, y + radius + 1);
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x;
      const x0 = Math.max(0, x - radius);
      const x1 = Math.min(cols, x + radius + 1);
      const a = box(sumA, x0, y0, x1, y1);
      const mean = a > 1e-6 ? box(sumLA, x0, y0, x1, y1) / a : lum[i];
      out[i] = clamp01(lum[i] + amount * (lum[i] - mean));
    }
  }
  return out;
}

/** Samples the cut-out photo into a grid of glyph cells. */
function buildCells(img, cols, cellW, cellH) {
  const rows = Math.round(cols * (img.height / img.width) * (cellW / cellH));
  const c = document.createElement("canvas");
  c.width = cols;
  c.height = rows;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, cols, rows);
  const px = ctx.getImageData(0, 0, cols, rows).data;

  const n = cols * rows;
  const raw = new Float32Array(n);
  const alpha = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const r = px[i * 4] / 255;
    const g = px[i * 4 + 1] / 255;
    const b = px[i * 4 + 2] / 255;
    alpha[i] = px[i * 4 + 3] / 255;
    raw[i] = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }

  // Local contrast: push each cell away from its neighbourhood mean so eyes,
  // brows and the smile separate from the skin. Alpha-weighted so the empty
  // background doesn't create halos along the silhouette.
  const lum = localContrast(raw, alpha, cols, rows, Math.max(3, Math.round(cols / 27)), 1.2);
  const inside = [];
  for (let i = 0; i < n; i++) if (alpha[i] > 0.5) inside.push(lum[i]);

  // Contrast stretch + partial histogram equalisation inside the silhouette
  inside.sort((a, b) => a - b);
  const pick = (p) => inside[Math.min(inside.length - 1, Math.floor(p * inside.length))] ?? 0;
  const lo = pick(0.03);
  const hi = pick(0.97);
  const rank = (v) => {
    let a = 0;
    let b = inside.length;
    while (a < b) {
      const m = (a + b) >> 1;
      if (inside[m] < v) a = m + 1;
      else b = m;
    }
    return a / inside.length;
  };

  // Intro order: ripple outward from the face (roughly upper-centre of the image)
  const fx = cols * 0.42;
  const fy = rows * 0.36;
  const maxD = Math.hypot(Math.max(fx, cols - fx), Math.max(fy, rows - fy) * (cellH / cellW));

  const cells = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const i = y * cols + x;
      const a = alpha[i];
      if (a < 0.08) continue;
      const stretched = clamp01((lum[i] - lo) / (hi - lo || 1));
      const l = 0.55 * rank(lum[i]) + 0.45 * stretched;
      let v = l * a;
      if (a > 0.5) v = Math.max(v, 0.14);
      const ch = RAMP[Math.round(v * (RAMP.length - 1))];
      if (ch === " ") continue;

      const r = px[i * 4] / 255;
      const g = px[i * 4 + 1] / 255;
      const b = px[i * 4 + 2] / 255;
      const [h, s] = rgbToHsl(r, g, b);
      const [cr, cg, cb] = hslToRgb(h, Math.min(1, s * 1.35), 0.5 + 0.45 * l);
      const mono = 0.38 + 0.62 * l;
      const k = 0.25 + 0.75 * a;

      const d = Math.hypot(x - fx, (y - fy) * (cellH / cellW)) / maxD;
      cells.push({
        x,
        y,
        ch,
        l,
        color: [cr * 255, cg * 255, cb * 255],
        mono: [255 * mono, 236 * mono + 10 * l, 205 * mono],
        k,
        delay: clamp01(d * 0.85 + Math.random() * 0.15),
        glitchUntil: 0,
        glitchCh: ch,
      });
    }
  }
  return { cells, rows };
}

const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a.toFixed(3)})`;
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const randGlyph = () => GLITCH[(Math.random() * GLITCH.length) | 0];

export default function AsciiPortrait({ className = "" }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const [mode, setMode] = useState("color");
  const modeRef = useRef(mode);
  modeRef.current = mode;

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const state = {
      progress: reduced ? 1 : 0,
      mx: -999,
      my: -999,
      hover: 0,
      cells: [],
      cols: 0,
      rows: 0,
      cellW: 0,
      cellH: 0,
      font: "",
      visible: true,
      dirty: true,
      glitching: new Set(),
    };

    const img = new Image();
    img.src = portraitSrc;

    let disposed = false;
    let intro;

    const layout = () => {
      if (!img.complete || !img.naturalWidth) return;
      const width = wrap.clientWidth;
      // many small glyphs = more facial detail at the same on-screen size
      const cols = width < 420 ? 104 : width < 560 ? 132 : 160;
      const cellW = width / cols;
      const fontSize = cellW / 0.6;
      const cellH = fontSize * 1.02;
      const { cells, rows } = buildCells(img, cols, cellW, cellH);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(rows * cellH * dpr);
      canvas.style.width = "100%";
      canvas.style.height = `${rows * cellH}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const grid = new Int32Array(cols * rows).fill(-1);
      cells.forEach((c, i) => (grid[c.y * cols + c.x] = i));

      Object.assign(state, { cells, grid, cols, rows, cellW, cellH, dpr, dirty: true, base: null });
      state.font = `500 ${fontSize.toFixed(2)}px "JetBrains Mono", ui-monospace, monospace`;
    };

    const baseAlpha = (c) => c.k * (0.5 + 0.5 * c.l);

    // Pre-renders the settled portrait once; frames then only repaint animated cells.
    const buildBase = (isColor) => {
      const b = document.createElement("canvas");
      b.width = canvas.width;
      b.height = canvas.height;
      const bctx = b.getContext("2d");
      bctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
      bctx.font = state.font;
      bctx.textBaseline = "top";
      for (const c of state.cells) {
        bctx.fillStyle = rgba(isColor ? c.color : c.mono, baseAlpha(c));
        bctx.fillText(c.ch, c.x * state.cellW, c.y * state.cellH);
      }
      state.base = b;
      state.baseMode = isColor;
    };

    // Hover lens + scanline + flicker for one cell; returns false if the cell is unaffected.
    const shade = (c, t, isColor, scan, radius, scanBand, out) => {
      let ch = c.ch;
      let col = isColor ? c.color : c.mono;
      let alpha = baseAlpha(c);
      let touched = false;

      if (state.hover > 0.01) {
        const dx = c.x - state.mx;
        const dy = (c.y - state.my) * (state.cellH / state.cellW) * 0.6;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < radius) {
          const f = (1 - d / radius) * state.hover;
          if (Math.random() < f * 0.55) ch = randGlyph();
          col = mix(col, ACCENT, f * 0.85);
          alpha = Math.min(1, alpha + f * 0.6);
          touched = true;
        }
      }

      const sd = Math.abs(c.y - scan);
      if (sd < scanBand) {
        const f = 1 - sd / scanBand;
        col = mix(col, [255, 255, 255], f * 0.5);
        alpha = Math.min(1, alpha + f * 0.35);
        touched = true;
      }

      if (c.glitchUntil > t) {
        ch = c.glitchCh;
        touched = true;
      }

      out.ch = ch;
      out.style = rgba(col, alpha);
      return touched;
    };

    const out = { ch: "", style: "" };

    const draw = (time) => {
      const { cells, cellW, cellH, cols, rows, progress, grid } = state;
      const t = time / 1000;
      const isColor = modeRef.current === "color";
      const radius = cols * 0.065;
      const scanBand = Math.max(2.5, rows * 0.035);
      const scan = reduced ? -999 : ((t * 0.18) % 1.5) * rows - rows * 0.25;

      ctx.font = state.font;
      ctx.textBaseline = "top";

      // ---- intro: every glyph is in motion, draw them all ----
      if (progress < 1) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const W = 0.22;
        for (const c of cells) {
          const local = clamp01((progress * (1 + W) - c.delay) / W);
          if (local <= 0) continue;
          if (local >= 1) {
            ctx.fillStyle = rgba(isColor ? c.color : c.mono, baseAlpha(c));
            ctx.fillText(c.ch, c.x * cellW, c.y * cellH);
            continue;
          }
          const ch = Math.random() > local * 0.9 ? randGlyph() : c.ch;
          const col = mix(ACCENT, isColor ? c.color : c.mono, local);
          ctx.fillStyle = rgba(col, baseAlpha(c) * (0.35 + 0.65 * local));
          ctx.fillText(ch, c.x * cellW, c.y * cellH);
        }
        return;
      }

      // ---- settled: blit the cached portrait, repaint only the live cells ----
      if (!state.base || state.baseMode !== isColor) buildBase(isColor);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(state.base, 0, 0);
      ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
      if (reduced) return;

      // spawn ambient flickers
      const spawn = Math.random() < 0.6 ? 2 : 1;
      for (let s = 0; s < spawn; s++) {
        const c = cells[(Math.random() * cells.length) | 0];
        c.glitchUntil = t + 0.08 + Math.random() * 0.25;
        c.glitchCh = randGlyph();
        state.glitching.add(c);
      }

      const live = new Set();
      for (const c of state.glitching) {
        if (c.glitchUntil > t) live.add(c);
        else state.glitching.delete(c);
      }
      const addRect = (x0, x1, y0, y1) => {
        for (let y = Math.max(0, y0); y <= Math.min(rows - 1, y1); y++) {
          for (let x = Math.max(0, x0); x <= Math.min(cols - 1, x1); x++) {
            const i = grid[y * cols + x];
            if (i >= 0) live.add(cells[i]);
          }
        }
      };
      if (state.hover > 0.01) {
        const ry = Math.ceil(radius / ((cellH / cellW) * 0.6));
        addRect(
          Math.floor(state.mx - radius), Math.ceil(state.mx + radius),
          Math.floor(state.my - ry), Math.ceil(state.my + ry)
        );
      }
      addRect(0, cols - 1, Math.floor(scan - scanBand), Math.ceil(scan + scanBand));

      for (const c of live) {
        if (!shade(c, t, isColor, scan, radius, scanBand, out)) continue;
        ctx.clearRect(c.x * cellW, c.y * cellH, cellW, cellH);
        ctx.fillStyle = out.style;
        ctx.fillText(out.ch, c.x * cellW, c.y * cellH);
      }
    };

    const tick = () => {
      if (!state.visible || disposed || !state.cells.length) return;
      if (state.lastMode !== modeRef.current) {
        state.lastMode = modeRef.current;
        state.dirty = true;
      }
      if (reduced && !state.dirty) return;
      state.dirty = false;
      draw(performance.now());
    };
    gsap.ticker.add(tick);

    const start = async () => {
      try {
        await document.fonts?.load('500 16px "JetBrains Mono"');
      } catch {
        /* fall back to the system monospace */
      }
      if (disposed) return;
      layout();
      if (!reduced) {
        intro = gsap.to(state, { progress: 1, duration: 2.6, delay: 0.35, ease: "power2.inOut" });
      }
    };
    if (img.complete) start();
    else img.onload = start;

    const ro = new ResizeObserver(() => layout());
    ro.observe(wrap);

    const io = new IntersectionObserver(([e]) => {
      state.visible = e.isIntersecting;
      state.dirty = true;
    });
    io.observe(wrap);

    // cursor tracking, smoothed with quickTo
    const qx = gsap.quickTo(state, "mx", { duration: 0.35, ease: "power3.out" });
    const qy = gsap.quickTo(state, "my", { duration: 0.35, ease: "power3.out" });
    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const gx = (e.clientX - rect.left) / state.cellW;
      const gy = (e.clientY - rect.top) / state.cellH;
      if (state.hover < 0.01) {
        state.mx = gx;
        state.my = gy;
      }
      qx(gx);
      qy(gy);
    };
    const onEnter = () => gsap.to(state, { hover: 1, duration: 0.4, ease: "power2.out" });
    const onLeave = () => gsap.to(state, { hover: 0, duration: 0.6, ease: "power2.out" });
    if (!reduced) {
      canvas.addEventListener("pointermove", onMove);
      canvas.addEventListener("pointerenter", onEnter);
      canvas.addEventListener("pointerleave", onLeave);
    }

    return () => {
      disposed = true;
      intro?.kill();
      gsap.killTweensOf(state);
      gsap.ticker.remove(tick);
      ro.disconnect();
      io.disconnect();
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerenter", onEnter);
      canvas.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div className={`relative ${className}`}>
      <div ref={wrapRef}>
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="ASCII art portrait of Sujal Shrestha"
          className="block cursor-crosshair"
        />
      </div>
      <div className="mt-4 flex items-center justify-center gap-4 font-mono text-[11px] text-muted">
        <span>
          <span className="text-accent">$</span> hover to glitch
        </span>
        <div
          role="radiogroup"
          aria-label="Portrait colour mode"
          className="flex rounded-md border border-line p-0.5 text-[10px]"
        >
          {["color", "mono"].map((m) => (
            <button
              key={m}
              role="radio"
              aria-checked={mode === m}
              onClick={() => setMode(m)}
              className={`rounded px-2 py-0.5 uppercase tracking-wider transition-colors ${
                mode === m ? "bg-accent text-ink" : "text-muted hover:text-fg"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
