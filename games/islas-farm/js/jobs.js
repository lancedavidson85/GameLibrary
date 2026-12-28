/* Isla's daily jobs: feed every kind of animal, then fill the water troughs. */
import { CRATES } from "./layout.js";
import { FOODS, picture } from "./food.js";
import { KINDS } from "./animals.js";

const WHERE = {
  horse: "Carrots for Star and Biscuit in the paddock (top middle).",
  cow: "Hay for the cows in the pasture (top left).",
  sheep: "Cabbages for the sheep in their field (top right).",
  pig: "Apples for the pigs in the pig pen (bottom right).",
  chicken: "Corn for the chickens by the coop (bottom left).",
  duck: "Peas for the ducks on the pond (right of the farmyard)."
};

export function dailyJobs(herd, chores) {
  const near = (list, isla) => {
    let best = null, close = Infinity;
    for (const p of list) { const d = Math.hypot(p.x - isla.x, p.z - isla.z); if (d < close) { best = p; close = d; } }
    return best;
  };
  const feeding = FOODS.map((f, i) => {
    const K = KINDS[f.eater], all = herd.of(f.eater), fed = () => all.length - herd.hungry(f.eater);
    const Many = K.many[0].toUpperCase() + K.many.slice(1);
    return {
      id: `feed-${f.eater}`,
      text: () => `Feed the ${K.many} (${fed()}/${all.length})`,
      where: WHERE[f.eater],
      icon: picture(f.id).toDataURL(),
      well: `✓ ${Many} all fed!`,
      done: () => fed() === all.length,
      busy: () => chores.carry === f.id,
      /* Off to the feed store first, then to whoever is still hungry. */
      aim: s => {
        if (chores.carry !== f.id) return { x: CRATES[i].x, z: CRATES[i].z, high: 2.4 };
        const a = near(all.filter(a => a.hungry), s.isla);
        return a && { x: a.x, z: a.z, high: K.high + 1.2 };
      }
    };
  });
  const full = () => chores.troughs.filter(t => t.full).length;
  return [...feeding, {
    id: "water",
    text: () => `Fill the water troughs (${full()}/${chores.troughs.length})`,
    where: "Fill the bucket at the blue pump, then tip it into a trough in each field.",
    icon: picture("water").toDataURL(),
    well: "✓ Fresh water for everyone!",
    done: () => full() === chores.troughs.length,
    busy: () => chores.carry === "water",
    aim: s => {
      if (chores.carry !== "water") return chores.pumpSpot;
      const t = near(chores.troughs.filter(t => !t.full), s.isla);
      return t && { x: t.x, z: t.z, high: 2.2 };
    }
  }];
}
