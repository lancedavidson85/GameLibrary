/* Things you can't walk through: boxes, circles and ellipses, seen from above. */
export class Solids {
  constructor() { this.boxes = []; this.rounds = []; this.tall = []; }

  box(x0, x1, z0, z1) {
    const b = { x0, x1, z0, z1, on: true };
    this.boxes.push(b);
    return b;
  }

  round(x, z, rx, rz = rx) {
    const c = { x, z, rx, rz };
    this.rounds.push(c);
    return c;
  }

  /* Buildings that should push the camera in rather than hide Isla. */
  block(x0, x1, z0, z1, h) {
    const b = { x0, x1, z0, z1, h };
    this.tall.push(b);
    return b;
  }

  /* skip lets one shape be passed through, such as the pond for ducks. */
  resolve(x, z, r, skip) {
    for (let pass = 0; pass < 2; pass++) {
      for (const b of this.boxes) {
        if (!b.on || x < b.x0 - r || x > b.x1 + r || z < b.z0 - r || z > b.z1 + r) continue;
        const cx = Math.max(b.x0, Math.min(b.x1, x)), cz = Math.max(b.z0, Math.min(b.z1, z));
        const dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz);
        if (d >= r) continue;
        if (d > 1e-5) { x = cx + dx / d * r; z = cz + dz / d * r; continue; }
        const out = [x - b.x0, b.x1 - x, z - b.z0, b.z1 - z], side = out.indexOf(Math.min(...out));
        if (side === 0) x = b.x0 - r;
        else if (side === 1) x = b.x1 + r;
        else if (side === 2) z = b.z0 - r;
        else z = b.z1 + r;
      }
      for (const c of this.rounds) {
        if (c === skip) continue;
        const dx = x - c.x, dz = z - c.z, k = Math.hypot(dx / (c.rx + r), dz / (c.rz + r));
        if (k >= 1) continue;
        if (k < 1e-5) { x = c.x + c.rx + r; continue; }
        x = c.x + dx / k;
        z = c.z + dz / k;
      }
    }
    return { x, z };
  }

  /* How far along a line, from 0 to 1, before it meets a tall building. */
  sight(ax, ay, az, bx, by, bz) {
    let best = 1;
    for (const b of this.tall) {
      if (ax > b.x0 && ax < b.x1 && az > b.z0 && az < b.z1) continue;
      let t0 = 0, t1 = 1;
      for (const [a, d, lo, hi] of [[ax, bx - ax, b.x0, b.x1], [ay, by - ay, 0, b.h], [az, bz - az, b.z0, b.z1]]) {
        if (Math.abs(d) < 1e-6) {
          if (a < lo || a > hi) t0 = 2;
          continue;
        }
        const p = (lo - a) / d, q = (hi - a) / d;
        t0 = Math.max(t0, Math.min(p, q));
        t1 = Math.min(t1, Math.max(p, q));
      }
      if (t0 < t1) best = Math.min(best, t0);
    }
    return best;
  }
}
