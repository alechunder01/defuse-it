import BombWarning from "./BombWarning";
import BombLoading from "./BombLoading";
import Panel from "../components/Panel";
import DebugButtons from "../components/DebugButtons";
import { stepLabel } from "../config/flow";
import { bluetoothSupported, connectBomb, useBomb } from "../lib/bluetooth";

const STEPS = ["Switch the bomb on", "Press Connect", "Choose the bomb in your browser's list"];

const STATE_TEXT = {
  idle: "Not connected",
  connecting: "Searching…",
  connected: "Connected",
  error: "Failed",
};

// Connects to the physical bomb over Bluetooth Low Energy (see lib/bluetooth.js
// and config/bluetooth.js). The browser opens its own device picker, and only
// from a click. The card is laid out like the setup sidebar.
const BombConnection = ({ onChange }) => {
  const { status, error, deviceName } = useBomb();
  const busy = status === "connecting";
  const ok = status === "connected";

  const connect = async () => {
    if (await connectBomb()) onChange(BombLoading);
  };

  return (
    <div className="screen screen-connection">
      <Panel label="Bomb connection · Bluetooth LE" tag={stepLabel(2)} className="connect-card">

        <div className="bs-block">
          <span className="bs-label">Connect</span>
          <ol className="bs-rules">
            {STEPS.map((text, i) => (
              <li key={text} className="bs-rule">
                <span className="bs-rule-name">{text}</span>
                <span className="bs-rule-count">{i + 1}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="bs-block">
          <span className="bs-label">Device</span>
          <div className={`bs-power ${ok ? "is-ok" : busy ? "is-busy" : "is-missing"}`}>
            <span className="bs-power-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m7 7 10 10-5 5V2l5 5L7 17" />
              </svg>
            </span>
            <span className="bs-power-name">{ok ? deviceName : "Bomb"}</span>
            <span className="bs-power-state">{STATE_TEXT[status]}</span>
          </div>
          {error && <p className="bs-summary is-bad">{error}</p>}
          {!bluetoothSupported && (
            <p className="bs-summary is-bad">No Bluetooth in this browser. Use Chrome or Edge.</p>
          )}
        </div>

        <div className="bs-actions">
          <button
            className="btn btn-primary"
            disabled={busy || !bluetoothSupported}
            onClick={connect}
          >
            {busy ? "Connecting…" : status === "error" ? "Try again" : "Connect"}
          </button>
          <button className="btn" onClick={() => onChange(BombWarning)}>
            Back
          </button>
        </div>
      </Panel>
      {/* Always shown for now, until the real connection is finished. */}
      <DebugButtons items={[{ label: "Skip connection", onClick: () => onChange(BombLoading) }]} />
    </div>
  );
};

// Dim the 3D scene behind this screen (handled by Overlay).
BombConnection.backdrop = 0.5;

// Browser tab title: "Defuse It · Connection".
BombConnection.title = "Connection";

export default BombConnection;
