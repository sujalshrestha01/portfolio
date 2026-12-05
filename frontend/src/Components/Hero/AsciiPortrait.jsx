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
  const lum = new Float32Array(n);
  const alpha = new Float32Array(n);
  const inside = [];
  for (let i = 0; i < n; i++) {
    const r = px[i * 4] / 255;
    const g = px[i * 4 + 1] / 255;
    const b = px[i * 4 + 2] / 255;
    alpha[i] = px[i * 4 + 3] / 255;
    lum[i] = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    if (alpha[i] > 0.5) inside.push(lum[i]);
  }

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
    };

    const img = new Image();
    img.src = portraitSrc;

    let disposed = false;
    let intro;

    const layout = () => {
      if (!img.complete || !img.naturalWidth) return;
      const width = wrap.clientWidth;
      const cols = width < 420 ? 72 : width < 560 ? 96 : 120;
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
      Object.assign(state, { cells, cols, rows, cellW, cellH, dirty: true });
      state.font = `500 ${fontSize.toFixed(2)}px "JetBrains Mono", ui-monospace, monospace`;
    };

    const draw = (time) => {
      const { cells, cellW, cellH, progress } = state;
      const t = time / 1000;
      const isColor = modeRef.current === "color";
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.font = state.font;
      ctx.textBaseline = "top";

      const W = 0.22; // width of the scramble band during the intro
      const radius = 7; // hover radius in cells
      const scan = reduced ? -99 : ((t * 0.18) % 1.5) * state.rows - state.rows * 0.25;

      for (let i = 0; i < cells.length; i++) {
        const c = cells[i];
        const local = clamp01((progress * (1 + W) - c.delay) / W);
        if (local <= 0) continue;

        let ch = c.ch;
        let col = isColor ? c.color : c.mono;
        let alpha = c.k * (0.5 + 0.5 * c.l);

        // decoding intro: random glyphs in accent, settling into the real one
        if (local < 1) {
          if (Math.random() > local * 0.9) ch = randGlyph();
          col = mix(ACCENT, col, local);
          alpha *= 0.35 + 0.65 * local;
        }

        // cursor lens: scramble + warm highlight
        if (state.hover > 0.01) {
          const dx = c.x - state.mx;
          const dy = (c.y - state.my) * (cellH / cellW) * 0.6;
          const d = Math.sqrt(dx * dx + dy * dy);
          if (d < radius) {
            const f = (1 - d / radius) * state.hover;
            if (Math.random() < f * 0.55) ch = randGlyph();
            col = mix(col, ACCENT, f * 0.85);
            alpha = Math.min(1, alpha + f * 0.6);
          }
        }

        // slow scanline sweep
        const sd = Math.abs(c.y - scan);
        if (sd < 2.5) {
          const f = 1 - sd / 2.5;
          col = mix(col, [255, 255, 255], f * 0.5);
          alpha = Math.min(1, alpha + f * 0.35);
        }

        // ambient flicker
        if (!reduced && progress >= 1) {
          if (c.glitchUntil > t) ch = c.glitchCh;
          else if (Math.random() < 0.0004) {
            c.glitchUntil = t + 0.08 + Math.random() * 0.25;
            c.glitchCh = randGlyph();
          }
        }

        ctx.fillStyle = rgba(col, alpha);
        ctx.fillText(ch, c.x * cellW, c.y * cellH);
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
      state.dirty = true;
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
      <div className="rounded-2xl border border-line bg-ink-2/80 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] backdrop-blur-sm overflow-hidden">
        {/* terminal title bar */}
        <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          </div>
          <span className="font-mono text-[11px] text-muted">~/sujal/portrait.txt</span>
          <div
            role="radiogroup"
            aria-label="Portrait colour mode"
            className="flex rounded-md border border-line p-0.5 font-mono text-[10px]"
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
        <div ref={wrapRef} className="px-3 pt-4 sm:px-5">
          <canvas
            ref={canvasRef}
            role="img"
            aria-label="ASCII art portrait of Sujal Shrestha"
            className="block cursor-crosshair"
          />
        </div>
      </div>
      <p className="mt-3 text-center font-mono text-[11px] text-muted">
        <span className="text-accent">$</span> render --ascii ./sujal.jpg · hover to glitch
      </p>
    </div>
  );
}
