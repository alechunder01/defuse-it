// Where things are in the 3D scene. Change these to move or resize them.

// The sun: its light, the sky and the water reflections all use these.
export const SUN_POSITION = [5, 3.5, 1.5];
export const SUN_COLOR = "#fff1d6";

export const WATER_POSITION = [1.625, -3.84, -27.3];
export const WATER_SIZE = [176.75, 42];

// The bomb plan stands on the table: the centre of the blueprint, and the
// height of the tabletop.
export const TABLE = { x: 0.01, y: -0.132, z: 0.034 };
// The plan is never wider than this (the blueprint is about 0.87 deep), and a
// cell is never bigger than PLAN_MAX_CELL.
export const PLAN_MAX_EXTENT = 0.7;
export const PLAN_MAX_CELL = 0.18;
// How far apart the modules are drawn: 1 is one cell per module, less pushes
// them closer together, more leaves gaps.
export const PLAN_SPACING = 0.8;

// The red X on the ground in the distance: the bomb explodes here.
export const EXPLOSION_POSITION = [-5.4, -2.2, -22.6];
// The bomb sits on the X for this many seconds (it shakes and blinks) before
// it explodes, and is drawn this many times bigger than on the table, since the
// X is far away.
export const EXPLOSION_FUSE = 2.5;
export const GROUND_BOMB_SCALE = 4;

// The camera for the whole bomb setup (connection, loading and setup screens):
// the table seen from the front. Sharing it keeps the camera still between them.
export const SETUP_VIEW = {
  position: [0.295, 0.46, 0.84],
  target: [0.255, -0.03, -0.01],
};
