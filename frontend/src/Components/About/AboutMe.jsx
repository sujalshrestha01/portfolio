import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGraduationCap, faLayerGroup, faSeedling } from "@fortawesome/free-solid-svg-icons";
import SectionHeading from "../SectionHeading";
import { skills } from "../../datas.js";

const facts = [
  {
    icon: faGraduationCap,
    title: "BSc CSIT",
    text: "Currently studying at Swastik College.",
  },
  {
    icon: faLayerGroup,
    title: "MERN Stack",
    text: "End-to-end apps — from MongoDB schemas to React interfaces.",
  },
  {
    icon: faSeedling,
    title: "Always learning",
    text: "Exploring modern web tooling to stay aligned with industry standards.",
  },
];

const AboutMe = () => {
  return (
    <section id="about" className="relative py-28 sm:py-36">
      <div className="mx-auto max-w-6xl px-5">
        <SectionHeading index="01" label="About" title="Clean code, practical products." />

        <div className="grid gap-12 lg:grid-cols-[1.1fr_1fr]">
          <div className="space-y-6 text-lg leading-relaxed text-muted">
            <p data-reveal>
              I'm a developer building my career as a{" "}
              <span className="text-fg">MERN stack engineer</span>. I have hands-on experience with{" "}
              <span className="text-fg">React, Node.js, Express and MongoDB</span>, and I enjoy
              crafting <span className="text-fg">responsive, clean and practical</span> web
              applications.
            </p>
            <p data-reveal>
              I care about the details that make an interface feel right — sensible structure,
              fast load times and layouts that work on every screen. I'm constantly learning,
              improving and exploring modern web technologies.
            </p>
          </div>

          <div data-reveal className="rounded-2xl border border-line bg-ink-2 p-6 sm:p-8">
            <div className="mb-6 flex items-center justify-between font-mono text-xs text-muted">
              <span>
                <span className="text-accent">const</span> stack = {"{"}
              </span>
              <span>skills.js</span>
            </div>
            <div className="space-y-6">
              {skills.map((g) => (
                <div key={g.group}>
                  <p className="mb-3 font-mono text-xs uppercase tracking-widest text-muted">
                    {g.group}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {g.items.map((s) => (
                      <span
                        key={s}
                        className="rounded-lg border border-line bg-ink-3 px-3.5 py-2 text-sm text-fg transition hover:-translate-y-0.5 hover:border-accent hover:text-accent"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-6 font-mono text-xs text-muted">{"}"}</p>
          </div>
        </div>
        <div className="mt-12 grid gap-4 sm:grid-cols-3">
          {facts.map((f, i) => (
            <div
              key={f.title}
              data-reveal
              data-reveal-delay={i * 0.08}
              className="rounded-2xl border border-line bg-ink-2 p-5 transition-colors hover:border-accent/40"
            >
              <FontAwesomeIcon icon={f.icon} className="mb-4 text-accent" />
              <h3 className="font-medium text-fg">{f.title}</h3>
              <p className="mt-1.5 text-sm leading-snug text-muted">{f.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutMe;
