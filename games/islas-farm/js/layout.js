/* The farm map, in metres. x runs west to east, z runs north to south, and 0,0 is the middle of the farmyard. */
export const EDGE = 62;
/* The lower farm stretches south of the old fence line, down past the river to the orchard. */
export const SOUTH = 150;
export const START = { x: 0, z: 27 };
/* The ground picture covers the whole farm plus a margin. */
export const GROUND = { x0: -66, z0: -66, w: 132, d: 220 };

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
/* ---------- The lower farm ---------- */
export const LANE_X = 8.5;
export const FIELD = { x0: -54, x1: -14, z0: 80, z1: 116, plot: 4 };
export const SHOP = { x: 24, z: 81, w: 10, d: 8 };
export const SHOP_DOOR = { x: 24, z: 75.6, high: 4.2 };
export const SHED = { x: -3, z: 84, w: 12, d: 8 };
export const GREENHOUSE = { x: 34, z: 98, w: 12, d: 7 };
export const WINDMILL = { x: 47, z: 113 };
export const SILOS = [[-8, 98], [-8, 104.5]];
export const TAPS = [{ x: 12.6, z: 36.4 }, { x: -11.5, z: 85.5 }, { x: 29.5, z: 92 }];
export const TRACTOR_HOME = { x: -36, z: -7, turn: -.5 };
export const KENNEL = { x: -8.5, z: 37.5 };
/* The river winds across the bottom of the farm. A bridge carries the lane over it. */
export const riverZ = x => 128 + Math.sin(x / 14) * 3;
export const RIVER_HALF = 3;
export const BRIDGE = { x: LANE_X, w: 4.6 };
export const ORCHARD = Array.from({ length: 2 }, (_, r) => [-52, -41, -30, -19, -8, 26, 37, 48].map((x, i) => ({ x: x + (r % 2) * 4, z: 139 + r * 7.5, i: r * 8 + i }))).flat();
export const MUD = { x: 47, z: 38, rx: 6, rz: 4 };

export const PATHS = [
  [[0, 37], [0, -18]],
  [[-43, 2], [27, 3]],
  [[0, -9], [-27, -10], [-27, -16]],
  [[0, -9], [28, -10], [28, -16]],
  [[0, 18], [-32, 19], [-32, 24]],
  [[0, 18], [32, 19], [32, 24]],
  [[1, -9], [1, -20]],
  /* Down the side of the farmhouse to the lower farm, over the bridge to the orchard. */
  [[0, 34.5], [8.5, 36], [8.5, 146]],
  [[-50, 70], [52, 70]],
  [[8.5, 90], [-13, 90]],
  [[24, 70], [24, 75]],
  [[34, 70], [34, 93]],
  [[8.5, 108], [40, 110], [45, 112]],
  [[8.5, 142.8], [-52, 142.8]],
  [[8.5, 142.8], [52, 142.8]]
];

/* Each tree is x, z and size. */
export const TREES = [
  [-20, -53, 1.1], [-53, -25, 1.2], [-21, -34, .9], [54, -23, 1.1], [23, -52, 1], [54, -48, .9], [-54, 29, 1.1], [-28, 53, 1], [-54, 47, .9],
  [54, 29, 1], [29, 53, 1.1], [-14, -5, 1], [14, -6, .95], [-17, 30, 1.2], [-12, 48, 1], [22, 13, 1], [51, 15, 1], [50, -8, 1.1], [30, -5, .9],
  [-32, 11, 1.1], [-30, -5, .9], [-13, 11, .95], [-13.5, -45, .9], [15.5, -45, .9], [3.5, 57, 1], [-10, 56, 1.1], [20, 57, .9]
];

/* Trees on the lower farm. */
export const LOW_TREES = [
  [53, 80, 1.1], [57, 88, 1], [50, 92, 1.2], [56, 99, .9], [-58, 74, 1.1], [-30, 75, 1], [-45, 74.5, .9], [-58, 98, 1.1], [-58, 112, 1],
  [-32, 121, 1.1], [-50, 121, 1], [22, 120, 1.2], [56, 121, .9], [-6, 120, 1], [18, 100, .9], [-10, 64, 1], [40, 64, .9], [-36, 64, 1]
];

export const PLACES = [
  ...FIELDS,
  { name: "Duck pond", x0: 24, x1: 60, z0: -10, z1: 17 },
  { name: "Feed store", x0: -60, x1: -38, z0: -8, z1: 12 },
  { name: "Farmhouse", x0: -12, x1: 12, z0: 32, z1: 58 },
  { name: "Vegetable patch", x0: 12, x1: 20, z0: 36, z1: 52 },
  { name: "Farmyard", x0: -16, x1: 16, z0: -14, z1: 20 },
  { name: "Long field", x0: FIELD.x0 - 1, x1: FIELD.x1 + 1, z0: FIELD.z0 - 1, z1: FIELD.z1 + 1 },
  { name: "Farm shop", x0: 17, x1: 31, z0: 73, z1: 86 },
  { name: "Machinery shed", x0: -10, x1: 4, z0: 79, z1: 89 },
  { name: "Greenhouse", x0: 27, x1: 41, z0: 93, z1: 103 },
  { name: "Windmill", x0: 40, x1: 54, z0: 106, z1: 120 },
  { name: "River", x0: -62, x1: 62, z0: 123, z1: 134 },
  { name: "Orchard", x0: -62, x1: 62, z0: 134, z1: 150 },
  { name: "Lower farm", x0: -62, x1: 62, z0: 62, z1: 123 }
];
