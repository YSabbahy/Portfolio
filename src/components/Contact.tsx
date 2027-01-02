import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Reveal from "./Reveal";
import MagneticButton from "./MagneticButton";

const EMAIL = "yh1410@fayoum.edu.eg";

function useCairoTime() {
  const format = () => {
    try {
      return new Intl.DateTimeFormat("en-GB", {
        timeZone: "Africa/Cairo",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }).format(new Date());
    } catch {
      return null;
    }
  };
  const [time, setTime] = useState<string | null>(format);
  useEffect(() => {
    const id = window.setInterval(() => setTime(format()), 30000);
    return () => clearInterval(id);
  }, []);
  return time;
}

export default function Contact() {
  const [copied, setCopied] = useState(false);
  const localTime = useCairoTime();

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <section
      className="section-block px-6 md:px-16 max-w-7xl mx-auto relative z-10 py-14 sm:py-16 md:py-24"
      data-index="08"
      id="contact"
    >
      <Reveal className="contact-panel">
        <div className="max-w-2xl relative z-10">
          <div className="flex flex-wrap items-center gap-3">
            <span className="section-eyebrow">Get in touch</span>
            {localTime && (
              <span className="contact-clock" aria-label={`Local time in Fayoum, Egypt: ${localTime}`}>
                <span className="contact-clock-dot" aria-hidden="true" />
                Fayoum, EG · {localTime}
              </span>
            )}
          </div>
          <h2 className="font-display text-3xl sm:text-5xl font-bold text-white mt-3 leading-tight">
            Let's build your next interface.
          </h2>
          <p className="text-gray-400 mt-4 max-w-lg">
            Open to freelance work and full-time roles. The fastest way to reach me is email or
            WhatsApp.
          </p>
          <div className="flex flex-wrap gap-3 mt-8">
            <MagneticButton
              href={`mailto:${EMAIL}`}
              className="bg-red-600 hover:bg-red-500 text-white font-medium px-6 py-3 rounded-full text-sm transition-colors shadow-lg shadow-red-900/40 active:scale-95"
            >
              Email Me
            </MagneticButton>
            <MagneticButton
              href="https://wa.me/201015155161"
              target="_blank"
              rel="noopener noreferrer"
              className="contact-btn-secondary font-medium px-6 py-3 rounded-full text-sm transition-colors active:scale-95"
            >
              WhatsApp
            </MagneticButton>
            <button
              type="button"
              onClick={copyEmail}
              className="contact-copy-btn"
              aria-live="polite"
            >
              {copied ? "Copied ✓" : "Copy Email"}
            </button>
          </div>
          <p className="mt-6 text-sm text-gray-400 font-mono">
            <Link to="/resume" className="resume-inline-link">
              View interactive resume →
            </Link>
          </p>
        </div>
        <div className="contact-links relative z-10">
          <a className="contact-link" href={`mailto:${EMAIL}`}>
            <span className="contact-link-label">Email</span>
            <span className="contact-link-value">
              yh1410@<wbr />
              fayoum.edu.eg
            </span>
          </a>
          <a
            className="contact-link"
            href="https://wa.me/201015155161"
            rel="noopener noreferrer"
            target="_blank"
          >
            <span className="contact-link-label">WhatsApp</span>
            <span className="contact-link-value">+20 101 515 5161</span>
          </a>
          <a
            className="contact-link"
            href="https://www.linkedin.com/in/youssef-sabbahy-cs"
            rel="noopener noreferrer"
            target="_blank"
          >
            <span className="contact-link-label">LinkedIn</span>
            <span className="contact-link-value">/in/youssef-sabbahy-cs</span>
          </a>
          <a
            className="contact-link"
            href="https://github.com/YSabbahy"
            rel="noopener noreferrer"
            target="_blank"
          >
            <span className="contact-link-label">GitHub</span>
            <span className="contact-link-value">/YSabbahy</span>
          </a>
          <a className="contact-link" href="https://codeforces.com/profile/YSabbahy" target="_blank" rel="noopener noreferrer">
            <span className="contact-link-label">Codeforces</span>
            <span className="contact-link-value">Pupil · max 1356</span>
          </a>
        </div>
      </Reveal>
    </section>
  );
}
