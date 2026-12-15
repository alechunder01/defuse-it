import { useEffect, useRef, useState } from "react";

const DURATION = 450; // ms, keep in sync with --screen-fade in index.css

// The HTML layer drawn over the 3D canvas. Shows the active screen, fading the
// old one out before the new one fades in.
const Overlay = ({ Screen, onChange }) => {
  const [shown, setShown] = useState(() => Screen);
  const [leaving, setLeaving] = useState(false);
  const timer = useRef();

  useEffect(() => {
    if (Screen === shown) return;
    setLeaving(true);
    timer.current = setTimeout(() => {
      setShown(() => Screen);
      setLeaving(false);
    }, DURATION);
    return () => clearTimeout(timer.current);
  }, [Screen, shown]);

  const Current = shown;
  return (
    <div className="overlay">
      <div
        className="overlay-backdrop"
        style={{ opacity: Number(Screen.backdrop ?? 0) }}
      />
      <div
        key={Current.name}
        className={`screen-transition ${leaving ? "is-leaving" : "is-entering"}`}
      >
        <Current onChange={leaving ? () => {} : onChange} />
      </div>
    </div>
  );
};

export default Overlay;
