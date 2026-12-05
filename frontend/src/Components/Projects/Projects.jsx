import { useRef } from "react";
import gsap from "gsap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowUpRightFromSquare } from "@fortawesome/free-solid-svg-icons";
import { faGithub } from "@fortawesome/free-brands-svg-icons";
import SectionHeading from "../SectionHeading";
import { datas, socials } from "../../datas.js";

function ProjectCard({ project, index, featured }) {
  const card = useRef(null);

  // gentle 3D tilt that follows the cursor
  const onMove = (e) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = card.current.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    gsap.to(card.current, {
      rotateY: px * 6,
      rotateX: -py * 6,
      transformPerspective: 1000,
      duration: 0.5,
      ease: "power2.out",
    });
  };
  const onLeave = () =>
    gsap.to(card.current, { rotateX: 0, rotateY: 0, duration: 0.7, ease: "power3.out" });

  const hasRepo = project.githubLink.includes("github.com");

  return (
    <article
      data-reveal
      data-reveal-delay={(index % 2) * 0.1}
      className={featured ? "md:col-span-2" : ""}
    >
      <div
        ref={card}
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        className="group relative overflow-hidden rounded-2xl border border-line bg-ink-2 transition-colors hover:border-accent/40"
      >
        <a
          href={project.liveLink}
          target="_blank"
          rel="noreferrer"
          className={`relative block overflow-hidden ${featured ? "aspect-16/10 md:aspect-21/9" : "aspect-16/10"}`}
        >
          <img
            src={project.img}
            alt={`${project.title} screenshot`}
            loading="lazy"
            className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
          <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-ink-2 via-transparent to-transparent opacity-80" />
        </a>

        <div className="flex items-end justify-between gap-4 p-6">
          <div>
            <p className="mb-2 font-mono text-xs text-accent">
              {String(index + 1).padStart(2, "0")} — {project.info}
            </p>
            <h3 className="text-2xl font-semibold tracking-tight">{project.title}</h3>
          </div>
          <div className="flex shrink-0 gap-2">
            {hasRepo && (
              <a
                href={project.githubLink}
                target="_blank"
                rel="noreferrer"
                aria-label={`${project.title} source code`}
                className="grid h-10 w-10 place-items-center rounded-full border border-line text-muted transition hover:border-fg hover:text-fg"
              >
                <FontAwesomeIcon icon={faGithub} />
              </a>
            )}
            <a
              href={project.liveLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-full bg-fg px-4 text-sm font-medium text-ink transition group-hover:bg-accent"
            >
              Live
              <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="text-xs" />
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}

const Projects = () => {
  return (
    <section id="projects" className="relative py-28 sm:py-36">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHeading index="02" label="Selected work" title="Things I've built.">
          A few projects that show how I approach UI, state management and full-stack work.
        </SectionHeading>

        <div className="grid gap-6 md:grid-cols-2">
          {datas.map((p, i) => (
            <ProjectCard key={p.id} project={p} index={i} featured={i === 0} />
          ))}
        </div>

        <div data-reveal className="mt-14 flex justify-center">
          <a
            href={socials.github}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-3 rounded-full border border-line px-6 py-3 text-sm transition hover:border-fg"
          >
            <FontAwesomeIcon icon={faGithub} />
            More on GitHub
          </a>
        </div>
      </div>
    </section>
  );
};

export default Projects;
