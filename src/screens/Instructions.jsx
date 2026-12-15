import Manual from "../components/Manual";
import DebugButtons from "../components/DebugButtons";
import WinScreen from "./WinScreen";
import ExplodedScreen from "./ExplodedScreen";
import { MANUAL_URL } from "../config/manual";

// The instruction-giver's screen: the manual in a glass card over the
// main menu's camera view (this screen has no `view` of its own, so the camera
// goes back to the start view, and there is no parallax). The game ends when
// the bomb reports a result: until that is connected, the debug buttons show
// the two end screens.
const Instructions = ({ onChange }) => (
  <div className="screen screen-instructions">
    <Manual url={MANUAL_URL} />
    <DebugButtons
      items={[
        { label: "Win", onClick: () => onChange(WinScreen) },
        { label: "Explode", onClick: () => onChange(ExplodedScreen) },
      ]}
    />
  </div>
);

// Browser tab title: "Defuse It · Game running".
Instructions.title = "Game running";

// Dim the scene like the connection screen, so the card reads as glass.
Instructions.backdrop = 0.5;

// The explosion is set up while the manual is open, so it plays without a hitch.
Instructions.preloadExplosion = true;

export default Instructions;
