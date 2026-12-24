/** where he runs and where he flicks: [world, from x, to x, from y, to y, way, hop (1, or 2 for two)] ; the first that fits */
export const ROADS = {
  door: [['dream', 0, 830, 0, 2000, 1, 0], ['dream', 830, 900, 0, 2000, 1, 1], ['dream', 900, 1180, 0, 2000, 1, 0], ['dream', 1180, 1500, 0, 2000, 1, 1], ['awake', 1300, 9999, 0, 2000, 1, 0]],
  road: [
    ['dream', 0, 830, 0, 9999, 1, 0], ['dream', 830, 900, 0, 9999, 1, 1], ['dream', 900, 1180, 0, 9999, 1, 0], ['dream', 1180, 1300, 0, 9999, 1, 1], ['dream', 1300, 1900, 0, 9999, 1, 0],
    ['awake', 1300, 2075, 0, 9999, 1, 0], ['awake', 2075, 2130, 0, 9999, 1, 1], ['awake', 2130, 2280, 0, 9999, 1, 0],
    ['dream', 1900, 2540, 0, 9999, 1, 0], ['dream', 2540, 2610, 0, 9999, 1, 1], ['dream', 2610, 2830, 0, 9999, 1, 0], ['dream', 2830, 2890, 0, 9999, 1, 1], ['dream', 2890, 3270, 0, 9999, 1, 0], ['dream', 3270, 3330, 0, 9999, 1, 1], ['dream', 3330, 3400, 0, 9999, 1, 1],
    ['awake', 3300, 3440, 0, 9999, 1, 0], ['awake', 3440, 3500, 1400, 9999, 1, 2], ['awake', 3500, 3655, 0, 9999, 1, 0], ['awake', 3655, 3700, 0, 9999, 1, 1], ['awake', 3700, 3920, 0, 9999, 1, 0],
    ['dream', 3590, 3850, 0, 9999, 1, 0], ['dream', 3850, 3900, 0, 9999, 1, 1], ['dream', 3900, 4170, 0, 9999, 1, 0], ['dream', 4170, 4400, 0, 9999, 1, 1], ['dream', 4400, 4600, 0, 9999, 0, 1],
    ['awake', 4030, 4180, 0, 9999, -1, 2], ['awake', 4380, 4520, 0, 9999, 1, 0], ['awake', 4520, 4560, 0, 9999, 1, 2], ['awake', 4560, 5110, 0, 9999, 1, 0], ['awake', 5110, 5150, 0, 9999, 1, 1], ['awake', 5150, 9999, 0, 9999, 1, 0],
  ],
};
/** up himself: to the next tuft over him, two hops from near its edge */
export function climb(boughs, x, y) {
  const q = boughs.filter((o) => o[1] < y - 20).sort((a, b) => b[1] - a[1])[0]; if (!q) return ['hill', 0, 0, 0, 0, 0, 0];
  const mid = q[0] + q[2] / 2, d = mid - x, edge = Math.max(q[0] - x, x - q[0] - q[2], 0); return ['hill', 0, 0, 0, 0, Math.abs(d) < 18 ? 0 : Math.sign(d), edge < 60 ? (y - q[1] > 84 ? 2 : 1) : 0];
}
export async function hand({ look, steer, flick, late, max, page, way }) {
  const wait = (ms) => page.waitForTimeout(ms), t0 = Date.now(); let foot = 9999, next = 0, two = 0;
  while (Date.now() - t0 < max) {
    const s = await look(); if (s.over) return; if (s.g) foot = s.y;
    if (s.hang !== null) { await wait(late); await steer(0); const d0 = s.doors; while ((await look()).doors === d0 && Date.now() - t0 < max) await wait(60); await wait(late); continue; }
    const p = s.w === 'hill' ? climb(s.boughs, s.x, foot) : ROADS[way].find((q) => q[0] === s.w && s.x >= q[1] && s.x < q[2] && s.y >= q[3] && s.y < q[4]); if (!p) { await wait(60); continue; }
    await steer(p[5]); if (p[6] && s.g && Date.now() > next) { await flick(180); next = Date.now() + 700; two = p[6] > 1 ? Date.now() + 330 : 0; } if (two && Date.now() > two) { two = 0; await flick(300); } await wait(25);
  }
}
