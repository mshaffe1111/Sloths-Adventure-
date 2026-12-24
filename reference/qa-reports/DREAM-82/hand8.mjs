/** where he runs and where he flicks: [world, from x, to x, from y, to y, way, hop (1, or 2 for two)] ; the first that fits */
export const ROADS = {
  door: [['dream', 0, 830, 0, 2000, 1, 0], ['dream', 830, 900, 0, 2000, 1, 1], ['dream', 900, 1180, 0, 2000, 1, 0], ['dream', 1180, 1500, 0, 2000, 1, 1], ['awake', 1300, 9999, 0, 2000, 1, 0]],
  road: [
    ['dream', 0, 830, 0, 9999, 1, 0], ['dream', 830, 900, 0, 9999, 1, 1], ['dream', 900, 1180, 0, 9999, 1, 0], ['dream', 1180, 1300, 0, 9999, 1, 1], ['dream', 1300, 1900, 0, 9999, 1, 0],
    ['awake', 1300, 1575, 0, 9999, 1, 0], ['awake', 1575, 1620, 0, 9999, 1, 1], ['awake', 1620, 1835, 0, 9999, 1, 0], ['awake', 1835, 1880, 0, 9999, 1, 1], ['awake', 1880, 2075, 0, 9999, 1, 0], ['awake', 2075, 2130, 0, 9999, 1, 1], ['awake', 2130, 2280, 0, 9999, 1, 0],
    ['dream', 1900, 2540, 0, 9999, 1, 0], ['dream', 2540, 2610, 0, 9999, 1, 1], ['dream', 2610, 2830, 0, 9999, 1, 0], ['dream', 2830, 2890, 0, 9999, 1, 1], ['dream', 2890, 3270, 0, 9999, 1, 0], ['dream', 3270, 3330, 0, 9999, 1, 1], ['dream', 3330, 3400, 0, 9999, 1, 1],
    ['awake', 3300, 3440, 0, 9999, 1, 0], ['awake', 3440, 3500, 1400, 9999, 1, 2], ['awake', 3500, 3655, 0, 9999, 1, 0], ['awake', 3655, 3700, 0, 9999, 1, 1], ['awake', 3700, 3920, 0, 9999, 1, 0],
    ['dream', 3590, 3850, 0, 9999, 1, 0], ['dream', 3850, 3900, 0, 9999, 1, 1], ['dream', 3900, 4200, 0, 9999, 1, 0], ['dream', 4200, 4250, 0, 9999, 1, 1], ['dream', 4250, 4365, 0, 9999, 1, 0], ['dream', 4365, 4425, 0, 9999, 1, 1], ['dream', 4425, 4655, 0, 9999, 1, 0], ['dream', 4655, 4860, 0, 9999, 1, 1], ['dream', 4860, 5060, 0, 9999, 0, 1],
    ['awake', 4030, 4180, 0, 9999, -1, 2], ['awake', 4810, 4940, 0, 9999, 1, 0], ['awake', 4940, 5020, 0, 9999, 1, 2], ['awake', 5020, 5355, 0, 9999, 1, 0], ['awake', 5355, 5405, 0, 9999, 1, 1], ['awake', 5405, 5995, 0, 9999, 1, 0], ['awake', 5995, 6067, 0, 9999, 1, 2], ['awake', 6067, 6175, 0, 9999, 1, 0], ['awake', 6175, 6250, 0, 9999, 1, 2],
    ['awake', 6250, 6385, 0, 9999, 1, 0], ['awake', 6385, 6440, 0, 9999, 1, 2], ['awake', 6440, 6645, 1700, 9999, 0, 1], ['awake', 6440, 7050, 0, 9999, 1, 0], ['awake', 7050, 7100, 0, 9999, 1, 1], ['awake', 7100, 9999, 0, 9999, 1, 0],
    ['dream', 5060, 5465, 0, 9999, 1, 0], ['dream', 5465, 5510, 0, 9999, 1, 1], ['dream', 5510, 5625, 0, 9999, 1, 0], ['dream', 5625, 5675, 0, 9999, 1, 1], ['dream', 5675, 5835, 0, 9999, 1, 0], ['dream', 5835, 5890, 0, 9999, 1, 1], ['dream', 5890, 6020, 0, 9999, 1, 0], ['dream', 6020, 6072, 0, 9999, 1, 1], ['dream', 6072, 6150, 0, 9999, 1, 0], ['dream', 6150, 6280, 0, 9999, 0, 0],
  ],
  /** the tapir eats: back to the flower over the floor that leads there */
  back: [['dream', 6130, 6290, 0, 9999, -1, 0], ['dream', 6085, 6130, 0, 9999, -1, 1], ['dream', 5990, 6085, 0, 9999, -1, 0], ['dream', 5945, 5990, 0, 9999, -1, 1], ['dream', 5815, 5945, 0, 9999, -1, 0], ['dream', 5760, 5815, 0, 9999, 0, 2], ['dream', 5660, 5760, 0, 9999, 1, 0]],
};
/** up himself: to the next tuft over him, two hops from near its edge */
export function climb(boughs, x, y) {
  const q = boughs.filter((o) => o[1] < y - 45 && Math.max(o[0] - x, x - o[0] - o[2], 0) < (y > 1390 ? 900 : 190)).sort((a, b) => b[1] - a[1])[0]; if (!q) return ['hill', 0, 0, 0, 0, 0, 0];
  const mid = q[0] + q[2] / 2, d = mid - x, edge = Math.max(q[0] - x, x - q[0] - q[2], 0); return ['hill', 0, 0, 0, 0, Math.abs(d) < 18 ? 0 : Math.sign(d), edge < 60 ? (y - q[1] > 84 ? 2 : 1) : 0];
}
export async function hand({ look, steer, flick, late, max, page, way }) {
  const wait = (ms) => page.waitForTimeout(ms), t0 = Date.now(); let foot = 9999, next = 0, two = 0;
  while (Date.now() - t0 < max) {
    const s = await look(); if (s.over) return; if (s.g) foot = s.y; if (s.stale) { await steer(0); await wait(150); continue; }
    if (s.hang !== null) { await wait(late); await steer(0); const d0 = s.doors; while ((await look()).doors === d0 && Date.now() - t0 < max) await wait(60); await wait(late); continue; }
    const p = s.w === 'hill' ? climb(s.boughs, s.x, foot) : (s.eats && s.w === 'dream' ? ROADS.back : ROADS.road).find((q) => q[0] === s.w && s.x >= q[1] && s.x < q[2] && s.y >= q[3] && s.y < q[4]); if (!p) { await wait(60); continue; }
    await steer(p[5]); if (p[6] && s.g && Date.now() > next) { await flick(180); next = Date.now() + 700; two = p[6] > 1 ? Date.now() + 330 : 0; } if (two && Date.now() > two) { two = 0; await flick(300); } await wait(25);
  }
}
