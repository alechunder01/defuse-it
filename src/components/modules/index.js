import Core from "./Core";
import Wires from "./Wires";
import SimonSays from "./SimonSays";
import BigButton from "./BigButton";
import Battery from "./Battery";
import Keypad from "./Keypad";

// One 3D model per module kind (the kind names the bomb reports; see
// ../../config/modules.js). To add one: put its .obj and .mtl (or .glb) in public/models/modules, make a
// file next to these (copy Wires.jsx and change the url and height), and list
// it here.
const MODELS = {
  core: Core,
  wires: Wires,
  simonsays: SimonSays,
  button: BigButton,
  battery: Battery,
  keypad: Keypad,
};

// Returns { Model, top } for a kind, or undefined if it has no model yet
// (BombModel then draws a plain box).
export const getModel = (kind) => {
  const Model = MODELS[kind];
  return Model && { Model, top: Model.top };
};

// Starts loading every model; one promise per model, so a loading screen can
// wait for them (and show progress) before the scene needs them.
export const loadModels = () => Object.values(MODELS).map((m) => m.load().catch(() => {}));
