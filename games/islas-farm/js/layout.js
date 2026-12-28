/* The farm map, in metres. x runs west to east, z runs north to south, and 0,0 is the middle of the farmyard. */
export const EDGE = 62;
export const START = { x: 0, z: 27 };

/* Fenced areas. A gap leaves room for a gate or for a building standing on the fence line. */
export const FIELDS = [
  { id: "pasture", name: "Cow pasture", x0: -58, x1: -16, z0: -58, z1: -16, gate: { side: "s", at: -27, name: "pasture gate" }, gaps: [{ side: "n", at: -38, w: 14 }] },
  { id: "paddock", name: "Horse paddock", x0: -11, x1: 13, z0: -58, z1: -20, gate: { side: "s", at: 1, name: "paddock gate" }, gaps: [{ side: "n", at: 1, w: 13 }] },
  { id: "sheepfield", name: "Sheep field", x0: 18, x1: 58, z0: -58, z1: -16, gate: { side: "s", at: 28, name: "sheep field gate" }, gaps: [{ side: "n", at: 40, w: 12 }] },
  { id: "chickenyard", name: "Chicken yard", x0: -58, x1: -24, z0: 24, z1: 58, gate: { side: "n", at: -32, name: "chicken yard gate" }, gaps: [{ side: "s", at: -42, w: 7 }] },
  { id: "pigyard", name: "Pig yard", x0: 24, x1: 58, z0: 24, z1: 58, gate: { side: "n", at: 32, name: "pig yard gate" }, gaps: [{ side: "s", at: 42, w: 10 }] }
];

/* Night-time homes. turn counts quarter turns: 0 opens south, 1 east, 2 north, 3 west. */
export const HOMES = [
  { id: "barn", name: "Barn", x: -38, z: -52.5, w: 14, d: 11, h: 4, rise: 3.4, doors: 5, turn: 0, wall: "#c8402f", roof: "#6d4a3a" },
  { id: "stables", name: "Stables", x: 1, z: -53.5, w: 13, d: 9, h: 3.5, rise: 2.4, doors: 4, turn: 0, wall: "#b9773f", roof: "#3f7a5a" },
  { id: "fold", name: "Sheep fold", x: 40, z: -53, w: 12, d: 10, h: 2.8, rise: 1.8, doors: 4, turn: 0, wall: "#e8d9b0", roof: "#5b7fa6" },
  { id: "coop", name: "Chicken coop", x: -42, z: 54.5, w: 7, d: 7, h: 2.6, rise: 1.7, doors: 2.6, turn: 2, wall: "#f6b93b", roof: "#b8492e" },
  { id: "sty", name: "Pig pen", x: 42, z: 54, w: 10, d: 8, h: 2.4, rise: 1.5, doors: 3.4, turn: 2, wall: "#f0a6b2", roof: "#8a5a44" },
  { id: "duckhouse", name: "Duck house", x: 55, z: 4, w: 6, d: 5, h: 2.2, rise: 1.4, doors: 2.6, turn: 3, wall: "#8fd0d8", roof: "#e0793f" }
];

export const POND = { x: 39, z: 4, rx: 10, rz: 8.5 };
export const HOUSE = { x: 0, z: 44, w: 13, d: 10 };
export const STORE = { x: -51, z: 2, w: 12, d: 9 };
export const PUMP = { x: 11, z: 9 };
/* Feed crates in a row in front of the feed store, north to south. */
export const CRATES = Array.from({ length: 6 }, (_, i) => ({ x: STORE.x + STORE.d / 2 + 1.5, z: STORE.z + 4.75 - i * 1.9 }));
/* A water trough just inside each field gate. Ducks drink from the pond. */
export const TROUGHS = [
  { field: "pasture", x: -21, z: -19.5 },
  { field: "paddock", x: 6.5, z: -23 },
  { field: "sheepfield", x: 34, z: -19.5 },
  { field: "chickenyard", x: -26, z: 27 },
  { field: "pigyard", x: 38, z: 27.5 }
];
export const VEG = { x: 15.5, z: 44, w: 7, d: 12 };
export const MUD = { x: 47, z: 38, rx: 6, rz: 4 };

export const PATHS = [
  [[0, 37], [0, -18]],
  [[-43, 2], [27, 3]],
  [[0, -9], [-27, -10], [-27, -16]],
  [[0, -9], [28, -10], [28, -16]],
  [[0, 18], [-32, 19], [-32, 24]],
  [[0, 18], [32, 19], [32, 24]],
  [[1, -9], [1, -20]]
];

/* Each tree is x, z and size. */
export const TREES = [
  [-20, -53, 1.1], [-53, -25, 1.2], [-21, -34, .9], [54, -23, 1.1], [23, -52, 1], [54, -48, .9], [-54, 29, 1.1], [-28, 53, 1], [-54, 47, .9],
  [54, 29, 1], [29, 53, 1.1], [-14, -5, 1], [14, -6, .95], [-17, 30, 1.2], [-12, 48, 1], [22, 13, 1], [51, 15, 1], [50, -8, 1.1], [30, -5, .9],
  [-32, 11, 1.1], [-30, -5, .9], [-13, 11, .95], [-13.5, -45, .9], [15.5, -45, .9], [8, 54, 1], [-10, 56, 1.1], [20, 57, .9]
];

export const PLACES = [
  ...FIELDS,
  { name: "Duck pond", x0: 24, x1: 60, z0: -10, z1: 17 },
  { name: "Feed store", x0: -60, x1: -38, z0: -8, z1: 12 },
  { name: "Farmhouse", x0: -12, x1: 12, z0: 32, z1: 58 },
  { name: "Vegetable patch", x0: 12, x1: 20, z0: 36, z1: 52 },
  { name: "Farmyard", x0: -16, x1: 16, z0: -14, z1: 20 }
];
