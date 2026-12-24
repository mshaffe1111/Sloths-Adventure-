/** where he runs and where he flicks: [world, from x, to x, from y, to y, way, hop (1, or 2 for two)] ; the first that fits */
export const ROADS = {
  door: [['dream', 0, 830, 0, 2000, 1, 0], ['dream', 830, 900, 0, 2000, 1, 1], ['dream', 900, 1180, 0, 2000, 1, 0], ['dream', 1180, 1500, 0, 2000, 1, 1], ['awake', 1300, 9999, 0, 2000, 1, 0]],
};
export async function hand({ look, steer, flick, late, max, page, way }) {
  const wait = (ms) => page.waitForTimeout(ms), t0 = Date.now();
  while (Date.now() - t0 < max) {
    const s = await look(); if (s.over) return;
    if (s.hang !== null) { await wait(late); await steer(0); const d0 = s.doors; while ((await look()).doors === d0 && Date.now() - t0 < max) await wait(60); await wait(late); continue; }
    const p = ROADS[way].find((q) => q[0] === s.w && s.x >= q[1] && s.x < q[2] && s.y >= q[3] && s.y < q[4]); if (!p) { await wait(60); continue; }
    await steer(p[5]); if (p[6] && s.g) { await flick(200); if (p[6] > 1) { await wait(90); await flick(260); } } await wait(25);
  }
}
