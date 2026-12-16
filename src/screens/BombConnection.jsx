import BombWarning from "./BombWarning";
import BombLoading from "./BombLoading";
import DebugButtons from "../components/DebugButtons";
import { stepLabel } from "../config/flow";
import { useT } from "../lib/i18n";
import { SETUP_VIEW } from "../config/scene";
import { useEffect } from "react";
import { clearDebugConnection, connectBomb, debugConnection, useBomb } from "../lib/bluetooth";

const STEPS = ["connect.step1", "connect.step2", "connect.step3"];

// Connects to the physical bomb over Bluetooth Low Energy (see lib/bluetooth.js
// and config/bluetooth.js). The browser opens its own device picker, and only
// from a click. The card is laid out like the setup sidebar.
const BombConnection = ({ onChange }) => {
  const t = useT();
  const { status, error, unsupported, warning } = useBomb();
  // For now only the debug buttons decide this: the browser's real Bluetooth
  // support is ignored, so the states can be shown in any browser.
  const supported = !unsupported;
  useEffect(() => clearDebugConnection, []);
  const busy = status === "connecting";
  const ok = status === "connected";

  // One line, in the colour the hologram on the table has.
  let message = null;
  if (unsupported) message = { tone: "is-fail", text: t("connect.noBluetooth") };
  else if (warning) message = { tone: "is-bad", text: error };
  else if (status === "error") message = { tone: "is-fail", text: error };
  else if (ok) message = { tone: "is-ok", text: t("connect.connected") };
  else if (busy) message = { tone: "is-ok", text: t("connect.connecting") };

  const connect = async () => {
    if (await connectBomb()) onChange(BombLoading);
  };

  return (
    <div className="screen bs">
      <section className="bs-map-panel">
        <h1>{t("connect.label")}</h1>
      </section>

      <aside className="bs-side connect-card">
        <header className="bs-head">
          <span className="bs-label">Bluetooth</span>
          <span className="bs-label">{stepLabel(2)}</span>
        </header>

        <div className="bs-block bs-divided">
          <ol className="bs-rules">
            {STEPS.map((key, i) => (
              <li key={key} className="bs-rule">
                <span className="bs-rule-name">{t(key)}</span>
                <span className="bs-rule-count">{i + 1}</span>
              </li>
            ))}
          </ol>
        </div>

        {message && (
          <div className="bs-block">
            <p className={`bs-summary ${message.tone}`}>{message.text}</p>
          </div>
        )}

        <div className="bs-actions">
          <button
            className="btn btn-primary"
            disabled={busy || !supported}
            onClick={connect}
          >
            {busy ? t("connect.busy") : status === "error" ? t("connect.retry") : t("connect.connect")}
          </button>
          <button className="btn" onClick={() => onChange(BombWarning)}>
            {t("common.back")}
          </button>
        </div>
      </aside>
      {/* Always shown for now: they stand in for the bomb's states. */}
      <DebugButtons
        items={[
          { label: t("debug.connecting"), onClick: () => debugConnection("connecting") },
          { label: t("debug.connected"), onClick: () => debugConnection("connected") },
          { label: t("debug.failed"), onClick: () => debugConnection("failed") },
          { label: t("debug.unsupported"), onClick: () => debugConnection("unsupported") },
          { label: t("debug.blocked"), onClick: () => debugConnection("blocked") },
          { label: t("connect.skip"), onClick: () => onChange(BombLoading) },
        ]}
      />
    </div>
  );
};

// Same camera as the setup screen, so the glass has the scene to blur.
BombConnection.view = SETUP_VIEW;

// App draws the blinking modules on the table while this screen is open.
BombConnection.preview = true;

// Dim the 3D scene behind this screen (handled by Overlay).
BombConnection.backdrop = 0.25;

// Browser tab title: "Defuse It · Connection".
BombConnection.title = "title.connection";

export default BombConnection;
