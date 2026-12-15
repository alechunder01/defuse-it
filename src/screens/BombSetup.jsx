import { useEffect, useMemo, useState } from "react";
import ConnectInfo from "./ConnectInfo";
import { stepLabel } from "../config/flow";
import BombRotation from "./BombRotation";
import BombConnection from "./BombConnection";
import RoleSwitch from "./RoleSwitch";
import { DIFFICULTIES, MAX_MODULES, MIN_MODULES } from "../config/difficulty";
import { MODULES, isAvailable } from "../config/modules";
import { checkModules } from "../lib/checkModules";
import { planRect } from "../lib/layout";
import { pollTestLayout, useBombModules } from "../lib/bombModules";
import { useBomb } from "../lib/bluetooth";
import { setPlan } from "../lib/plan";

const BATTERY = "battery";

const labelOf = (kind) => MODULES.find((m) => m.kind === kind)?.label ?? kind;

// Assemble the bomb: shows the modules it carries and whether their number
// fits the chosen difficulty.
const BombSetup = ({ onChange }) => {
  // Redraws live whenever the bomb reports a change.
  const modules = useBombModules();
  // How many modules the bomb should carry: a difficulty sets it, and so does
  // the slider.
  const [wanted, setWanted] = useState(DIFFICULTIES.medium.modules);
  const [info, setInfo] = useState(false);

  // Connected over Bluetooth, the bomb pushes its modules itself. Without it,
  // the stand-in layout file is re-read every second.
  const { status: link } = useBomb();
  useEffect(() => (link === "connected" ? undefined : pollTestLayout()), [link]);

  const parts = useMemo(
    () => modules.filter((m) => m.kind !== "core" && m.kind !== BATTERY),
    [modules],
  );
  const { count, target, status, unknown } = checkModules(parts, wanted);

  // Players may build any shape. Too many modules: the ones farthest from
  // the core are the extras, since removing those keeps the rest connected.
  const dist = (m) => Math.abs(m.x) + Math.abs(m.y);
  const extras = useMemo(
    () => new Set([...parts].sort((a, b) => dist(a) - dist(b)).slice(target)),
    [parts, target],
  );

  // Too few modules: placeholders for the ones still needed, chosen so that
  // together with the existing modules they fill out a rectangle.
  const rect = useMemo(
    () => (modules.length ? planRect(modules, target + 2) : null),
    [modules, target],
  );
  const ghosts = useMemo(() => {
    if (!rect || status !== "missing") return [];
    const taken = new Set(modules.map((m) => `${m.x},${m.y}`));
    const empty = [];
    for (let y = rect.y0 + rect.h - 1; y >= rect.y0; y--)
      for (let x = rect.x0; x < rect.x0 + rect.w; x++)
        if (!taken.has(`${x},${y}`)) empty.push({ x, y });
    // Only as many as are needed. Each one touches the bomb (or the one chosen
    // before it), so there is never a gap; among those, the front of the bomb
    // (the side facing the player, lower y) goes first, then nearest the core.
    // A spare cell of a bigger rectangle stays empty.
    const filled = new Set(taken);
    const chosen = [];
    const touches = (c) =>
      [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => filled.has(`${c.x + dx},${c.y + dy}`));
    for (let n = target - count; n > 0 && empty.length; n--) {
      const near = empty.filter(touches);
      const pool = near.length ? near : empty;
      const pick = pool.reduce((best, c) => ((c.y - best.y || dist(c) - dist(best)) < 0 ? c : best));
      chosen.push(pick);
      filled.add(`${pick.x},${pick.y}`);
      empty.splice(empty.indexOf(pick), 1);
    }
    return chosen;
  }, [modules, rect, status, target, count]);

  // The battery (blank module) is always needed but not counted.
  const hasBattery = modules.some((m) => m.kind === BATTERY);
  const ready = status === "ok" && unknown.length === 0 && hasBattery;

  // Installed modules, grouped by kind.
  const installed = useMemo(() => {
    const counts = {};
    for (const m of parts) counts[m.kind] = (counts[m.kind] ?? 0) + 1;
    return Object.entries(counts);
  }, [parts]);

  const note = !hasBattery
    ? "Connect the battery module"
    : status === "missing"
      ? `Add ${target - count} more module${target - count > 1 ? "s" : ""}`
      : status === "excess"
        ? `Remove ${count - target} module${count - target > 1 ? "s" : ""}`
        : unknown.length
          ? "Some modules are not available"
          : "The bomb is ready";

  // Hand the plan to the 3D scene, which draws it on the table.
  useEffect(() => {
    if (!modules.length) return;
    const state = (m) =>
      m.kind === "core"
        ? "core"
        : extras.has(m) || !isAvailable(m.kind)
          ? "bad"
          : "ok";
    setPlan({
      rect: status === "missing" ? rect : null, // dashed outline of the rectangle to fill
      items: [
        ...modules.map((m) => ({
          x: m.x,
          y: m.y,
          kind: m.kind,
          label: m.kind === "core" ? "Core" : labelOf(m.kind),
          state: state(m),
        })),
        ...ghosts.map((g) => ({
          x: g.x,
          y: g.y,
          kind: "ghost",
          label: "+ module",
          state: "ghost",
        })),
      ],
    });
  }, [modules, ghosts, extras, rect, status]);
  useEffect(() => () => setPlan(null), []);

  return (
    <div className="screen bs">
      <section className="bs-map-panel">
        <h1>Bomb setup</h1>
        <BombRotation />
      </section>

      <aside className="bs-side">
        <header className="bs-head">
          <span className="bs-label">Configuration</span>
          <span className="bs-head-end">
            <span className="bs-label">{stepLabel(3)}</span>
            <button
            className="bs-info"
            aria-label="How to connect the modules"
            onClick={() => setInfo(true)}
          >
            i
            </button>
          </span>
        </header>

        <section className="bs-block">
          <span className="bs-label">Difficulty</span>
          <div
            className="bs-difficulty"
            role="radiogroup"
            aria-label="Difficulty"
          >
            {Object.entries(DIFFICULTIES).map(([key, d]) => (
              <button
                key={key}
                role="radio"
                aria-checked={wanted === d.modules}
                className={wanted === d.modules ? "is-active" : ""}
                onClick={() => setWanted(d.modules)}
              >
                {d.label}
              </button>
            ))}
          </div>
          <label className="bs-slider">
            <span className="bs-label">Custom</span>
            <input
              type="range"
              min={MIN_MODULES}
              max={MAX_MODULES}
              step={1}
              value={wanted}
              aria-label="Number of modules"
              onChange={(e) => setWanted(Number(e.target.value))}
            />
            <output>{wanted}</output>
          </label>
        </section>

        <section className="bs-block bs-count">
          <span className="bs-label">Modules</span>
          <div className="bs-count-number">
            {count}
            <span>/ {target}</span>
          </div>
          <div className="bs-slots" aria-hidden="true">
            {Array.from({ length: Math.max(count, target) }, (_, i) => (
              <span
                key={i}
                className={
                  i >= target
                    ? "is-excess"
                    : i < count
                      ? "is-filled"
                      : "is-empty"
                }
              />
            ))}
          </div>
          <p className={`bs-summary ${ready ? "is-ok" : "is-bad"}`}>{note}</p>
        </section>

        {installed.length > 0 && (
          <section className="bs-block">
            <span className="bs-label">Installed</span>
            <ul className="bs-rules">
              {installed.map(([kind, n]) => (
                <li
                  key={kind}
                  className={`bs-rule ${isAvailable(kind) ? "is-ok" : "is-excess"}`}
                >
                  <span className="bs-rule-name">{labelOf(kind)}</span>
                  <span className="bs-rule-count">
                    {!isAvailable(kind) && (
                      <span className="bs-rule-note">Not available</span>
                    )}
                    ×{n}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="bs-block">
          <span className="bs-label">Power</span>
          <div className={`bs-power ${hasBattery ? "is-ok" : "is-missing"}`}>
            <span className="bs-power-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="16" height="16">
                <path d="M13 2 4 14h6l-1 8 9-12h-6z" fill="currentColor" />
              </svg>
            </span>
            <span className="bs-power-name">Battery module</span>
            <span className="bs-power-state">
              {hasBattery ? "Connected" : "Not connected"}
            </span>
          </div>
        </section>

        <div className="bs-actions">
          <button
            className="btn btn-primary"
            disabled={!ready}
            onClick={() => onChange(RoleSwitch)}
          >
            Continue
          </button>
          <button className="btn" onClick={() => onChange(BombConnection)}>
            Back
          </button>
        </div>
      </aside>

      {info && <ConnectInfo onClose={() => setInfo(false)} />}
    </div>
  );
};

// Dim the scene only a little: the bomb plan stands on the table behind.
BombSetup.backdrop = 0.25;

// Camera looks at the table from the front, with the plan on the left and the
// side panel on the right.
BombSetup.view = {
  position: [0.295, 0.46, 0.84],
  target: [0.255, -0.03, -0.01],
  // The camera drifts a little with the mouse (world units; 0 turns it off).
  parallax: 0.15,
};

// Browser tab title: "Defuse It · Setup".
BombSetup.title = "Setup";

export default BombSetup;
