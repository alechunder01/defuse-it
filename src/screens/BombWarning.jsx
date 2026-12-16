import { useState } from "react";
import StartScreen from "./StartScreen";
import BombConnection from "./BombConnection";
import Panel from "../components/Panel";
import { stepLabel } from "../config/flow";
import { rich, useT } from "../lib/i18n";

// A black screen before the bomb is set up. Two players: the defuser sets up
// the bomb and must never see the instructions that come later; the player who
// gives the instructions must never see the bomb.
const BombWarning = ({ onChange }) => {
  const t = useT();
  const [confirmed, setConfirmed] = useState(false);

  return (
    <div className="screen">
      <Panel label={t("warning.label")} tag={stepLabel(1)}>
        <h1 className="panel-title">{t("warning.title")}</h1>
        <p className="panel-text">{rich(t("warning.p1"))}</p>
        <p className="panel-text is-dim">{rich(t("warning.p2"))}</p>

        <label className="warning-confirm">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
          />
          {t("warning.confirm")}
        </label>

        <div className="bs-actions">
          <button
            className="btn btn-primary"
            disabled={!confirmed}
            onClick={() => onChange(BombConnection)}
          >
            {t("common.continue")}
          </button>
          <button className="btn" onClick={() => onChange(StartScreen)}>
            {t("common.back")}
          </button>
        </div>
      </Panel>
    </div>
  );
};

// Fully black behind this screen (handled by Overlay).
BombWarning.backdrop = 1;

// Browser tab title: "Defuse It · Warning".
BombWarning.title = "title.warning";

export default BombWarning;
