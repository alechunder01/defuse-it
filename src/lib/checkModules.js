import { DIFFICULTIES } from "../config/difficulty";
import { isAvailable } from "../config/modules";

// Compares the bomb's modules (core excluded) with a difficulty.
// `status` is "missing", "ok" or "excess"; `unknown` lists modules whose kind
// is not in the available list.
export const checkModules = (modules, difficulty) => {
  const target = DIFFICULTIES[difficulty].modules;
  const count = modules.length;
  const unknown = modules.filter((m) => !isAvailable(m.kind));
  const status = count < target ? "missing" : count > target ? "excess" : "ok";
  return { count, target, status, unknown };
};
