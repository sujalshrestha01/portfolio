import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowUp } from "@fortawesome/free-solid-svg-icons";

export default function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-muted sm:flex-row">
        <p>
          © {new Date().getFullYear()} Sujal Shrestha. Built with React, Tailwind & GSAP.
        </p>
        <a
          href="#hero"
          className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest transition hover:text-accent"
        >
          Back to top <FontAwesomeIcon icon={faArrowUp} />
        </a>
      </div>
    </footer>
  );
}
