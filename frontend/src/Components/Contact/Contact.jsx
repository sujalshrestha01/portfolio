import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFacebook, faGithub, faInstagram, faLinkedin } from "@fortawesome/free-brands-svg-icons";
import { faArrowRight, faCircleCheck, faCircleExclamation } from "@fortawesome/free-solid-svg-icons";
import SectionHeading from "../SectionHeading";
import { socials } from "../../datas.js";

const links = [
  { href: socials.linkedin, icon: faLinkedin, label: "LinkedIn", handle: "sujal-shrestha" },
  { href: socials.github, icon: faGithub, label: "GitHub", handle: "sujalshrestha01" },
  { href: socials.instagram, icon: faInstagram, label: "Instagram", handle: "@sujal.sht" },
  { href: socials.facebook, icon: faFacebook, label: "Facebook", handle: "sujal.shrestha" },
];

const inputCls =
  "w-full rounded-xl border border-line bg-ink-3/60 px-4 py-3 text-fg placeholder:text-muted/60 outline-none transition focus:border-accent focus:bg-ink-3";

const Contact = () => {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState("idle"); // idle | sending | sent | error

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        setStatus("sent");
        setForm({ name: "", email: "", message: "" });
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <section id="contact" className="relative overflow-hidden py-28 sm:py-36">
      <div className="pointer-events-none absolute bottom-0 left-1/2 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-accent/[0.07] blur-[140px]" />
      <div className="relative mx-auto max-w-6xl px-5">
        <SectionHeading index="03" label="Contact" title="Let's build something together.">
          Have a project, an opportunity or just want to say hi? My inbox is always open.
        </SectionHeading>

        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
          <ul className="space-y-3">
            {links.map((l, i) => (
              <li key={l.label} data-reveal data-reveal-delay={i * 0.06}>
                <a
                  href={l.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between rounded-2xl border border-line bg-ink-2 px-5 py-4 transition hover:border-accent/50"
                >
                  <span className="flex items-center gap-4">
                    <FontAwesomeIcon icon={l.icon} className="text-xl text-muted transition group-hover:text-accent" />
                    <span>
                      <span className="block font-medium">{l.label}</span>
                      <span className="block font-mono text-xs text-muted">{l.handle}</span>
                    </span>
                  </span>
                  <FontAwesomeIcon
                    icon={faArrowRight}
                    className="-rotate-45 text-sm text-muted transition group-hover:rotate-0 group-hover:text-accent"
                  />
                </a>
              </li>
            ))}
          </ul>

          <form
            data-reveal
            onSubmit={onSubmit}
            className="space-y-4 rounded-2xl border border-line bg-ink-2 p-6 sm:p-8"
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="mb-2 block font-mono text-xs uppercase tracking-widest text-muted">Name</span>
                <input
                  className={inputCls}
                  placeholder="Your name"
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  autoComplete="name"
                />
              </label>
              <label className="block">
                <span className="mb-2 block font-mono text-xs uppercase tracking-widest text-muted">Email</span>
                <input
                  className={inputCls}
                  placeholder="you@example.com"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                />
              </label>
            </div>
            <label className="block">
              <span className="mb-2 block font-mono text-xs uppercase tracking-widest text-muted">Message</span>
              <textarea
                className={`${inputCls} min-h-36 resize-y`}
                placeholder="Tell me about your project…"
                name="message"
                value={form.message}
                onChange={handleChange}
                required
              />
            </label>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="submit"
                disabled={status === "sending"}
                className="group inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 font-medium text-ink transition hover:bg-accent-2 disabled:cursor-wait disabled:opacity-70"
              >
                {status === "sending" ? "Sending…" : "Send message"}
                <FontAwesomeIcon
                  icon={faArrowRight}
                  className="text-sm transition-transform group-hover:translate-x-1"
                />
              </button>
              <p aria-live="polite" className="text-sm">
                {status === "sent" && (
                  <span className="text-emerald-400">
                    <FontAwesomeIcon icon={faCircleCheck} /> Message sent — I'll get back to you soon.
                  </span>
                )}
                {status === "error" && (
                  <span className="text-red-400">
                    <FontAwesomeIcon icon={faCircleExclamation} /> Couldn't send. Please try again.
                  </span>
                )}
              </p>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

export default Contact;
