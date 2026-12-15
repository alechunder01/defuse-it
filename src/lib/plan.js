import { useSyncExternalStore } from "react";

// The bomb plan shown on the table. The HTML screen (BombSetup) publishes it
// and the 3D scene (BombModel) reads it, since they live in separate React
// trees and cannot share props or context.
//   plan = { rect: {x0, y0, w, h} | null, items: [{x, y, kind, label, state}] } | null
// `rect` is the outline of the rectangle still to fill (null when none).
// `state` is "core", "ok", "bad" or "ghost".
let plan = null;
const listeners = new Set();

// The last plan that was shown, kept after the setup screen leaves, so the
// bomb can be drawn again at the end of the game (it explodes on the X).
let lastPlan = null;
export const getLastPlan = () => lastPlan;

export const setPlan = (next) => {
  plan = next;
  if (next) lastPlan = next;
  listeners.forEach((fn) => fn());
};

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const usePlan = () => useSyncExternalStore(subscribe, () => plan);
