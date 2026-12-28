/* Isla's jobs for one day, from breakfast to bedtime. */
import { CRATES, TAPS } from "./layout.js";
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
const KIND_ORDER = ["horse", "cow", "sheep", "pig", "chicken", "duck"];
const big = s => s[0].toUpperCase() + s.slice(1);
const icon = id => picture(id).toDataURL();

function nearest(list, isla) {
  let best = null, close = Infinity;
  for (const p of list) { const d = Math.hypot(p.x - isla.x, p.z - isla.z); if (d < close) { best = p; close = d; } }
  return best;
}

/* Aims marked inside are places in the farmhouse rather than out on the farm. */
export function dailyJobs({ herd, chores, clock, house, meals, world, crops }) {
  const homes = world.homes;
  const breakfast = {
    id: "breakfast",
    text: "Eat breakfast",
    where: "Porridge with honey is on the kitchen table at home.",
    later: "Too late today",
    well: "✓ Yum! Isla is ready for the day.",
    icon: icon("sun"),
    ready: () => !clock.dusk,
    done: () => meals.breakfast,
    aim: () => house.table
  };
  const letOut = {
    id: "out",
    text: () => `Let the animals out (${herd.left.size}/${homes.length})`,
    where: "Open the gate of every animal home. The animals walk out by themselves.",
    later: "Too late today",
    well: "✓ Everyone is out in the sunshine!",
    icon: icon("house"),
    ready: () => !clock.dusk,
    done: () => herd.left.size === homes.length,
    aim: s => nearest(homes.filter(h => !herd.left.has(h.id)).map(h => ({ x: h.gate.x, z: h.gate.z, high: 3.2 })), s.isla)
  };
  const feeding = FOODS.map((f, i) => {
    const K = KINDS[f.eater], all = herd.of(f.eater), fed = () => all.length - herd.hungry(f.eater);
    return {
      id: `feed-${f.eater}`,
      text: () => `Feed the ${K.many} (${fed()}/${all.length})`,
      where: WHERE[f.eater],
      icon: icon(f.id),
      well: `✓ ${big(K.many)} all fed!`,
      later: "Too late today",
      ready: () => !clock.dark,
      done: () => fed() === all.length,
      busy: () => chores.carry === f.id,
      /* Off to the feed store first, then to whoever is still hungry. */
      aim: s => {
        if (chores.carry !== f.id) return { x: CRATES[i].x, z: CRATES[i].z, high: 2.4 };
        const a = nearest(all.filter(a => a.hungry), s.isla);
        return a && { x: a.x, z: a.z, high: K.high + 1.2 };
      }
    };
  });
  const full = () => chores.troughs.filter(t => t.full).length;
  const water = {
    id: "water",
    text: () => `Fill the water troughs (${full()}/${chores.troughs.length})`,
    where: "Fill the bucket at the blue pump, then tip it into a trough in each field.",
    icon: icon("water"),
    well: "✓ Fresh water for everyone!",
    later: "Too late today",
    ready: () => !clock.dark,
    done: () => full() === chores.troughs.length,
    busy: () => chores.carry === "water",
    aim: s => {
      if (chores.carry !== "water") return chores.pumpSpot;
      const t = nearest(chores.troughs.filter(t => !t.full), s.isla);
      return t && { x: t.x, z: t.z, high: 2.2 };
    }
  };
  /* Garden jobs only show up on days there is something growing or ready. */
  const garden = [];
  if (crops?.dry().length) garden.push({
    id: "crops-water",
    text: () => `Water the crops (${crops.dry().length} thirsty)`,
    where: "Fill the watering can at a blue tap, then water each planted plot. Rain does it for you!",
    icon: icon("water"),
    well: "✓ The crops have had a good drink!",
    later: "Too late today",
    ready: () => !clock.dark,
    done: () => crops.dry().length === 0,
    aim: s => {
      if (!crops.can) return nearest(TAPS.map(t => ({ x: t.x, z: t.z, high: 2.2 })), s.isla);
      const p = nearest(crops.dry(), s.isla);
      return p && { x: p.x, z: p.z, high: 1.8 };
    }
  });
  if (crops?.ripeList().length) garden.push({
    id: "crops-harvest",
    text: () => `Harvest the ripe crops (${crops.ripeList().length} plots)`,
    where: "Walk up to a ripe plot and harvest it, or drive the tractor with the harvester. Sell the basket at the farm shop.",
    icon: icon("carrots"),
    well: "✓ Everything ripe is in the basket!",
    later: "Too late today",
    ready: () => !clock.dark,
    done: () => crops.ripeList().length === 0,
    aim: s => { const p = nearest(crops.ripeList(), s.isla); return p && { x: p.x, z: p.z, high: 2.2 }; }
  });
  const tucks = KIND_ORDER.map(kind => {
    const K = KINDS[kind], all = herd.of(kind), h = herd.homeOf(kind), place = h.name.toLowerCase();
    return {
      id: `tuck-${kind}`,
      text: () => `Tuck in the ${K.many} (${herd.homeCount(kind)}/${all.length})`,
      where: `Press E by one to lead them to the ${place}, then shut its gate.`,
      later: "From dusk 🌙",
      icon: icon("moon"),
      well: `✓ The ${K.many} are tucked in. Night night!`,
      ready: () => clock.dusk,
      urgent: true,
      done: () => clock.dusk && herd.tucked(kind),
      busy: () => all.some(a => a.follow),
      /* Whoever is following goes to the door; then fetch anyone still out; then shut the gate. */
      aim: s => {
        if (all.some(a => a.follow)) return { x: h.front.x, z: h.front.z, high: 3.4 };
        const out = all.filter(a => a.where === "out" && !a.path);
        if (out.length) { const a = nearest(out, s.isla); return { x: a.x, z: a.z, high: K.high + 1.2 }; }
        return { x: h.gate.x, z: h.gate.z, high: 3.2 };
      }
    };
  });
  const supper = {
    id: "supper",
    text: "Eat supper",
    where: "Vegetable soup is ready on the kitchen table from dusk.",
    later: "From dusk 🌙",
    well: "✓ Mmm, warm soup!",
    icon: icon("cabbages"),
    ready: () => clock.dusk,
    done: () => meals.supper,
    aim: () => house.table
  };
  const bed = {
    id: "bed",
    text: "Go to bed",
    where: "Once everyone is tucked in, Isla can go to sleep in her own bed.",
    later: "After the animals",
    icon: icon("star"),
    ready: () => clock.dusk && (clock.dark || tucks.every(j => j.done())),
    done: () => false,
    aim: () => house.bedSpot
  };
  return [breakfast, letOut, ...feeding, water, ...garden, ...tucks, supper, bed];
}
