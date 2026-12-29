/**
 * THE HAND THAT PLAYS 9-2 (ENG-W5G; Rising Heat, riseHeat.ts): what a thumb does at each look, and nothing of how. The built page is played by it with real touches (tools/testlink/riseplay.mjs), and the bare engine,
 * without a page (tools/difficulty/riseHand.ts, for wayPace.ts): one hand, so the two never tell different stories. Hands: `sure` knows every answer; `child` 0.26 s late and strays now and then; `slow` 0.3 to 1 s behind at every
 * step; `late` as slow, and flicks only in the middle of a slab; `never` sees nothing. In the room where the ocelot keeps a hole open child, slow and steps first do what the picture asks, which is wrong.
 * TWO SLOW HANDS, equally late: `slow` runs on till it looks again, `steps` judges the distance, slides for so long and lifts. Say which one played (the lead, 12-28; reference/qa-reports/ENG-W92/logs/room16-1228.txt).
 */
/** what it sees; written so that a page can be handed it as it stands (no name from outside) */
export const riseState = (e) => {
  const h = e?.pieces?.find((q) => q.kind === 'rise'); if (!h) return null;
  const p = e.player, v = e.pieceHost.view;
  return { X0: h.laid.row.x, gap: h.breath?.map((k) => ({ f: k.f, c: k.c, open: !!k.open })).sort((x, y) => Math.abs(x.f - h.at) - Math.abs(y.f - h.at))[0], beat: h.beat, flare: h.flare && { ...h.flare }, rest: h.laid.row.rest ?? -1, chick: h.chick?.phase, chickRow: h.laid.row.chick, age: Math.max(...h.run.age.filter((_, i) => h.run.holes[i] >= 0 && h.laid.row.heals), 0), ask: h.ask && { ...h.ask }, walls: h.laid.row.walls ?? [], cheers: h.cheers, easy: e.pieceHost.easy, t: e.gameTime, x: p.x - h.laid.row.x, y: p.y, g: p.grounded, vy: p.vy, hp: p.hp, ys: h.ys, at: ((f) => (p.grounded && f >= 0 && p.x > h.laid.row.x - 30 ? f : h.at))(h.ys.findIndex((y) => Math.abs(p.y - y) < 4)) /* (by his feet: the piece's own count is a frame late as he lands, and a slow hand went on for a second as if he were still a floor lower, back into his hole. 12-29) */, holes: h.run.holes, steer: e.pieceHost.steer ?? 0, vx: Math.round(p.vx), stops: h.stops(), since: h.run.since, cold: h.run.cold, seat: h.seated && h.cat.phase === 'lid' ? h.cat.c : h.seated ? -2 : -1, kept: !!h.kept, comes: !!h.copies, weak: h.run.weak, thrown: h.thrown, cat: h.cat.phase, catX: h.cat.x - h.laid.row.x, end: h.end && { ...h.end }, sits: h.heat.sits > 0, watches: h.stops() && !(h.heat.sits > 0), first: h.first ? h.first.t : -1, petals: h.log.filter((k) => k.what === 'petal').length, travels: !!e.travelLook, pink: h.heat.heat, smoke: h.smokes.map((k) => k.kind), kind: h.log.filter((k) => k.what === 'kind').length, cells: h.laid.row.floors.map((f) => f.cells), ups: h.laid.row.floors.map((f) => f.up), said: h.log.slice(-12).map((k) => `${k.t.toFixed(2)}${k.what}${k.f}.${k.c}`).join(" "), log: h.log.map((q) => q.what), view: { x: v.x, y: v.y, w: v.w, h: v.h, zoom: v.zoom } };
};
export const LATE = { sure: 0, never: 0, child: 260, slow: 700, late: 700, steps: 700 };
/** one hand for one play. `q0`: the first look; `io`: lift(), slide(-1|0|1), flick(lean), wait(ms), S() another look, now() (ms), once(name) a picture; whatever it yields is awaited by who drives it */
export function riseHand(q0, io, { hand = 'sure', eager: isEager = false, own: isOwn = false, rnd = Math.random } = {}) {
  const top = q0.ys.length - 1, W = q0.cells[0].length * 140, n = q0.cells[0].length, slow = LATE[hand] ?? 0;
  const ends = (f) => q0.ups[f - 1] >= 300 || /^p+$/.test(q0.cells[f - 1]), section = (f) => { let roof = f + 1, base = f; while (roof < top && !ends(roof)) roof++; while (base > 0 && !ends(base)) base--; return { base, roof }; };
  let own = 0, dir = 1, outs = 0; const flat = []; const eager = new Map(), told = new Map();
  const mid = (c) => (c + 0.5) * 140;
  function* look(q) {
    if (q.ask?.t > 1.85) told.set(q.ask.roof, q.ask.c);
    if (hand === 'never') {
      // (never still, reads nothing)
      if (rnd() < 0.5) dir = -dir; if (q.x < (q.at === q.rest ? -290 : 20)) dir = 1; if (q.x > W + 30) dir = -1;
      if (rnd() < 0.6) { yield io.flick(dir); if (rnd() < 0.6) { yield io.wait(120); yield io.flick(dir); } }
      yield io.slide(dir); yield io.wait(250 + rnd() * 600); return;
    }
    // (the rest: out where the wall is open, and up over the sill)
    if (q.at === q.rest) {
      yield io.once('rest'); if (q.x < -60) yield io.once('balcony');
      if (!q.g) { yield io.slide(q.x < 40 ? 1 : 0); return; }
      if (q.x > -112 - 16 * (outs % 5)) { yield io.slide(-1); return; }
      outs++; yield io.lift(); if (slow) yield io.wait(slow); yield io.flick(1); yield io.wait(110); yield io.flick(1); yield io.slide(1); yield io.wait(350); return;
    }
    if (q.x < 24 || q.at >= top) { yield io.slide(1); return; }
    // (more than two low floors under the roof: the line's own first floor is two under it; till then he only goes up)
    const sec = section(q.at), roof = sec.roof, base = Math.max(sec.base, roof - 3), climbs = q.at < base, c = Math.floor(q.x / 140), f = q.at, hid = /[hq]/.test(q.cells[roof - 1]), little = q.chickRow && q.chickRow.f === roof - 1 && q.chick !== 'home', fits = [...q.cells[roof - 1]].flatMap((k, i) => ((little ? i === q.chickRow.c : k === 'm' ? (q.cells[roof - 2][1] === 't' ? i === 1 : i === 0) : hid ? (told.has(roof) ? told.get(roof) === i : true) : k !== 'p') && q.cells[roof - 2][i] === 't' && q.cells[roof - 3][i] === 't' ? [i] : []));
    const by = q.holes[base + 1] >= 0 ? q.holes[base + 1] : c, L = fits.sort((a, b) => Math.abs(a - by) - Math.abs(b - by))[0], h1 = q.holes[base + 1], h2 = q.holes[base + 2];
    // (--eager: he flicks into every stop there is, once: is it done, and how soon?)
    if (isEager && (q.watches || q.travels) && !eager.has(`${q.travels ? 'look' : 'answer'} ${q.at}`)) {
      yield io.wait(250); const t0 = io.now(); let k; yield io.flick(); while ((k = yield io.S()).g && io.now() - t0 < 1500) yield io.wait(8);
      eager.set(`${q.travels ? 'look' : 'answer'} ${q.at}`, k.g ? 'LOST' : `${io.now() - t0} ms`); return;
    }
    if (q.sits || q.watches || q.travels) { yield io.lift(); return; }
    // (crust that breathes on his way: he waits till it bears. A child looks once and goes; a sure hand sees that it has just come)
    const period = q.easy ? [3.2, 0.9] : [1.9, 1.2], into = q.beat % (period[0] + period[1]);
    const go = function* (x, near = 20) {
      // (`slow`: as late as `late`, but he flicks as soon as he is under the right slab, which breaks all along; `late` only within 24 px of its middle, and past it he has run before he looks again)
      if ((hand === 'slow' || hand === 'steps') && near >= 14) near = 52;
      if (q.gap && q.at === q.gap.f && q.g && (q.x - (q.gap.c + 0.5) * 140) * (x - (q.gap.c + 0.5) * 140) < 0 && Math.abs(q.x - (q.gap.c + 0.5) * 140) < 130 && Math.abs(q.x - (q.gap.c + 0.5) * 140) > 70 && (q.gap.open || (hand === 'sure' && into > period[0] - 0.9))) { yield io.lift(); return false; } const d = x - q.x;
      // (`steps`: as late as `slow`, but he judges how far it is and slides for so long, 30% too short or too long, and lifts; `slow` holds on till he looks again, 0.3 to 1 s later, and runs past a slab in the middle)
      if (hand === 'steps' && Math.abs(d) > near && q.g) { yield io.slide(Math.sign(d)); yield io.wait((Math.abs(d) / 275) * 1000 * (0.7 + 0.6 * rnd())); yield io.lift(); return false; }
      yield io.slide(Math.abs(d) > near ? Math.sign(d) : 0); return Math.abs(d) <= near; };
    // (no place looks thin: he has made a puff, and waits for what comes down; and a wall on his way: over it, and on, and down he goes)
    if (hid && q.ask && !told.has(roof) && q.g) { yield io.lift(); return; }
    // (--own: SCOUT-W7's way: he stood in his own draft and it blew: up, a bump, down again, and over to the mark)
    if (isOwn && hid && f === base && h1 >= 0 && h1 !== L && !own) { if (h2 !== h1) { if (yield* go(mid(h1), 14)) { yield io.lift(); yield io.flick(); yield io.wait(500); } } else { own = 1; yield io.lift(); yield io.wait(1500); } return; }
    // (fire: away from it, at once; a child a little later)
    if (q.flare && Math.abs(q.x - mid(q.flare.c)) < 74) { if (slow) yield io.wait(slow * 0.6); yield io.slide(q.flare.c === 0 ? 1 : q.flare.c === n - 1 ? -1 : q.x < mid(q.flare.c) ? -1 : 1); return; }
    // (he keeps it open: his first hole says where the ocelot sits down, and it must be the one on the right; then the line at the left. A child and a slow hand first do what the picture asks: left)
    if (q.cells[roof - 1][0] === 'm' && q.cells[roof - 2][1] !== 't' && roof - sec.base === 3) {
      const g = sec.base, low = q.holes[g + 1], up = q.holes[g + 2], W = (hand === 'child' || hand === 'slow' || hand === 'steps') && !q.log.includes('wakes') ? 0 : 2;
      if (!q.g) { if (q.thrown) yield io.slide(q.vy > -650 && q.y < q.ys[roof] + 40 ? 1 : 0); return; }
      if (slow) yield io.wait(slow * (0.4 + rnd()));
      if (q.comes || q.seat === -2) { yield io.lift(); return; }
      const built = up === 0 && low === 0, sits = q.kept || q.seat >= 0, down = q.holes[f] >= 0 ? q.holes[f] : q.weak[f] >= 0 ? q.weak[f] : 0;
      if (f === g) {
        if (!sits) { if (yield* go(mid(W), 24)) { yield io.lift(); yield io.flick(); yield io.wait(300); } return; }
        if (built) { yield* go(mid(0), 8); return; }
        if (up === 0 || low < 0) { if (yield* go(mid(up === 0 ? 0 : 2), 24)) { yield io.lift(); yield io.flick(); yield io.wait(300); } return; }
        if (yield* go(mid(low), 16)) { yield io.lift(); yield io.flick(); yield io.wait(70); yield io.flick(low ? -1 : 1); yield io.slide(low ? -1 : 1); yield io.wait(330); } return;
      }
      if (f === g + 1 && sits && up !== 0) { if (yield* go(mid(0), 24)) { yield io.lift(); yield io.flick(); yield io.wait(300); } return; }
      yield* go(mid(down), 6); return;
    }
    // (the mirror with no middle: the line stands at the left; then down to the floor that is left over, and a hole in it at the right: the roof opens over the line; up again, and in)
    if (q.cells[roof - 1][0] === 'm' && q.cells[roof - 2][1] !== 't' && q.g) {
      const g = sec.base, low = q.holes[g + 1], made = q.holes[g + 2] === 0 && q.holes[g + 3] === 0, ready = made && q.holes[roof] === 0; yield io.once(ready ? 'mirror-open' : made ? 'mirror-made' : 'mirror');
      if (ready || !made) {
        if (f === g) { if (low < 0) { if (yield* go(mid(1), 24)) { yield io.lift(); yield io.flick(); yield io.wait(240); } } else if (yield* go(mid(low), 16)) { yield io.lift(); yield io.flick(); yield io.wait(70); yield io.flick(low ? -1 : 1); yield io.slide(low ? -1 : 1); yield io.wait(330); } return; }
        if (f === g + 1) { if (!(yield* go(mid(0), ready ? 6 : 20))) return; if (!ready) { yield io.lift(); yield io.flick(); yield io.wait(300); } return; }
        if (yield* go(mid(q.holes[f] >= 0 ? q.holes[f] : 0), 10)) { yield io.lift(); yield io.wait(120); } return;
      }
      if (f > g) { const h = q.holes[f]; if (h >= 0) yield* go(mid(h), 8); return; }
      if (low === 2) { if (yield* go(mid(1), 14)) { yield io.lift(); yield io.flick(); yield io.wait(300); } } else if (yield* go(mid(2), 14)) { yield io.lift(); yield io.flick(); yield io.wait(300); } return;
    }
    const wall = q.walls.find((w) => w.f === base + 1), near0 = (wall && f === base && q.x < wall.c * 140) || climbs;
    if (wall && f === base + 1 && h1 !== L) { yield* go(mid(wall.c), 6); return; }
    if (hand === 'child' && rnd() < 0.02) { yield io.slide(rnd() < 0.5 ? 1 : -1); yield io.wait(400); }
    const B = climbs ? [...q.cells[f]].flatMap((k, i) => (k === 't' ? [i] : [])).sort((a, b) => Math.abs(a - c) - Math.abs(b - c))[0] : near0 ? 0 : L, side = climbs ? (L < B ? -1 : 1) : near0 || L < n - 1 ? 1 : -1, hB = climbs ? q.holes[f + 1] : h1;
    // (under the foot of the last lift: up by the hole that stands open there, and over to it)
    if (q.end && q.end.phase === 'lifts' && q.g && q.at < top - 3) { const h = q.holes[q.at + 1]; if (h < 0) { yield io.lift(); return; } if (yield* go(mid(h), 16)) { yield io.lift(); yield io.flick(); yield io.wait(500); } return; }
    if (q.end) { yield* go(mid(q.end.c), 16); if (q.end.phase === 'gone') yield io.slide(1); return; }
    if (!q.g && !q.thrown && q.cells[roof - 1][0] === 'm' && q.cells[roof - 2][1] !== 't' && q.holes[sec.base + 2] === 0 && q.holes[sec.base + 3] === 0 && q.holes[roof] !== 0) { yield io.slide(0); return; }
    if (!q.g) {
      // (in the air: thrown, he lets it carry him and steers off over the new floor; floated to a crust that has just opened, off to the side)
      if (q.thrown) yield io.slide(q.vy > -650 && q.y < q.ys[roof] + 40 ? side : 0);
      else if (h1 === L && h2 === L && f > base) yield io.slide(side);
      else if (f === base || climbs) yield io.slide(q.holes[f + 1] === c && q.y < q.ys[base] - 60 ? side : 0);
      else yield* go(mid(L), 12);
      return;
    }
    if (slow) yield io.wait(slow * (0.4 + rnd()));
    if (f === base || climbs) {
      // (the first hole, where the roof over it all is thin; and up through it)
      if (!(yield* go(mid(B), 24))) return;
      yield io.lift(); if (hB !== B && f === 0) yield io.once('sees'); yield io.flick();
      // (a shaft stands open over him and blows: ONE flick, and he waits for it. All hands flicked twice there, 0.07 s apart, and so none ever met the shaft that one no longer lifted him in: READ-1, 12-28. `flat`: how many did not)
      if (hB === B && q.holes[f + 2] === B && q.cold !== B && q.since >= 1.15 && !['comes', 'stuck', 'lid'].includes(q.cat)) {
        const was = `floor ${f}, x ${Math.round(q.x)}, holes ${q.holes.slice(f + 1, roof + 1).join('/')}`; const saw = []; for (let i = 0, up = false; i < 30; i++) { yield io.wait(33); const k = yield io.S(); if (k.thrown || k.at !== f) return; up ||= !k.g; saw.push(`${k.t.toFixed(2)}:${Math.round(k.ys[f] - k.y)}${k.cold === B ? 'c' : ''}${k.holes[f + 1] === B && k.holes[f + 2] === B ? '' : 'shut'}`); if (up && k.g) break; } const said = (yield io.S()).said;
        // (his thumb ran on while he made up his mind, and he broke the crust BESIDE the shaft: a floor has one hole, so that one shut. His miss, not the shaft's; a shaft that shuts by itself is still told)
        if (said.split(' ').some((k) => { const m = /^([\d.]+)hole(\d+)\.(\d+)$/.exec(k); return m && +m[1] > q.t && +m[2] === f + 1 && +m[3] !== B; })) return;
        flat.push(`${was}, decided at ${q.t.toFixed(2)} (steam ${q.since.toFixed(2)} s, ${q.log.at(-1)}); then second:height ${saw.join(' ')}; said ${said}`); return; }
      if (hB === B) { yield io.wait(70); yield io.flick(side); yield io.slide(side); yield io.wait(330); } else yield io.wait(240);
      return;
    }
    if (q.cat === 'comes' || q.cat === 'stuck' || q.cat === 'lid') { if (f === base + 2) yield* go(mid(L), 20); else yield io.lift(); return; }
    if (q.since < 1.15) { if (c === L) yield io.slide(side); else yield io.lift(); return; }
    // (the floor under him has shut, and the roof is open already, the ocelot's hole: his next one belongs right under it)
    const open = q.holes[roof];
    // (a line he has ridden himself, and bumped, is cold: no steam. He does not wait for it, he goes down and makes it again)
    if (little && h1 === L && h2 === L && q.cold === L) { yield* go(mid(L), 6); return; }
    if (little && h1 === L && h2 === L) { yield io.slide(c === L ? side : 0); return; }
    if (h1 < 0 && f === base + 1) { const to = open >= 0 ? open : h2 >= 0 ? h2 : L; if (!(yield* go(mid(to), 18))) return; yield io.lift(); yield io.flick(); yield io.wait(200); return; }
    // (his line stands under plain rock: into it all the same; it bumps his head, and lets him down to where he can begin again)
    // (or the floor he is on has shut and the line stands over it: into the rush)
    const at = h1 >= 0 && h1 !== L ? h1 : h1 < 0 && h2 >= 0 ? h2 : L;
    yield io.once(h2 === at ? `line-${base}` : `steam-${base}`);
    // (up on the top one, with no line: down again by the hole he came up by)
    if (f === base + 2 && h2 >= 0 && h1 !== h2) { yield* go(mid(h2), 6); return; }
    yield* go(mid(at), 6);
  }
  return { look, top, ends, section, eager, flat };
}
