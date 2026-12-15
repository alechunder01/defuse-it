// How the app talks to the bomb over Bluetooth Low Energy (Web Bluetooth).
// The UUIDs below are PLACEHOLDERS: replace them with the ones the bomb's
// firmware advertises. Web Bluetooth needs lowercase 128-bit UUIDs (or 16-bit
// numbers).
export const BOMB_BLE = {
  // The device is listed when it advertises this name prefix or this service.
  namePrefix: "Bomb",
  service: "0000ffe0-0000-1000-8000-00805f9b34fb",
  // The bomb sends the modules it has connected (notifications).
  modulesCharacteristic: "0000ffe1-0000-1000-8000-00805f9b34fb",
  // The bomb sends its orientation from the accelerometer (notifications).
  orientationCharacteristic: "0000ffe2-0000-1000-8000-00805f9b34fb",
};
