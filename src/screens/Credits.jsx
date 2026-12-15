import StartScreen from "./StartScreen";
import Panel from "../components/Panel";

// Edit these lists to change what the credits show.
const SECTIONS = [
  { title: "Made at", lines: ["FabLab Brno"] },
  { title: "Team", lines: ["Alexandre Nicolas", "Marek Beil", "Lukáš Vlček", "František Burda"] },
  { title: "3D models", lines: ["Bomb modules designed in Tinkercad"] },
  { title: "Inspired by", lines: ["Keep Talking and Nobody Explodes"] },
  { title: "Built with", lines: ["React", "three.js", "React Three Fiber", "Vite"] },
];

const Credits = ({ onChange }) => (
  <div className="screen screen-credits">
    <img src="/logowhite.svg" alt="" className="credits-logo" />
    <Panel label="Credits" className="credits-panel">
      <div className="credits-list">
        {SECTIONS.map(({ title, lines }) => (
          <section key={title} className="bs-block">
            <h2 className="bs-label">{title}</h2>
            {lines.map((line) => (
              <p key={line} className="panel-text">
                {line}
              </p>
            ))}
          </section>
        ))}
      </div>
      <div className="bs-actions">
        <button className="btn" onClick={() => onChange(StartScreen)}>
          Back
        </button>
      </div>
    </Panel>
  </div>
);

// A dark backdrop so the text reads well; the camera keeps the start pose.
Credits.backdrop = 0.7;

// Browser tab title: "Defuse It · Credits".
Credits.title = "Credits";

export default Credits;
