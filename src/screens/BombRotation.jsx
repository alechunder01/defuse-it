import { resetOrientation, setOrientation, useOrientation } from "../lib/orientation";

const AXES = [
  { key: "pitch", label: "Pitch", min: -90, max: 90 },
  { key: "yaw", label: "Yaw", min: -180, max: 180 },
  { key: "roll", label: "Roll", min: -90, max: 90 },
];

// Sliders that turn the bomb. They only write to the orientation store, so
// an accelerometer can drive the same values later.
const BombRotation = () => {
  const o = useOrientation();
  return (
    <div className="bs-rotate">
      <div className="bs-rotate-head">
        <span className="bs-label">Rotation</span>
        <button className="btn" onClick={resetOrientation}>
          Reset
        </button>
      </div>
      {AXES.map(({ key, label, min, max }) => (
        <label key={key} className="bs-rotate-row">
          <span>{label}</span>
          <input
            type="range"
            min={min}
            max={max}
            step={1}
            value={Math.round(o[key])}
            onChange={(e) => setOrientation({ [key]: Number(e.target.value) })}
          />
          <output>{Math.round(o[key])}°</output>
        </label>
      ))}
    </div>
  );
};

export default BombRotation;
