import { useState } from "react";
import StartScreen from "./StartScreen";
import BombConnection from "./BombConnection";
import Panel from "../components/Panel";
import { stepLabel } from "../config/flow";

// A black screen before the bomb is set up. Two players: the defuser sets up
// the bomb and must never see the instructions that come later; the player who
// gives the instructions must never see the bomb.
const BombWarning = ({ onChange }) => {
  const [confirmed, setConfirmed] = useState(false);

  return (
    <div className="screen">
      <Panel label="Defuser only" tag={stepLabel(1)}>
        <h1 className="panel-title">Only the defuser sets up the bomb</h1>
        <p className="panel-text">
          The player who will <strong>defuse</strong> the bomb sets it up. The
          player giving the instructions must <strong>never see the bomb</strong>,
          so they should look away now.
        </p>
        <p className="panel-text is-dim">
          Assemble the bomb (the core has no battery, so the battery module must
          be connected or the bomb will not power on), choose the difficulty and
          press Continue, then hand the computer to the player giving the
          instructions. The defuser must not see what comes next.
        </p>

        <label className="warning-confirm">
          <input
            type="checkbox"
            checked={confirmed}
            onChange={(e) => setConfirmed(e.target.checked)}
          />
          I am the defuser, and the other player is not looking
        </label>

        <div className="bs-actions">
          <button
            className="btn btn-primary"
            disabled={!confirmed}
            onClick={() => onChange(BombConnection)}
          >
            Continue
          </button>
          <button className="btn" onClick={() => onChange(StartScreen)}>
            Back
          </button>
        </div>
      </Panel>
    </div>
  );
};

// Fully black behind this screen (handled by Overlay).
BombWarning.backdrop = 1;

// Browser tab title: "Defuse It · Warning".
BombWarning.title = "Warning";

export default BombWarning;
