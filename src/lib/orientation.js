import { useSyncExternalStore } from "react";

// How the bomb is turned, in degrees. The on-screen controls write it today;
// an accelerometer can call setOrientation() later and the bomb follows.
//   pitch: tip forward / back, yaw: turn left / right, roll: tilt sideways.
const ZERO = { pitch: 0, yaw: 0, roll: 0 };
let current = ZERO;
const listeners = new Set();

export const getOrientation = () => current;

export const setOrientation = (next) => {
  current = { ...current, ...next };
  listeners.forEach((fn) => fn());
};

export const resetOrientation = () => setOrientation(ZERO);

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const useOrientation = () => useSyncExternalStore(subscribe, getOrientation);
