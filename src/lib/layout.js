// The bomb is assembled as a rectangle (or square) that includes the core at
// 0,0. Given the modules placed so far, picks the rectangle of `cells` cells
// that fits the most of them, preferring a complete rectangle, then the squarest,
// then the one that reaches furthest to the front (the side facing the
// player), then the most centered.
// Returns { x0, y0, w, h, slack }: x0,y0 is the bottom-left cell, y grows
// upwards, and `slack` is how many cells the rectangle has beyond `cells`.
// True when list a sorts before list b, comparing item by item.
const lexLess = (a, b) => {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i];
  return false;
};

// A bomb is a complete rectangle, with no gaps. When the number of cells (core,
// battery and modules) fills one exactly it is used, the squarest first (4 is
// 2 x 2, 6 is 3 x 2, 8 is 4 x 2, 9 is 3 x 3, 12 is 4 x 3). Numbers that do not
// (5, 7, 11) use the next size up from this table and leave the extra cells
// empty: 3 x 2, then 3 x 3, then 3 x 4.
const SHAPES = [
  { upTo: 6, w: 3, h: 2 },
  { upTo: 9, w: 3, h: 3 },
  { upTo: 12, w: 3, h: 4 },
];

// Candidate rectangles for `cells`: [w, h]. Both ways round are listed, so the
// modules already placed can pick the one they fit.
const shapesFor = (cells) => {
  const exact = [];
  for (let w = 1; w <= cells; w++) {
    const h = cells / w;
    if (Number.isInteger(h) && Math.max(w, h) <= 2 * Math.min(w, h)) exact.push([w, h]);
  }
  if (exact.length) return exact;
  const fixed = SHAPES.find((s) => cells <= s.upTo);
  if (fixed) return fixed.w === fixed.h ? [[fixed.w, fixed.h]] : [[fixed.w, fixed.h], [fixed.h, fixed.w]];
  // Bigger bombs: the squarest rectangle with fewer spare cells than one row.
  const list = [];
  for (let w = 1; w <= cells; w++) {
    const h = Math.ceil(cells / w);
    if (Math.max(w, h) <= 2 * Math.min(w, h) && w * h - cells < Math.min(w, h)) list.push([w, h]);
  }
  return list;
};

export const planRect = (modules, cells) => {
  const taken = new Set(modules.map((m) => `${m.x},${m.y}`));
  let best = null;
  for (const [w, h] of shapesFor(cells)) {
    const slack = w * h - cells;
    // The rectangle always contains the core, so it starts at most w-1 to the
    // left of it and h-1 below it.
    for (let x0 = -(w - 1); x0 <= 0; x0++) {
      for (let y0 = -(h - 1); y0 <= 0; y0++) {
        let inside = 0;
        for (let x = x0; x < x0 + w; x++)
          for (let y = y0; y < y0 + h; y++) if (taken.has(`${x},${y}`)) inside++;
        const score = [
          -inside,
          slack, // a complete rectangle first
          Math.abs(w - h),
          w < h ? 1 : 0, // wider than deep: 3 x 2, not 2 x 3
          // Grow towards the front of the bomb (the camera side, lower y).
          y0,
          Math.abs(x0 + (w - 1) / 2) + Math.abs(y0 + (h - 1) / 2),
        ];
        if (!best || lexLess(score, best.score))
          best = { x0, y0, w, h, slack, score };
      }
    }
  }
  const { x0, y0, w, h, slack } = best;
  return { x0, y0, w, h, slack };
};
