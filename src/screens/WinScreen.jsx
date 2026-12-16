import StartScreen from "./StartScreen";
import Panel from "../components/Panel";
import { useT } from "../lib/i18n";

// Shown when the bomb reports that it was defused.
const WinScreen = ({ onChange }) => {
  const t = useT();
  return (
  <div className="screen screen-result is-win">
    <Panel label={t("result.label")} tag={t("result.defused")}>
      <h1 className="panel-title">{t("result.winTitle")}</h1>
      <p className="panel-text">{t("result.winText")}</p>
      <div className="bs-actions">
        <button className="btn btn-primary" onClick={() => onChange(StartScreen)}>
          {t("common.mainMenu")}
        </button>
      </div>
    </Panel>
  </div>
  );
};

WinScreen.view = {
  position: [-3.87, 6.97, -7.325],
  target: [-1.73, -5, -25.8],
};

WinScreen.backdrop = 0.75;

// Browser tab title: "Defuse It · Defused".
WinScreen.title = "title.defused";

export default WinScreen;
