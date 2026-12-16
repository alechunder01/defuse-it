import { useEffect, useRef, useState } from "react";
import { LANGUAGES, setLanguage, useLanguage, useT } from "../lib/i18n";

// Small flags, drawn inline so there is nothing to load.
const FLAGS = {
  en: (
    <svg viewBox="0 0 60 40" aria-hidden="true">
      <rect width="60" height="40" fill="#012169" />
      <path d="M0 0 60 40M60 0 0 40" stroke="#fff" strokeWidth="8" />
      <path d="M0 0 60 40M60 0 0 40" stroke="#C8102E" strokeWidth="3" />
      <path d="M30 0v40M0 20h60" stroke="#fff" strokeWidth="13" />
      <path d="M30 0v40M0 20h60" stroke="#C8102E" strokeWidth="8" />
    </svg>
  ),
  cs: (
    <svg viewBox="0 0 60 40" aria-hidden="true">
      <rect width="60" height="20" fill="#fff" />
      <rect y="20" width="60" height="20" fill="#D7141A" />
      <path d="M0 0 30 20 0 40z" fill="#11457E" />
    </svg>
  ),
};

const NAMES = { en: "English", cs: "Čeština" };

// A dropdown for the bottom left corner of the main menu. The list stays in the
// page and eases open (see .lang-menu in index.css), opening upwards.
const LanguageSwitcher = () => {
  const current = useLanguage();
  const t = useT();
  const [open, setOpen] = useState(false);
  const box = useRef();

  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (e.type === "keydown" ? e.key === "Escape" : !box.current?.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div className={`lang${open ? " is-open" : ""}`} ref={box}>
      <button
        className="lang-btn lang-toggle"
        onClick={() => setOpen(!open)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={t("lang.label")}
      >
        {FLAGS[current]}
        <span>{current}</span>
        <svg className="lang-caret" viewBox="0 0 10 6" aria-hidden="true">
          <path d="m1 5 4-4 4 4" fill="none" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>
      <ul className="lang-menu" role="listbox" aria-label={t("lang.label")} inert={!open}>
        {LANGUAGES.map((code) => (
          <li key={code} role="option" aria-selected={code === current}>
            <button
              className={`lang-option${code === current ? " is-active" : ""}`}
              onClick={() => {
                setLanguage(code);
                setOpen(false);
              }}
            >
              {FLAGS[code]}
              <span>{NAMES[code]}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default LanguageSwitcher;
