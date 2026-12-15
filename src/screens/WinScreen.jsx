import StartScreen from "./StartScreen";
import Panel from "../components/Panel";

// Shown when the bomb reports that it was defused.
const WinScreen = ({ onChange }) => (
  <div className="screen screen-result is-win">
    <Panel label="Result" tag="Defused">
      <h1 className="panel-title">Bomb defused</h1>
      <p className="panel-text">Nice work, you both made it out.</p>
      <div className="bs-actions">
        <button className="btn btn-primary" onClick={() => onChange(StartScreen)}>
          Main menu
        </button>
      </div>
    </Panel>
  </div>
);

WinScreen.view = {
  position: [-3.87, 6.97, -7.325],
  target: [-1.73, -5, -25.8],
};

WinScreen.backdrop = 0.75;

// Browser tab title: "Defuse It · Defused".
WinScreen.title = "Defused";

export default WinScreen;
