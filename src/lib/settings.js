import { useSyncExternalStore } from "react";

// Player settings, remembered between visits. Like plan.js this is a small
// store, so both the HTML screens and the 3D scene can read it.
const KEY = "parallax";
const listeners = new Set();

const read = () => {
  try {
    return localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
};

let parallax = read();

export const setParallax = (on) => {
  parallax = on;
  try {
    localStorage.setItem(KEY, on ? "on" : "off");
  } catch {
    // Storage may be blocked; the setting then lasts until the page closes.
  }
  listeners.forEach((fn) => fn());
};

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

// Whether the camera follows the mouse on screens that ask for it.
export const useParallax = () => useSyncExternalStore(subscribe, () => parallax);
