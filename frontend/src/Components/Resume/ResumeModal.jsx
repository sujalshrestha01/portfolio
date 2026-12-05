import { useEffect, useRef } from "react";
import gsap from "gsap";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDownload, faXmark } from "@fortawesome/free-solid-svg-icons";
import cv from "../../assets/sujal_shrestha.pdf";

export default function ResumeModal({ open, onClose }) {
  const overlay = useRef(null);
  const panel = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    gsap.fromTo(overlay.current, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 });
    gsap.fromTo(
      panel.current,
      { y: 40, scale: 0.97, autoAlpha: 0 },
      { y: 0, scale: 1, autoAlpha: 1, duration: 0.5, ease: "power3.out" }
    );
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={overlay}
      onClick={onClose}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label="Resume"
        onClick={(e) => e.stopPropagation()}
        className="flex h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-line bg-ink-2"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <span className="font-mono text-xs text-muted">~/sujal/resume.pdf</span>
          <div className="flex items-center gap-2">
            <a
              href={cv}
              download="Sujal_Shrestha_CV.pdf"
              className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-1.5 text-sm font-medium text-ink transition hover:bg-accent-2"
            >
              <FontAwesomeIcon icon={faDownload} className="text-xs" /> Download
            </a>
            <button
              onClick={onClose}
              aria-label="Close resume"
              className="grid h-8 w-8 place-items-center rounded-full border border-line text-muted transition hover:border-fg hover:text-fg"
            >
              <FontAwesomeIcon icon={faXmark} />
            </button>
          </div>
        </div>
        <iframe src={cv} title="Resume of Sujal Shrestha" className="w-full flex-1 bg-white" />
      </div>
    </div>
  );
}
