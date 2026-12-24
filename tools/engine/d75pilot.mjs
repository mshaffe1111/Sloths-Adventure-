/**
 * WHO WALKS 7-5's GRAY HALL (DIRECT-63, toy 7-55): one plain player, used on the bare engine (d75play.ts) and in the page by touch (d75shoot.mjs). He reads feet: he knocks on the first
 * sleeper, and on every one without dust. With friends behind him he hops a cracked tile and stands beyond it till they are over; he leaps the holes; he waits at a door until it opens.
 * `marks`: MARKS_75 of the setting. `sloppy` (0..1): a thumb that comes so much late (s) at each leap, and drawn anew by `rnd`. `miss` (0..1): so many of his leaps have no second jump, and fall short. `runs`: he waits for nobody at a tile, only at a door. `looks` (s): so long he stands on the fourth step, as he landed on it, over his friends
 */
export function pilot(marks, { looks = 0, miss = 0, sloppy = 0, rnd = Math.random, knocks, runs = false } = {}) {
  const F = 1000, done = new Set(), S = { j: 0, air: 0, two: false, leap: null, late: 0, waits: '', at: 0, stage: 0 };
const Z = marks.sill, steps = [[Z + 70, F - 60, Z - 26], [Z + 240, F - 130, Z + 120], [Z + 20, F - 180, Z + 170], [Z - 190, F - 215, Z - 50], [Z + 120, F - 295, Z - 104], [Z + 440, F - 365, Z + 318], [Z + 290, F - 440, Z + 412], [Z + 60, F - 505, Z + 182], [Z + 210, F - 580, Z + 88]];
  /** one step: `w` = { x, y, vy, g(rounded), men, doors: [{ open }] }; returns the pad */
  return (w) => {
    const pad = {}, { x, y, g, vy, men } = w, near = (a, b, d) => Math.abs(a - b) < d;
    S.waits = '';
    if (!g) {
      S.air++;
      const L = S.leap; if (!L) { pad.right = S.dir !== -1; pad.left = S.dir === -1; if (S.j > 0) { S.j--; pad.jump = true; } return pad; }
      const d = L.x - x, far = Math.abs(d);
      if (far > 8) pad[d > 0 ? 'right' : 'left'] = true;
      if (S.j > 0) { S.j--; pad.jump = true; }
      // the second jump: at the top of the first, if he is not over and up yet
      if (!S.two && vy > -90 && !(y < L.y && far < 40) /* (over it, and coming down on it) */ && (y > L.y - 30 || (far > 110 && y > L.y - 60))) { /* (well over it already: no second one. On the page it came when he had landed, and shot him off the slab over his friends again, 103 times in ten plays: the lead's 60 s, 12-24) */ S.two = true; pad.press = pad.jump = true; S.j = 12; }
      return pad;
    }
    S.air = 0; S.two = false; S.leap = null; S.dir = 1;
    const jump = (to, off = 0) => { if (S.late === 0) S.late = 1 + Math.round(sloppy * rnd() * 30); if (--S.late > 0) return false; S.leap = to; S.two = miss > 0 && rnd() < miss; S.j = 12 + off; pad.press = pad.jump = true; const d = to.x - x; pad[d > 0 ? 'right' : 'left'] = true; S.dir = d > 0 ? 1 : -1; return true; };
    // the steps that turn back
if (x > Z - 60 || (y < F - 170 && x > Z - 400 && x < Z + 600)) {
      const i = steps.findIndex(([, sy]) => near(y, sy, 6)), k = i + 1;
      if (k >= steps.length) { pad.right = x < marks.exit.x; return pad; }
      if (k === 4 && (S.looked = (S.looked ?? 0) + 1 / 30) < looks) { return pad; } /* (he lands, and stands as he landed, looking left: a finger does not tidy up. It used to turn him round here, and so hid that they said no goodbye to whoever does not; the lead, 12-24) */
      const [tx, ty, edge] = steps[k];
      if (near(x, edge, 14)) jump({ x: tx, y: ty }); else pad[edge > x ? 'right' : 'left'] = true;
      return pad;
    }
    // a knock: he is awake, or his present is out, before Pokey goes on
    const k = men.findIndex((m, i) => !done.has(i) && (knocks ? knocks.includes(m.id) : i === 0 || !m.dust) && x > m.x - 60 && x < m.x + 10);
    if (k >= 0) { if (men[k].phase !== 'asleep') { done.add(k); S.on = k; } else if (S.at !== k + 1) { S.at = k + 1; pad.right = true; } else { S.at = 0; pad.punch = true; done.add(k); S.on = k; } return pad; }
    if (S.on !== undefined) { const m = men[S.on]; if (m.dust ? m.given : m.moss > 0.95 || m.phase === 'awake') S.on = undefined; else { S.waits = 'a knock'; return pad; } }
    const friends = men.filter((m) => m.comes && m.phase !== 'asleep');
    // the holes: on the ground before one, or on one of its ledges
    for (const [x0, x1, spots] of [...marks.leaps.map((q, h) => [...marks.holes[h], q]), ...(marks.pits ?? []).map((q) => [q.x0, q.x1, q.spots])]) {
      if (x < x0 - 40 || x > x1 - 10) continue;
      let i = 0; spots.forEach((q, n) => { if (near(y, q.y, 6) && near(x, q.x, 60)) i = n; });
      const to = spots[i + 1]; if (!to) break; const d = to.x > spots[i].x ? 1 : -1, lip = i === 0 ? x0 : spots[i].x + 45 * d;
      if ((x - lip) * d > -22) jump(to); else pad[d > 0 ? 'right' : 'left'] = true;
      return pad;
    }
    // out of a tile's sand
    if (y > F + 20) { pad.right = true; if (S.sand === undefined) S.sand = 0; if (S.sand++ % 14 === 0) { pad.press = true; S.j = 12; } return pad; }
    S.sand = undefined;
    // the fallen wall: slab to slab, turning back, and over
    for (const q of marks.walls ?? []) {
      if (x < q.x - 420 || x > q.x + 60) continue;
      let i = 0; q.spots.forEach((z, n) => { if (n && near(y, z.y, 6)) i = n; });
      if (i === q.spots.length - 1) { pad.right = true; return pad; }
      const from = q.spots[i], to = q.spots[i + 1], d = to.x > from.x ? 1 : -1, edge = i ? from.x + 38 * d : from.x;
      if (near(x, edge, 14)) jump(to); else pad[edge > x ? 'right' : 'left'] = true;
      return pad;
    }
    // a tile: alone he runs over it; with friends he hops it, and stands beyond till they are over
    const own = !w.heavy || !friends.length;
    for (const [a, b] of marks.tiles) {
      if (!own && x > a - 30 && x < a - 2) { jump({ x: b + 34, y: F }); return pad; }
      if (!own && !runs && x >= b && x < b + 110 && friends.some((m) => m.x < b + 6 && m.x > b - 1200)) { S.waits = 'friends at a tile'; if (x < b + 70) pad.right = true; return pad; }
    }
    const door = w.heavy && marks.doors.find((d, i) => !w.doors[i]?.open && x > d.plate.x0 - 40 && x < d.door + 20);
    if (door) { S.waits = 'the door'; if (x < door.door - 36) pad.right = true; return pad; }
    if (marks.blocks.some((q) => q - 35 - x < 40 && q - 35 - x > 0)) { S.leap = null; S.j = 12; pad.press = pad.jump = true; pad.right = true; return pad; }
    pad.right = true;
    return pad;
  };
}
