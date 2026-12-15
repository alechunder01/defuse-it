import StartScreen from "./StartScreen";
import Panel from "../components/Panel";
// Shown when the bomb reports that it exploded. The camera turns to the X on
// the ground and App plays the explosion there. The screen stays clear while
// it burns, then slowly goes dark and says that you lost.
const ExplodedScreen = ({ onChange }) => (
  <div className="screen screen-result is-exploded">
    <div className="exploded-dim" />
    <Panel label="Result" tag="Exploded">
      <h1 className="panel-title">You lose</h1>
      <p className="panel-text">The bomb exploded.</p>
      <div className="bs-actions">
        <button className="btn btn-primary" onClick={() => onChange(StartScreen)}>
          Main menu
        </button>
      </div>
    </Panel>
  </div>
);

// Camera: raised and looking out at the X.
ExplodedScreen.view = {
  position: [0.3, 2.16, -1.125],
  target: [-3.385, 1.8, -22.6],
};

// App plays the explosion while this screen is active.
ExplodedScreen.explosion = true;

// Browser tab title: "Defuse It · Exploded".
ExplodedScreen.title = "Exploded";

export default ExplodedScreen;
