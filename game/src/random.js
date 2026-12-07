// Deterministic seeded random numbers (mulberry32), so dust motes and fireflies
// sit in the same places on every run and every screenshot is reproducible.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function makeScatter(seed, count, x0, y0, x1, y1) {
  const rand = mulberry32(seed);
  const points = [];
  for (let i = 0; i < count; i++) {
    points.push({
      x: x0 + rand() * (x1 - x0),
      y: y0 + rand() * (y1 - y0),
      r: 0.8 + rand() * 2.2,
      phase: rand() * Math.PI * 2,
      speed: 0.3 + rand() * 0.7,
    });
  }
  return points;
}
