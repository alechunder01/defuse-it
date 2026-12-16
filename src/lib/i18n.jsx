import { useCallback, useSyncExternalStore } from "react";
import { STRINGS } from "./translations";

// The interface language, remembered between visits. Same small-store idea as
// settings.js. Add a language by adding it to LANGUAGES and to each entry in
// STRINGS; add text by adding a key to every language.
export const LANGUAGES = ["en", "cs"];

const KEY = "language";
const listeners = new Set();

const read = () => {
  try {
    const saved = localStorage.getItem(KEY);
    if (LANGUAGES.includes(saved)) return saved;
  } catch {
    // Storage may be blocked; fall through to the browser language.
  }
  return navigator.language?.toLowerCase().startsWith("cs") ? "cs" : "en";
};

let language = read();

export const setLanguage = (next) => {
  language = next;
  document.documentElement.lang = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // The choice then lasts until the page closes.
  }
  listeners.forEach((fn) => fn());
};

document.documentElement.lang = language;

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const useLanguage = () => useSyncExternalStore(subscribe, () => language);

// Fills {n}-style placeholders.
const fill = (text, vars) =>
  vars ? text.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "") : text;

// Outside components: translate("start.play"). Inside components use useT(),
// which also re-renders when the language changes.
export const translate = (key, vars) =>
  fill(STRINGS[language][key] ?? STRINGS.en[key] ?? key, vars);

// const t = useT(); t("start.play"); t("step", { n: 1, total: 4 })
export const useT = () => {
  const lang = useLanguage();
  // A new function per language, so effects that use it re-run on a switch.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useCallback((key, vars) => translate(key, vars), [lang]);
};

// Text with <b>..</b>, <code>..</code> and <br/> turned into real elements.
export const rich = (text) =>
  text.split(/(<b>.*?<\/b>|<code>.*?<\/code>|<br\s*\/?>)/g).map((part, i) => {
    if (/^<br/.test(part)) return <br key={i} />;
    const m = part.match(/^<(b|code)>(.*)<\/\1>$/);
    if (!m) return part;
    return m[1] === "b" ? <strong key={i}>{m[2]}</strong> : <code key={i}>{m[2]}</code>;
  });
