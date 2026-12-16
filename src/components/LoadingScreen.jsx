import { useEffect, useState } from "react";
import { useProgress } from "@react-three/drei";
import { useT } from "../lib/i18n";

const MIN_MS = 600; // never flash by faster than this
const FADE_MS = 600; // keep in sync with .loading in index.css

// Covers the app until the 3D scene and the images are loaded, so the main
// menu opens on a finished scene. Calls onDone when it starts to fade out.
const LoadingScreen = ({ onDone }) => {
  const t = useT();
  const { progress, active, errors } = useProgress();
  const [logoReady, setLogoReady] = useState(false);
  const [minPassed, setMinPassed] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.onload = img.onerror = () => setLogoReady(true);
    img.src = "/logowhite.svg";
    const timer = setTimeout(() => setMinPassed(true), MIN_MS);
    return () => clearTimeout(timer);
  }, []);

  // A failed file must not trap the player here forever.
  const sceneReady = (progress >= 100 && !active) || errors.length > 0;

  useEffect(() => {
    if (leaving || !(sceneReady && logoReady && minPassed)) return;
    setLeaving(true);
    onDone();
  }, [sceneReady, logoReady, minPassed, leaving, onDone]);

  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => setGone(true), FADE_MS);
    return () => clearTimeout(timer);
  }, [leaving]);

  if (gone) return null;
  return (
    <div className={`loading ${leaving ? "is-leaving" : ""}`} role="status">
      <img src="/logowhite.svg" alt="" className="loading-logo" />
      <div className="loading-bar">
        <div className="loading-fill" style={{ width: `${Math.round(progress)}%` }} />
      </div>
      <p>{t("loading.progress", { n: Math.round(progress) })}</p>
    </div>
  );
};

export default LoadingScreen;
