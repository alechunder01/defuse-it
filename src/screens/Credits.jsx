import StartScreen from "./StartScreen";
import Panel from "../components/Panel";
import { useT } from "../lib/i18n";

// Edit these lists to change what the credits show.
const TEAM = [
  { name: "Marek Beil", roles: ["electronics", "backend", "assembly"] },
  { name: "Lukáš Vlček", roles: ["modeling", "assembly"] },
  { name: "František Burda", roles: ["printing", "debugging", "coordination", "assembly"] },
  { name: "Alexandre Nicolas", roles: ["printing", "frontend", "assembly"] },
];

const REPO_URL = "https://github.com/alechunder01/defuse-it";

const Credits = ({ onChange }) => {
  const t = useT();
  return (
  <div className="screen screen-credits">
    <img src="/logowhite.svg" alt="" className="credits-logo" />
    <Panel label={t("credits.title")} className="credits-panel">
      <section className="bs-block">
        <h2 className="bs-label">{t("credits.team")}</h2>
        <ul className="credits-team">
          {TEAM.map(({ name, roles }) => (
            <li key={name}>
              <span className="credits-name">{name}</span>
              <span className="credits-roles">{roles.map((r) => t(`role.${r}`)).join(", ")}</span>
            </li>
          ))}
        </ul>
      </section>
      <div className="credits-list">
        <section className="bs-block">
          <h2 className="bs-label">{t("credits.madeAt")}</h2>
          <p className="panel-text">FabLab Brno, 2026</p>
        </section>
        <section className="bs-block">
          <h2 className="bs-label">{t("credits.inspiredBy")}</h2>
          <p className="panel-text">
            <a href="https://keeptalkinggame.com" target="_blank" rel="noopener noreferrer">
              Keep Talking and Nobody Explodes
            </a>
          </p>
        </section>
      </div>
      <div className="bs-actions credits-actions">
        <a className="btn" href={REPO_URL} target="_blank" rel="noopener noreferrer">
          {t("credits.source")}
        </a>
        <button className="btn btn-primary" onClick={() => onChange(StartScreen)}>
          {t("common.back")}
        </button>
      </div>
    </Panel>
  </div>
  );
};

// A dark backdrop so the text reads well; the camera keeps the start pose.
Credits.backdrop = 0.7;

// Browser tab title: "Defuse It · Credits".
Credits.title = "title.credits";

export default Credits;
