// Every module kind that exists for the bomb. Add new kinds here.
// `kind` is the name the bomb reports, players see the translation "module.<kind>" (lib/translations.js).
export const MODULES = [
  { kind: "wires" },
  { kind: "keypad" },
  { kind: "simonsays" },
  { kind: "button" },
  { kind: "battery" },
];

export const isAvailable = (kind) => MODULES.some((m) => m.kind === kind);
