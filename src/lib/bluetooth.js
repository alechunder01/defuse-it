import { useSyncExternalStore } from "react";
import { BOMB_BLE } from "../config/bluetooth";
import { setOrientation } from "./orientation";
import { setBombModules } from "./bombModules";

// The Bluetooth LE connection to the bomb, as a small store (like plan.js) so
// the HTML screens can show its state.
//   status: "idle" | "connecting" | "connected" | "error"
//   error:  a message for the player when status is "error"
export const bluetoothSupported = typeof navigator !== "undefined" && "bluetooth" in navigator;

let state = { status: "idle", error: "", deviceName: "" };
let device = null;
const listeners = new Set();

const set = (next) => {
  state = { ...state, ...next };
  listeners.forEach((fn) => fn());
};

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export const useBomb = () => useSyncExternalStore(subscribe, () => state);

// What the bomb sends when it turns: three signed 16 bit numbers, pitch, yaw
// and roll in 0.1 degree steps. CHANGE THIS to match the firmware.
const onOrientation = (event) => {
  const view = event.target.value;
  if (view.byteLength < 6) return;
  setOrientation({
    pitch: view.getInt16(0, true) / 10,
    yaw: view.getInt16(2, true) / 10,
    roll: view.getInt16(4, true) / 10,
  });
};

// Called whenever the bomb reports its modules. Expects the bytes to be JSON
// text like {"modules":[{"x":0,"y":0,"kind":"core"}, ...]}. CHANGE THIS to
// match the firmware.
const onModules = (event) => {
  try {
    const text = new TextDecoder().decode(event.target.value);
    setBombModules(JSON.parse(text).modules ?? []);
  } catch {
    // A message cut in two or not JSON: keep what is shown.
  }
};

const listen = async (service, uuid, handler) => {
  const characteristic = await service.getCharacteristic(uuid);
  characteristic.addEventListener("characteristicvaluechanged", handler);
  await characteristic.startNotifications();
};

const describe = (error) => {
  if (error?.name === "NotFoundError") return "No bomb was chosen.";
  if (error?.name === "SecurityError") return "Bluetooth is blocked on this page.";
  if (error?.name === "NetworkError") return "Lost contact with the bomb. Move closer and try again.";
  return error?.message || "Could not connect to the bomb.";
};

// Must be called from a click: browsers only open the device picker then.
// Resolves true when the bomb is connected.
export const connectBomb = async () => {
  if (!bluetoothSupported) {
    set({ status: "error", error: "This browser has no Bluetooth. Use Chrome or Edge." });
    return false;
  }
  set({ status: "connecting", error: "" });
  try {
    device = await navigator.bluetooth.requestDevice({
      filters: [{ services: [BOMB_BLE.service] }, { namePrefix: BOMB_BLE.namePrefix }],
      optionalServices: [BOMB_BLE.service],
    });
    device.addEventListener("gattserverdisconnected", () =>
      set({ status: "idle", error: "The bomb disconnected.", deviceName: "" }),
    );
    const server = await device.gatt.connect();
    const service = await server.getPrimaryService(BOMB_BLE.service);
    await listen(service, BOMB_BLE.modulesCharacteristic, onModules);
    await listen(service, BOMB_BLE.orientationCharacteristic, onOrientation);
    set({ status: "connected", deviceName: device.name ?? "Bomb" });
    return true;
  } catch (error) {
    if (device?.gatt?.connected) device.gatt.disconnect();
    // Closing the picker is not an error worth shouting about.
    set({
      status: error?.name === "NotFoundError" ? "idle" : "error",
      error: error?.name === "NotFoundError" ? "" : describe(error),
    });
    return false;
  }
};

export const disconnectBomb = () => {
  if (device?.gatt?.connected) device.gatt.disconnect();
  set({ status: "idle", error: "", deviceName: "" });
};
