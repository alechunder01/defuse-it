// Every module kind that exists for the bomb. Add new kinds here.
// `kind` is the name the bomb reports, `label` is what players see.
export const MODULES = [
  { kind: "wires", label: "Wires" },
  { kind: "keypad", label: "Keypad" },
  { kind: "simonsays", label: "Simon Says" },
  { kind: "button", label: "Big Button" },
  { kind: "battery", label: "Battery" },
];

export const isAvailable = (kind) => MODULES.some((m) => m.kind === kind);
