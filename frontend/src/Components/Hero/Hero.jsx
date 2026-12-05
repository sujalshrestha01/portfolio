import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faFileLines } from "@fortawesome/free-solid-svg-icons";
import { faGithub, faLinkedin } from "@fortawesome/free-brands-svg-icons";
import AsciiPortrait from "./AsciiPortrait";
import { socials } from "../../datas.js";

const ROLE = "MERN Stack Developer";
const SCRAMBLE = "!<>-_\\/[]{}=+*^?#";

const Hero = ({ onResume }) => {
  const root = useRef(null);
  const roleRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({ defaults: { ease: "power4.out" }, delay: 0.3 });
        tl.fromTo(
          "[data-hero-line]",
          { yPercent: 110 },
          { yPercent: 0, duration: 1.1, stagger: 0.12 }
        )
          .fromTo(
            "[data-reveal]",
            { autoAlpha: 0, y: 24 },
            { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.08 },
            "-=0.7"
          )
          .fromTo(
            "[data-portrait]",
            { autoAlpha: 0, y: 40, rotateX: 12, transformPerspective: 900 },
            { autoAlpha: 1, y: 0, rotateX: 0, duration: 1.2 },
            0.2
          );

        // text-scramble for the role line
        const el = roleRef.current;
        const obj = { p: 0 };
        tl.to(
          obj,
          {
            p: 1,
            duration: 1.4,
            ease: "none",
            onUpdate: () => {
              const n = Math.floor(obj.p * ROLE.length);
              el.textContent =
                ROLE.slice(0, n) +
                ROLE.slice(n)
                  .split("")
                  .map((c) => (c === " " ? " " : SCRAMBLE[(Math.random() * SCRAMBLE.length) | 0]))
                  .join("");
            },
            onComplete: () => (el.textContent = ROLE),
          },
          0.5
        );

        // subtle parallax as the hero leaves the viewport
        gsap.to("[data-portrait]", {
          yPercent: -8,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        });
      });
    },
    { scope: root }
  );

  return (
    <section
      id="hero"
      ref={root}
      className="relative flex min-h-dvh items-center overflow-hidden pt-28 pb-16"
    >
      <div className="bg-grid pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-accent/10 blur-[140px]" />

      <div className="relative mx-auto grid w-full max-w-6xl items-center gap-14 px-5 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
        {/* min-w-0 lets grid children shrink below their content width on small screens */}
        <div className="min-w-0">
          <div
            data-reveal
            className="mb-7 inline-flex items-center gap-2 rounded-full border border-line bg-ink-2/70 px-3 py-1.5 font-mono text-xs text-muted"
          >
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            Open to opportunities
          </div>

          <h1 className="text-[clamp(2.6rem,7vw,5.2rem)] font-semibold leading-[0.95] tracking-tight">
            <span className="block overflow-hidden pb-1">
              <span data-hero-line className="block">
                Hi, I'm
              </span>
            </span>
            <span className="block overflow-hidden pb-2">
              <span data-hero-line className="text-gradient block">
                Sujal Shrestha.
              </span>
            </span>
          </h1>

          <p className="mt-5 font-mono text-base text-accent sm:text-lg">
            <span className="text-muted">&gt; </span>
            <span ref={roleRef}>{ROLE}</span>
            <span className="blink">▍</span>
          </p>

          <p data-reveal className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            I build modern, responsive and user-friendly web applications with{" "}
            <span className="text-fg">MongoDB, Express, React and Node.js</span> — turning ideas into
            working products while constantly sharpening my craft.
          </p>

          <div data-reveal className="mt-9 flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="group inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-medium text-ink transition hover:bg-accent-2"
            >
              View my work
              <FontAwesomeIcon
                icon={faArrowRight}
                className="text-sm transition-transform group-hover:translate-x-1"
              />
            </a>
            <button
              onClick={onResume}
              className="inline-flex items-center gap-2 rounded-full border border-line px-6 py-3 font-medium transition hover:border-fg"
            >
              <FontAwesomeIcon icon={faFileLines} className="text-sm text-muted" />
              Resume
            </button>
            <div className="ml-1 flex items-center gap-1">
              {[
                { href: socials.github, icon: faGithub, label: "GitHub" },
                { href: socials.linkedin, icon: faLinkedin, label: "LinkedIn" },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={s.label}
                  className="grid h-11 w-11 place-items-center rounded-full text-xl text-muted transition hover:bg-white/5 hover:text-fg"
                >
                  <FontAwesomeIcon icon={s.icon} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div data-portrait className="mx-auto w-full min-w-0 max-w-[520px]">
          <AsciiPortrait />
        </div>
      </div>

      <a
        href="#about"
        data-reveal
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-muted md:flex"
      >
        scroll
        <span className="h-10 w-px animate-pulse bg-linear-to-b from-muted to-transparent" />
      </a>
    </section>
  );
};

export default Hero;
