// The fewest and the most modules the slider allows (the core and the battery
// module are not counted).
export const MIN_MODULES = 1;
export const MAX_MODULES = 10;

// How many modules the bomb carries per difficulty. The core (timer) and the
// battery module are always there and are not counted.
export const DIFFICULTIES = {
  easy: { label: "Easy", modules: 2 },
  medium: { label: "Medium", modules: 4 },
  hard: { label: "Hard", modules: 6 },
};
