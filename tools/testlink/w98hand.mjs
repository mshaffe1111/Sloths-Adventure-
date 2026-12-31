/**
 * A HAND FOR 9-8's GRAY TOY (ENG-W5D): looks at the running game after each of its steps and says what the thumb wants. `route`: where he goes, in order: { x, y (the floor he is to stand on), from?
 * (he takes off this near, px), wait?: 'gate' n (he stands there till gate n is open), hold?: s }. Whatever comes at him on his own way he hops, if there is room over him.
 * `board`: a seesaw; `again`: round once more till that gate is open; `lit`: he waits there for that lantern.
 * who: 'sure' (0.15 s behind, knows the way and never stops to look), 'late' (0.25 s behind what he sees; before a gate he keeps his thumb pushed), 'child' (0.3 s behind, stops to look now and then, hops for nothing), 'small' (the same, and half a second behind), 'flees' (as late, and in the last room he lets go twice and runs), 'never' (never stands still, not even before a gate: he goes to and fro).
 * One self-contained function: it is sent into the page as text.
 */
export function hand98(e, route, who, seed) {
  let n = 0, s = seed * 9301 + 7, wait = 0, idle = 1.5, last = null, tries = 0, back = 1, pressT = 0, hop = false, held = 0, lastX = 0, steps = 0, high = 0, high1 = 0, ph = 0, two = false, sent = -9, slow = 0, asks = false, flees = 0, fled = 0, stood = 0, came = -1, seek = null, least = 0, hungX = NaN, hungT = 0;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const piece = () => e.pieces.find((q) => q.kind === 'behindHim'), lag = { late: 0.25, child: 0.3, never: 0.1, sure: 0.15, small: 0.5, flees: 0.25 }[who], kid = who === 'child' || who === 'small', queue = [];
  const see = () => { const p = e.player, q = piece(); return { t: e.gameTime, x: p.x + p.vx * slow, y: p.y, g: p.grounded, c: !!p.climbing, vy: p.vy, it: q.it.it && { ...q.it.it }, knot: q.it.knot, up: [...q.up], lit: [...q.it.lit], shy: q.it.shyT >= 0, burn: q.burn }; };
  /** @type {any} */
  const at = { get n() { return n; }, get tries() { return tries; }, get slow() { return slow; }, /** he is on his way to knot k (a test puts him there) */ to(k) { n = route.findIndex((a) => a.knot === k); starts = Math.max(0, route.findIndex((a) => a.knot === k - 1)); } };
  let had = -1, look = false;
  let starts = 0;
  /** a flick is held as long as he means it to be, however late the page hears of it: not let go because he has not left the ground yet */
  const holds = (now) => pressT > 0 && ((now.vy < 0 && !now.g) || (now.g && now.t - sent < 0.2));
  at.pad = () => {
    // (how long his thumb takes to be felt, by its last hops: he reckons with it, as anybody does on his own phone, and sees himself where he will be)
    if (asks && !e.player.grounded && e.player.vy < 0) { asks = false; slow += (Math.min(0.3, Math.max(0, e.gameTime - sent - 0.034)) - slow) * 0.5; } else if (asks && e.gameTime - sent > 0.5) asks = false;
    const now = see(), out = {};
    // (he fell back before he had come by the knot up there: the storey under it is his again, and its knot)
    if (now.knot < had) { const k = route.findIndex((a) => a.knot === now.knot); if (k >= 0) { n = starts = k; high = high1 = ph = 0; } }
    had = now.knot;
    queue.push(now);
    while (queue.length > 1 && queue[1].t <= now.t - lag) queue.shift();
    const old = queue[0], q = piece();
    // (put back to the knot: from the first step of the way after it)
    if (q.it.count.zings > tries) { tries = q.it.count.zings; }
    if (now.burn > 0) { last = 'burn'; return out; }
    if (last === 'burn') { last = null; least = 0; came = q.it.t; high = high1 = ph = 0; /* (caught just as he came by the next knot: it is that one he is at now) */ { const k = route.findIndex((s) => s.knot === now.knot); if (k >= 0 && k + 1 > starts) starts = k + 1; } n = starts; look = true; wait = 0.5 + (kid ? rnd() : 0); idle = 0.8 + rnd() * 2.5; }
    // (he looks; what comes near him ends that)
    if (wait > 0) { wait -= 1 / 30; if (!old.it || (who !== 'never' && Math.hypot(old.it.x - now.x, old.it.y - now.y) > 190)) return out; wait = 0; }
    // (he fell short of where he was going: from the step before)
    while (now.g && n > 0 && n > least && (n > starts || now.y > route[n - 1].y + 150) && route[n].board === undefined && (route[n].y <= route[n - 1].y || route[n - 1].climb) && now.y > Math.max(route[n].y, route[n - 1].y) + 20 && !route[n].climb) n--;
    // (he has run on without his thread, and a small light goes to its knot: back to it)
    if (q.it.afar && q.it.guide && now.g && route[n]?.knot !== now.knot) { const k = route.findIndex((a) => a.knot === now.knot); if (k >= 0 && k < n && Math.abs(now.y - route[k].y) < 60) { n = k; high = high1 = ph = 0; } }
    // (he goes round, and sees the gate open: he leaves the round there and then, if what follows him is not in between)
    for (let a = n; a <= n + 2; a++) { const g = route[a]?.again; if (g && old.up[g.gate] >= 1 && now.up[g.gate] >= 1) { const to = route[a + 1].x; if (!old.it || (old.it.x - now.x) * (old.it.x - to) > 0) { n = Math.abs(now.x - route[a + 2].x) < Math.abs(to - route[a + 2].x) + 24 ? a + 2 : a + 1; high = high1 = 0; } break; } }
    // (and it has shut again before him: round once more)
    for (let a = n - 1; a >= Math.max(starts, n - 2); a--) { const g = route[a]?.again; if (g && now.g && old.up[g.gate] <= 0 && now.up[g.gate] <= 0 && Math.abs(now.y - route[a + 1].y) < 50) { n = a - g.back; high = high1 = 0; break; } }
    // (put back, and what he lit still burns: the gate of this storey stands open, or the steps he lit: he goes straight there, as anybody does who sees it)
    if (look && now.g) {
      look = false;
      // (put back to a lantern that burns, storeys up: from there. And what burns already he need not light again: up past it)
      if (q.it.rung) for (let a = starts; a < route.length && route[a].knot === undefined; a++) if (Math.abs(route[a].y - q.it.rung.floor) < 6) n = a;
      if (route[starts].on) { const G = q.row.gates[route.slice(starts).find((s) => s.gate !== undefined).gate].by; let a = starts; while (route[a].on && G[a - starts] !== undefined && now.lit[G[a - starts]] > 0) a++; n = least = a; }
      const K = route[starts - 1];
      for (let a = starts; a < route.length && route[a].knot === undefined; a++) if ((route[a].gate !== undefined && !route[a].again && now.up[route[a].gate] >= 1 && K && route[a].y === K.y) || (route[a].lit !== undefined && now.lit[route[a].lit] > 0)) { n = a; break; }
    }
    // (the gate he stands at has shut again before him; the bright bit runs from it to its dark lantern a second time, and he sees it: back he goes, and does it)
    if (now.g && n > starts) { const c = q.told.filter((m) => m.what === 'asks' && m.t > came), k = c.at(-1)?.n; if (c.length > 1 && c.at(-2).n === k && now.up[k] <= 0 && Math.abs(now.x - q.row.gates[k].x) < 42 && Math.abs(now.y - q.row.gates[k].floor) < 6 && q.row.gates[k].by.every((l) => now.lit[l] <= 0)) { const L = q.row.lanterns[q.row.gates[k].by[0]], a = route.findIndex((s, i) => i >= starts && i < n && Math.abs(s.y - now.y) < 6 && Math.abs(s.x - L.x) < (L.near ?? 30) + 10); if (a >= 0) n = a; else seek = { x: L.x, y: now.y }; high = high1 = ph = 0; came = q.it.t; } }
    // (no step of his way goes by it on this floor: straight to it, then)
    if (seek && (Math.abs(now.y - seek.y) > 60 || Math.abs(now.x - seek.x) < 10)) seek = null;
    const w = seek ?? route[n];
    if (!w) return out;
    // (a light hangs still in the air right where he would hop: he lets it go on first; but at a knot it waits for him, so after a second he goes)
    if (old.it && now.it && now.g && !old.shy && now.it.x === old.it.x && now.it.y === old.it.y && now.y - now.it.y > 40 && (now.it.x - now.x) * (now.it.x - w.x) <= 0 && w.y < now.y - 20 && Math.abs(now.it.x - now.x) < 200) { if (++stood < 30) return out; } else if (!now.g || Math.abs(now.x - lastX) > 1) stood = 0;
    // (at a knot he may look as long as he likes: till that lamp has come to its far end)
    if (w.till && now.knot >= w.knot && Math.abs(now.x - w.x) < 30 && now.g) { const far = q.it.where(w.till.lamp, -lag); if (Math.abs(far - w.till.x) > 14 || Math.abs(q.it.where(w.till.lamp, -lag - 0.1) - w.till.x) < 14) { if (q.it.where(w.till.lamp, 0) !== q.it.where(w.till.lamp, 0.8) || q.it.where(w.till.lamp, 0) !== q.it.where(w.till.lamp, 1.6)) return out; } }
    if (w.knot !== undefined && now.knot >= w.knot && !q.it.afar && Math.abs(now.x - w.x) < 30 && now.g) { starts = ++n; wait = w.till ? 0 : who === 'never' || who === 'sure' ? 0.1 : 0.4 + rnd() * 0.6; return out; }
    // (a seesaw: onto its near end, over to the far one, and there he stands; thrown, he steers in over the edge)
    if (w.board !== undefined) {
      const b = q.it.boards[w.board], side = w.x > b.row.x ? 1 : -1, far = b.seat(side), near = b.seat(-side);
      if (now.g && Math.abs(now.y - w.y) < 6) { ph = 0; n++; return at.pad(); }
      if (now.y < b.row.floor - 190) { if (now.y < w.y + 4) out[side > 0 ? 'left' : 'right'] = true; return out; }
      const t = ph ? far : near;
      if (now.g && Math.abs(now.x - t.x) < 16 && Math.abs(now.y - t.y) < 12) { if (!ph) ph = 1; else return out; }
      const go = ph ? far : near, d = go.x - now.x;
      if (Math.abs(d) > 8) out[d > 0 ? 'right' : 'left'] = true;
      const up = now.g && now.y > go.y + 20 && Math.abs(d) < 100;
      if (up && !hop) { out.press = true; pressT = 0.32; sent = now.t; asks = now.g; }
      hop = up;
      if (holds(now) || out.press) out.jump = true;
      pressT -= 1 / 30;
      return out;
    }
    // ('flees': the level has taught him to; twice he lets go as it comes near, and runs; READ-2, 12-27)
    if (w.hold && who === 'flees' && fled < 2 && !flees && q.it.held && old.it && Math.abs(old.it.x - now.x) < 92) { fled++; flees = 30; }
    if (flees > 0) { flees--; out[w.hold > 0 ? 'left' : 'right'] = true; return out; }
    if (w.hold) { if (q.it.stays || (Math.abs(now.x - w.x) < 40 && now.g)) { out[w.hold > 0 ? 'right' : 'left'] = true; return out; } }
    // (vines side by side: a push for each hand till he is on that one, then up)
    if (w.on) {
      if (now.g && Math.abs(now.y - w.y) < 6 && Math.abs(now.x - w.x) < 40) { n++; return at.pad(); }
      if (!now.c) { const d = w.x - now.x; if (Math.abs(d) > 10) out[d > 0 ? 'right' : 'left'] = true; else out.up = true; return out; }
      const d = w.x - now.x;
      // (a push that did nothing he makes longer the next time, as anybody does: short ones come and go between two steps of a page that is late, and he hung there two seconds; 12-29)
      if (!(Math.abs(now.x - hungX) <= 3)) { hungX = now.x; hungT = now.t; }
      if (Math.abs(d) > 8) { const n0 = kid ? 9 : 6, dull = now.t - hungT > 0.5; if (++steps % (dull ? 13 : n0) < (dull ? 8 : 3)) out[d > 0 ? 'right' : 'left'] = true; return out; }
      if (now.y > w.y + 4) { out.up = true; return out; }
      n++; return at.pad();
    }
    // (he has hold of the vine already, a step early: up it)
    if (now.c && !w.climb && !w.on && route[n + 1]?.climb && Math.abs(now.x - route[n + 1].x) < 20) { n++; return at.pad(); }
    // (up a vine: straight up; at its top it swings him in onto the ledge beside it, and there he stands)
    if (w.climb && now.y < w.y + 6 && Math.abs(now.x - w.x) < 120) { if (!now.g) return out; if (now.y > w.y - 6) { n++; return at.pad(); } }
    if (w.climb && now.y > w.y + 6 && Math.abs(now.x - w.x) < (now.c ? 40 : 12)) { out.up = true; return out; }
    if (w.off && now.y > w.off + 30) { n++; return at.pad(); }
    const there = Math.abs(now.x - w.x) < (w.near ?? 14) && Math.abs(now.y - w.y) < 6 && now.g;
    // (through it already)
    if (w.gate !== undefined && Math.abs(now.y - w.y) < 6 && (now.x - q.row.gates[w.gate].x) * (w.x - q.row.gates[w.gate].x) < 0) { n++; return at.pad(); }
    // (a hop for its sake: up, and up again near the top)
    if (w.high && (there || high || (now.g && Math.abs(now.x - w.x) < 48))) {
      // (he stops under it first)
      if (!high && Math.abs(e.player.vx) > 25) return out;
      if (!high) { high = 1; out.press = out.jump = true; return out; }
      if (high === 1) { if (now.g && ++high1 > 6 + Math.ceil(slow * 30)) { high = high1 = 0; } else if (!now.g && now.vy > -220) { high = 2; if (w.high !== 'low') out.press = out.jump = true; } else out.jump = true; return out; }
      if (now.vy < 0) { out.jump = true; return out; }
      if (now.g) { high = high1 = 0; n++; return at.pad(); }
      return out;
    }
    if (w.leap && (high || (Math.abs(now.y - w.y) < 6 && now.g && (now.x - w.x) * w.leap >= 0))) {
      out[w.leap > 0 ? 'right' : 'left'] = true;
      if (!high) { high = 1; out.press = out.jump = true; return out; }
      if (high === 1) { if (now.g && ++high1 > 6 + Math.ceil(slow * 30)) { high = high1 = 0; } else if (!now.g && now.vy > -220) { high = 2; if (!w.once) out.press = out.jump = true; } else out.jump = true; return out; }
      if (now.vy < 0) { out.jump = true; return out; }
      if (now.g) { high = high1 = 0; n++; return at.pad(); }
      return out;
    }
    // (round again, till the gate is open; and there he waits till a lantern burns)
    if (there && w.again) { if (old.up[w.again.gate] >= 1) n++; else n -= w.again.back; return at.pad(); }
    if (there && w.lit !== undefined) { if (old.lit[w.lit] > 0) { n++; return at.pad(); } if (who !== 'never') return out; }
    if (there && w.knot === undefined && !w.leap && w.lit === undefined) {
      if (w.gate !== undefined && old.up[w.gate] < 1) { if (who === 'never') { if (++steps % 9 === 0) back = -back; out[back > 0 ? 'right' : 'left'] = true; return out; } if (who === 'late' || q.row.rings?.some((l) => l.floor === now.y && Math.abs(l.x - now.x) < 24)) { out[q.row.gates[w.gate].x > now.x ? 'right' : 'left'] = true; return out; } }
      else { n++; return at.pad(); }
    }
    const dx = w.x - now.x, side = w.leap ? (now.x > w.x ? 'left' : 'right') : Math.abs(dx) > (there ? 99 : 6) ? (dx > 0 ? 'right' : 'left') : null;
    if (side) out[side] = true;
    // (a child stops and looks, now and then)
    if (kid && now.g && (idle -= 1 / 30) < 0) { idle = 2 + rnd() * 3; wait = 0.25 + rnd() * 0.5; }
    let jump = false;
    if (now.g && w.y < now.y - 20 && Math.abs(dx) < (w.from ?? 110)) jump = true;
    // (a wall before him: over it)
    held = side && now.g && Math.abs(now.x - lastX) < 1 ? held + 1 : 0; lastX = now.x;
    if (held > 2 + Math.ceil(slow * 30) && !q.row.gates.some((g) => Math.abs(g.x - now.x) < 60 && now.y > g.top && now.y <= g.floor)) { jump = true; /* (still there: he flicks again) */ if (held % 24 === 0) hop = false; }
    // what comes at him on his level: over it
    const z = old.it;
    // (the thread says how it comes: where they meet it is up in the air, and he runs under it)
    let high0 = false;
    // (it sits still before him, low: over it, from so near)
    if (z && old.shy) { const d = z.x - now.x; if (now.g && side && Math.sign(d) === (side === 'right' ? 1 : -1) && Math.abs(d) < 74) jump = true; }
    else if (z && now.g && side) { const way = side === 'right' ? 1 : -1, T = q.it.thread; let best = 1e9; for (const m of T) { const off = Math.abs(m.x - (now.x + way * 285 * (m.t - T[0].t))); if (off < best && m.t - T[0].t < 0.8) { best = off; high0 = off < 30 && now.y - m.y > 58; } } }
    if (z && now.g && !old.shy && !high0 && Math.abs(z.y - now.y) < 60) { const d = z.x - now.x, close = (z.f > 0 ? 285 : -285) * (lag + slow), sees = d + close; if (Math.abs(sees) < 150 && (side ? Math.sign(d) === (side === 'right' ? 1 : -1) : true) && Math.sign(d) !== z.f) jump = true; }
    // (he has flicked, and stands there still: again)
    if (jump && hop && now.g && now.t - sent > 0.9) hop = false;
    if (jump && !hop) { out.press = true; pressT = w.twice ? 0.8 : 0.32; two = !!w.twice; sent = now.t; asks = now.g; }
    hop = jump;
    if (two && !now.g && now.vy > -220) { two = false; out.press = true; }
    if (holds(now) || out.press) out.jump = true;
    pressT -= 1 / 30;
    return out;
  };
  return at;
}
