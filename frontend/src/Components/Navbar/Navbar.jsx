import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBars, faXmark } from "@fortawesome/free-solid-svg-icons";

const LINKS = [
  { id: "hero", label: "Home" },
  { id: "about", label: "About" },
  { id: "projects", label: "Work" },
  { id: "contact", label: "Contact" },
];

const Navbar = ({ onResume }) => {
  const [menu, setMenu] = useState(false);
  const [active, setActive] = useState("hero");
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef(null);
  const drawerRef = useRef(null);

  useGSAP(() => {
    gsap.from(navRef.current, {
      y: -40,
      autoAlpha: 0,
      duration: 0.9,
      delay: 0.2,
      ease: "power3.out",
    });
  });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" }
    );
    LINKS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!drawerRef.current) return;
    if (menu) {
      gsap.to(drawerRef.current, { xPercent: 0, duration: 0.5, ease: "power3.out" });
      gsap.fromTo(
        drawerRef.current.querySelectorAll("li"),
        { x: 30, autoAlpha: 0 },
        { x: 0, autoAlpha: 1, stagger: 0.06, delay: 0.1, duration: 0.4 }
      );
    } else {
      gsap.to(drawerRef.current, { xPercent: 105, duration: 0.4, ease: "power3.in" });
    }
  }, [menu]);

  const close = () => setMenu(false);

  return (
    <>
      <header ref={navRef} className="fixed inset-x-0 top-4 z-50 px-4">
        <nav
          className={`mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full border px-5 transition-all duration-500 ${
            scrolled
              ? "border-line bg-ink-2/75 shadow-lg shadow-black/30 backdrop-blur-xl"
              : "border-transparent bg-transparent"
          }`}
        >
          <a href="#hero" className="font-mono text-sm font-bold tracking-tight">
            sujal<span className="text-accent">.dev</span>
            <span className="blink text-accent">_</span>
          </a>

          <ul className="hidden items-center gap-1 sm:flex">
            {LINKS.map(({ id, label }) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  className={`relative rounded-full px-4 py-2 text-sm transition-colors ${
                    active === id ? "text-fg" : "text-muted hover:text-fg"
                  }`}
                >
                  {active === id && (
                    <span className="absolute inset-0 -z-10 rounded-full bg-white/[0.06]" />
                  )}
                  {label}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            <button
              onClick={onResume}
              className="hidden rounded-full border border-line px-4 py-1.5 text-sm text-fg transition hover:border-accent hover:text-accent sm:block"
            >
              Resume
            </button>
            <button
              onClick={() => setMenu(true)}
              aria-label="Open menu"
              className="grid h-9 w-9 place-items-center rounded-full border border-line sm:hidden"
            >
              <FontAwesomeIcon icon={faBars} />
            </button>
          </div>
        </nav>
      </header>

      {/* mobile drawer (clipped container so the off-screen panel never widens the page) */}
      <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden sm:hidden">
      <div
        onClick={close}
        className={`absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity ${
          menu ? "pointer-events-auto opacity-100" : "opacity-0"
        }`}
      />
      <aside
        ref={drawerRef}
        style={{ transform: "translateX(105%)" }}
        className="pointer-events-auto absolute right-0 top-0 flex h-dvh w-[75%] max-w-xs flex-col border-l border-line bg-ink-2 p-6"
        aria-hidden={!menu}
      >
        <button
          onClick={close}
          aria-label="Close menu"
          className="mb-10 grid h-9 w-9 place-items-center self-end rounded-full border border-line"
        >
          <FontAwesomeIcon icon={faXmark} />
        </button>
        <ul className="flex flex-col gap-2">
          {LINKS.map(({ id, label }, i) => (
            <li key={id}>
              <a
                href={`#${id}`}
                onClick={close}
                className="flex items-baseline gap-3 py-2 text-2xl font-medium"
              >
                <span className="font-mono text-xs text-accent">0{i + 1}</span>
                {label}
              </a>
            </li>
          ))}
          <li>
            <button
              onClick={() => {
                close();
                onResume();
              }}
              className="mt-6 w-full rounded-full bg-accent py-3 font-medium text-ink"
            >
              View Resume
            </button>
          </li>
        </ul>
      </aside>
      </div>
    </>
  );
};

export default Navbar;
