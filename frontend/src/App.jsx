import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import Navbar from "./Components/Navbar/Navbar";
import Hero from "./Components/Hero/Hero";
import TechMarquee from "./Components/Hero/TechMarquee";
import AboutMe from "./Components/About/AboutMe";
import Projects from "./Components/Projects/Projects";
import Contact from "./Components/Contact/Contact";
import Footer from "./Components/Footer/Footer";
import ResumeModal from "./Components/Resume/ResumeModal";

gsap.registerPlugin(ScrollTrigger, useGSAP);

function App() {
  const [resumeOpen, setResumeOpen] = useState(false);
  const root = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // generic scroll reveal for anything tagged data-reveal (hero handles its own intro)
        gsap.utils.toArray("main section:not(#hero) [data-reveal]").forEach((el) => {
          gsap.fromTo(
            el,
            { autoAlpha: 0, y: 36 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.9,
              ease: "power3.out",
              delay: Number(el.dataset.revealDelay || 0),
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            }
          );
        });
      });
    },
    { scope: root }
  );

  return (
    <div ref={root} className="noise relative min-h-screen">
      <Navbar onResume={() => setResumeOpen(true)} />
      <main>
        <Hero onResume={() => setResumeOpen(true)} />
        <TechMarquee />
        <AboutMe />
        <Projects />
        <Contact />
      </main>
      <Footer />
      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
    </div>
  );
}

export default App;
