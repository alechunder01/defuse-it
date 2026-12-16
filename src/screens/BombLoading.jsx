import { useEffect, useState } from "react";
import BombSetup from "./BombSetup";
import Panel from "../components/Panel";
import { stepLabel } from "../config/flow";
import { useT } from "../lib/i18n";
import { SETUP_VIEW } from "../config/scene";
import { loadModels } from "../components/modules";

const MIN_MS = 1500; // long enough to read, even when everything is cached

// Shown after connecting: loads the bomb setup and every 3D model, so the
// setup screen opens with everything ready instead of models popping in.
const BombLoading = ({ onChange }) => {
  const t = useT();
  const [progress, setProgress] = useState({ done: 0, total: 1 });

  useEffect(() => {
    let cancelled = false;
    const setup = fetch("/test.json")
      .then((res) => res.arrayBuffer())
      .catch(() => {});
    // A failed file must not trap the player here: it counts as done.
    const loads = [setup, ...loadModels()];
    setProgress({ done: 0, total: loads.length });
    loads.forEach((load) =>
      load.then(() => !cancelled && setProgress((p) => ({ ...p, done: p.done + 1 }))),
    );
    const minimum = new Promise((resolve) => setTimeout(resolve, MIN_MS));
    Promise.all([minimum, ...loads]).then(() => !cancelled && onChange(BombSetup));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const percent = Math.round((progress.done / progress.total) * 100);
  return (
    <div className="screen screen-bomb-loading" role="status">
      <Panel label={t("prepare.label")} tag={stepLabel(2)}>
        <h1 className="panel-title">{t("prepare.title")}</h1>
        <div className="loading-bar">
          <div className="loading-fill" style={{ width: `${percent}%` }} />
        </div>
        <p className="panel-text is-dim">{t("prepare.progress", { n: percent })}</p>
      </Panel>
    </div>
  );
};

// Same camera as the connection and setup screens, so it does not swing around.
BombLoading.view = SETUP_VIEW;

// Dim the 3D scene behind this screen (handled by Overlay).
BombLoading.backdrop = 0.25;

// Browser tab title: "Defuse It · Loading".
BombLoading.title = "title.loading";

export default BombLoading;
