// The bomb is assembled as a rectangle (or square) that includes the core at
// 0,0. Given the modules placed so far, picks the rectangle of `cells` cells
// that fits the most of them, preferring the squarest and most centered one.
// Returns { x0, y0, w, h, slack }: x0,y0 is the bottom-left cell, y grows
// upwards, and `slack` is how many cells the rectangle has beyond `cells`.
// True when list a sorts before list b, comparing item by item.
const lexLess = (a, b) => {
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] < b[i];
  return false;
};

export const planRect = (modules, cells) => {
  const taken = new Set(modules.map((m) => `${m.x},${m.y}`));
  let best = null;
  for (let w = 1; w <= cells; w++) {
    const h = Math.ceil(cells / w);
    // Keep it a sensible shape: not much longer than wide, and with fewer
    // spare cells than one row (an exact fit when the number allows it, a
    // slightly bigger rectangle for numbers like primes).
    const slack = w * h - cells;
    if (Math.max(w, h) > 2 * Math.min(w, h) || slack >= Math.min(w, h)) continue;
    // The rectangle always contains the core, so it starts at most w-1 to the
    // left of it and h-1 below it.
    for (let x0 = -(w - 1); x0 <= 0; x0++) {
      for (let y0 = -(h - 1); y0 <= 0; y0++) {
        let inside = 0;
        for (let x = x0; x < x0 + w; x++)
          for (let y = y0; y < y0 + h; y++) if (taken.has(`${x},${y}`)) inside++;
        const score = [
          -inside,
          Math.abs(w - h),
          slack,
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
