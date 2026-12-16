import BombWarning from "./BombWarning";
import Credits from "./Credits";
import LanguageSwitcher from "../components/LanguageSwitcher";
import { useT } from "../lib/i18n";
import { MANUAL_URL } from "../config/manual";

// The start screen: logo and menu, centered.
const StartScreen = ({ onChange }) => {
  const t = useT();
  return (
  <div className="screen">
    <img src="/logowhite.svg" alt="game logo" className="start-logo" />
    <nav className="start-menu">
      <button className="btn btn-primary" onClick={() => onChange(BombWarning)}>
        {t("start.play")}
      </button>
      <button className="btn" onClick={() => onChange(Credits)}>
        {t("start.credits")}
      </button>
    </nav>
    <div className="corner-bar">
      <LanguageSwitcher />
      <a className="corner-btn" href={MANUAL_URL} target="_blank" rel="noopener noreferrer">
        {t("start.manual")}
      </a>
    </div>
  </div>
  );
};

// Camera pose for this screen.
StartScreen.view = {
  position: [0.005, 0.697, 0.085],
  target: [0.005, 0.163, 0.051],
};

// A little darker behind the menu, so the logo stands out.
StartScreen.backdrop = 0.15;

export default StartScreen;
