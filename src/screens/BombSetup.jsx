import { useEffect, useMemo, useState } from "react";
import ConnectInfo from "./ConnectInfo";
import { stepLabel } from "../config/flow";
import BombConnection from "./BombConnection";
import RoleSwitch from "./RoleSwitch";
import { DIFFICULTIES } from "../config/difficulty";
import { isAvailable } from "../config/modules";
import { checkModules } from "../lib/checkModules";
import { planRect } from "../lib/layout";
import { pollTestLayout, useBombModules } from "../lib/bombModules";
import { useBomb } from "../lib/bluetooth";
import { setPlan } from "../lib/plan";
import { SETUP_VIEW } from "../config/scene";
import { translate, useT } from "../lib/i18n";

const BATTERY = "battery";

const labelOf = (kind) => translate(`module.${kind}`);

// Assemble the bomb: shows the modules it carries and whether their number
// fits the chosen difficulty.
const BombSetup = ({ onChange }) => {
  const t = useT();
  // Redraws live whenever the bomb reports a change.
  const modules = useBombModules();
  // How many modules the bomb should carry: the chosen difficulty sets it.
  const [wanted, setWanted] = useState(DIFFICULTIES.normal.modules);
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

  const missing = target - count;
  const surplus = count - target;
  const note = !hasBattery
    ? t("setup.needBattery")
    : status === "missing"
      ? missing > 1 ? t("setup.addMany", { n: missing }) : t("setup.addOne")
      : status === "excess"
        ? surplus > 1 ? t("setup.removeMany", { n: surplus }) : t("setup.removeOne")
        : unknown.length
          ? t("setup.unknown")
          : t("setup.ready");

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
          label: labelOf(m.kind),
          state: state(m),
        })),
        ...ghosts.map((g) => ({
          x: g.x,
          y: g.y,
          kind: "ghost",
          label: t("module.ghost"),
          state: "ghost",
        })),
      ],
    });
  }, [modules, ghosts, extras, rect, status, t]);
  useEffect(() => () => setPlan(null), []);

  return (
    <div className="screen bs">
      <section className="bs-map-panel">
        <h1>{t("setup.title")}</h1>
      </section>

      <aside className="bs-side">
        <header className="bs-head">
          <span className="bs-label">{t("setup.config")}</span>
          <span className="bs-head-end">
            <span className="bs-label">{stepLabel(3)}</span>
            <button
            className="bs-info"
            aria-label={t("info.aria")}
            onClick={() => setInfo(true)}
          >
            i
            </button>
          </span>
        </header>

        <section className="bs-block bs-divided">
          <div
            className="bs-difficulty"
            role="radiogroup"
            aria-label={t("setup.difficulty")}
          >
            {Object.entries(DIFFICULTIES).map(([key, d]) => (
              <button
                key={key}
                role="radio"
                aria-checked={wanted === d.modules}
                className={wanted === d.modules ? "is-active" : ""}
                onClick={() => setWanted(d.modules)}
              >
                {t(`difficulty.${key}`)}
              </button>
            ))}
          </div>
        </section>

        <section className="bs-block bs-count">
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

        <section className="bs-block">
          <ul className="bs-list">
            <li className={hasBattery ? "" : "is-missing"}>
              <span>{t("setup.battery")}</span>
              <small>{hasBattery ? "1" : t("setup.batteryOff")}</small>
            </li>
            {installed.map(([kind, n]) => (
              <li key={kind} className={isAvailable(kind) ? "" : "is-bad"}>
                <span>{labelOf(kind)}</span>
                <small>{isAvailable(kind) ? n : t("setup.notAvailable")}</small>
              </li>
            ))}
          </ul>
        </section>

        <div className="bs-actions">
          <button
            className="btn btn-primary"
            disabled={!ready}
            onClick={() => onChange(RoleSwitch)}
          >
            {t("common.continue")}
          </button>
          <button className="btn" onClick={() => onChange(BombConnection)}>
            {t("common.back")}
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
  ...SETUP_VIEW,
  // The camera drifts a little with the mouse (world units; 0 turns it off).
  parallax: 0.15,
};

// Browser tab title: "Defuse It · Setup".
BombSetup.title = "title.setup";

export default BombSetup;
