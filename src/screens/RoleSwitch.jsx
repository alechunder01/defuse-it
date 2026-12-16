import { useState } from "react";
import Instructions from "./Instructions";
import Panel from "../components/Panel";
import { stepLabel } from "../config/flow";
import { rich, useT } from "../lib/i18n";

// A black screen between the two roles: the defuser has set up the bomb and now
// hands the computer to the player giving the instructions, who must never see
// the bomb. There is no way back from here.
const RoleSwitch = ({ onChange }) => {
  const t = useT();
  const [confirmed, setConfirmed] = useState(false);

  return (
    <div className="screen">
      <Panel label={t("handover.label")} tag={stepLabel(4)}>
        <h1 className="panel-title">{t("handover.title")}</h1>
        <p className="panel-text">{rich(t("handover.text"))}</p>

        <label className="warning-confirm">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
          />
          {t("handover.confirm")}
        </label>

        <div className="bs-actions">
          <button
            className="btn btn-primary"
            disabled={!confirmed}
            onClick={() => onChange(Instructions)}
          >
            {t("common.continue")}
          </button>
        </div>
      </Panel>
    </div>
  );
};

// Fully black behind this screen (handled by Overlay).
RoleSwitch.backdrop = 1;

// Browser tab title: "Defuse It · Hand over".
RoleSwitch.title = "title.handover";

export default RoleSwitch;
