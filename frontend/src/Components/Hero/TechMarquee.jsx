import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { skills } from "../../datas.js";

const items = skills.flatMap((g) => g.items);

export default function TechMarquee() {
  const track = useRef(null);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tween = gsap.to(track.current, {
        xPercent: -50,
        duration: 28,
        ease: "none",
        repeat: -1,
      });
      // speed up briefly with scroll velocity
      const st = gsap.timeline({
        scrollTrigger: {
          onUpdate: (self) => {
            const v = Math.min(Math.abs(self.getVelocity()) / 400, 4);
            gsap.to(tween, { timeScale: 1 + v, duration: 0.2, overwrite: true });
            gsap.to(tween, { timeScale: 1, duration: 1, delay: 0.2 });
          },
        },
      });
      return () => st.kill();
    });
  });

  const row = [...items, ...items];

  return (
    <div
      className="relative overflow-hidden border-y border-line bg-ink-2/50 py-5"
      aria-label="Technologies I work with"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-linear-to-r from-ink to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-linear-to-l from-ink to-transparent" />
      <div ref={track} className="flex w-max whitespace-nowrap">
        {[0, 1].map((k) => (
          <div key={k} className="flex gap-12 pr-12" aria-hidden={k === 1}>
            {row.map((s, i) => (
              <span
                key={`${k}-${i}`}
                className="flex items-center gap-12 font-mono text-sm uppercase tracking-widest text-muted"
              >
                {s}
                <span className="text-accent">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
