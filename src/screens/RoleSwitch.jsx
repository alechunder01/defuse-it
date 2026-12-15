import { useState } from "react";
import Instructions from "./Instructions";
import Panel from "../components/Panel";
import { stepLabel } from "../config/flow";

// A black screen between the two roles: the defuser has set up the bomb and now
// hands the computer to the player giving the instructions, who must never see
// the bomb. There is no way back from here.
const RoleSwitch = ({ onChange }) => {
  const [confirmed, setConfirmed] = useState(false);

  return (
    <div className="screen">
      <Panel label="Hand over" tag={stepLabel(4)}>
        <h1 className="panel-title">Hand over the computer</h1>
        <p className="panel-text">
          Give the computer to the player who will give the instructions. The
          defuser must <strong>look away</strong> and not see what comes next.
        </p>

        <label className="warning-confirm">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
          />
          I give the instructions, and the defuser is not looking
        </label>

        <div className="bs-actions">
          <button
            className="btn btn-primary"
            disabled={!confirmed}
            onClick={() => onChange(Instructions)}
          >
            Continue
          </button>
        </div>
      </Panel>
    </div>
  );
};

// Fully black behind this screen (handled by Overlay).
RoleSwitch.backdrop = 1;

// Browser tab title: "Defuse It · Hand over".
RoleSwitch.title = "Hand over";

export default RoleSwitch;
