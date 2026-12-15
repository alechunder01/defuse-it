import { useSyncExternalStore } from "react";

// The modules the bomb reports, as a small store (like plan.js), so the setup
// screen redraws the moment they change.
//   modules: [{ x, y, kind }]  (the core is at 0,0)
// Over Bluetooth the bomb pushes changes (see lib/bluetooth.js). Until then
// pollTestLayout() re-reads /test.json, so editing that file changes the bomb
// on screen within a moment.
let modules = [];
let signature = "[]";
const listeners = new Set();

export const setBombModules = (next) => {
  const text = JSON.stringify(next);
  if (text === signature) return; // nothing changed: do not redraw
  signature = text;
  modules = next;
  listeners.forEach((fn) => fn());
};

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const useBombModules = () => useSyncExternalStore(subscribe, () => modules);

// Stand-in for the bomb: reads the layout file now and then. Returns a
// function that stops it.
export const pollTestLayout = (url = "/test.json", everyMs = 1000) => {
  let stopped = false;
  const read = async () => {
    try {
      const res = await fetch(url, { cache: "no-store" });
      const layout = await res.json();
      if (!stopped) setBombModules(layout.modules ?? []);
    } catch {
      // A half-written file or a lost connection: keep what is shown.
    }
  };
  read();
  const timer = setInterval(read, everyMs);
  return () => {
    stopped = true;
    clearInterval(timer);
  };
};
