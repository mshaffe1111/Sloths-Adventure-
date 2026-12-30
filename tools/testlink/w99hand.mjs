/**
 * A HAND FOR 9-9's GRAY TOY (ENG-W5D): it asks the game's own rule for the shortest way to the end from where everything lies now (TwoHands.plan, hoardWays.ts) and does the next move of it with one
 * thumb; when something comes about otherwise it asks again. who: 'sure'; 'late' (0.25 s between one thing and the next); 'child' (0.5 s; stops, taps for nothing, and now and then goes somewhere else).
 * Also (ENG-W6MUD): 'sloppy' (the child, and every tap slides up to 40 px as it lands: `slip`, the page's finger does it); 'impatient' (nothing has happened for 1 s: he taps again); and three who know nothing: 'right'
 * (holds right for ever), 'rests' (a thumb that lies there), 'blind' (right held, a tap or a flick or a pull down or up every 1.5 to 4 s).
 * One self-contained function: it goes into the page as text.
 */
export function hand99(e, _way, who, seed) {
  let s = seed * 9301 + 7, wait = 0.6, idle = 3, last = '', done = 0, plan = null, ask = 0, stray = 0, way = 1, up = false, low = 0, stuck = 0;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, slow = { sure: 0.05, impatient: 0.05, late: 0.25, child: 0.5, sloppy: 0.5 }[who], kid = who === 'child' || who === 'sloppy';
  /** @type {any} */
  const at = { get n() { return done; }, get last() { return last; } };
  let calm = 0, flick = 0, next = 2, hold = 0, does = '';
  at.pad = () => {
    if (who === 'right') return { right: true };
    if (who === 'rests') return {};
    if (who === 'blind') {
      const o = { right: true };
      if (hold > 0) { hold -= 1 / 30; delete o.right; o[does] = true; if (does === 'jump') o.right = true; return o; }
      if ((next -= 1 / 30) < 0) { next = 1.5 + rnd() * 2.5; const d = rnd(); done++; if (d < 0.4) o.tap = true; else if (d < 0.7) { o.press = o.jump = true; does = 'jump'; hold = 0.2 + rnd() * 1.5; } else { does = d < 0.88 ? 'down' : 'up'; hold = 0.4 + rnd() * 0.8; } }
      return o;
    }
    const o = think();
    // (a flick, however short, lifts him all the way: the glass holds it so long itself; touchRig.ts)
    if (o.press) flick = 7; else if (flick > 0 && --flick && !e.player.climbing) o.jump = true;
    // (his thumb slides as it lands, any way, up to 40 px)
    if (who === 'sloppy' && o.tap) { const a = rnd() * 6.283, d = rnd() * 40; o.slip = [d * Math.cos(a), d * Math.sin(a)]; }
    if (who === 'impatient') { calm = Object.values(o).some(Boolean) || !e.player.grounded || Math.abs(e.player.vx) > 5 ? 0 : calm + 1 / 30; if (calm > 1) { calm = 0; o.tap = true; plan = null; done++; } }
    return o;
  };
  const think = () => {
    // (he reckons with how late his thumb is felt, and sees himself where he will be; `__lag` s: a page's is about 0.04)
    const lag = e.__lag ?? 0.04, P = e.player, p = { x: P.x + P.vx * lag, y: P.y, vx: P.vx, grounded: P.grounded, facing: P.facing, climbing: P.climbing && !P.grounded /* (up at its top he stands) */ }, q = e.pieces.find((k) => k.kind === 'twoHands'), it = q.it, m = q.row.map, out = {}, him = { x: p.x, y: p.y, facing: p.facing, climbing: !!p.climbing };
    if (wait > 0) { wait -= 1 / 30; return out; }
    // (the last room: to the door; what is in his hand under it; and a knock. visit.ts)
    const V = e.pieces.find((k) => k.kind === 'visit');
    if (V && p.x > V.row.guest.past) { const v = V.it, d = V.row.door.x; last = 'the door'; if (v.knocked >= 0 && v.opened < 1) return out; if (v.knocked < 0 && p.x > d - 74) { if (p.x > d - 34) { out.left = true; return out; } if (v.page !== 'out') { out.tap = true; wait = 0.7 + slow; done++; } return out; } out.right = true; return out; }
    if (kid && p.grounded) {
      if (stray > 0) { stray -= 1 / 30; out[way > 0 ? 'right' : 'left'] = true; return out; }
      if ((idle -= 1 / 30) < 0) { idle = 2.5 + rnd() * 4; wait = 0.2 + rnd() * 0.5; const d = rnd(); if (d < 0.25) out.tap = true; else if (d < 0.5) { stray = 0.3 + rnd() * 0.7; way = rnd() < 0.5 ? 1 : -1; } return out; }
    }
    if ((p.grounded && (ask -= 1 / 30) <= 0) || !plan) { const n = it.plan(him); if (n) plan = n; ask = 0.2; }
    // (a coal comes at him, and no lid in his hands: he hops over it)
    if (p.grounded && !p.climbing && !it.held.some((i) => it.things[i].kind === 'lid')) { const c = q.tools.coals.find((o) => !o.home && Math.abs(o.y - p.y) < 40 && (p.x - o.x) * Math.sign(o.vx) > 0 && (p.x - o.x) / (o.vx - p.vx) < 0.24 + lag && Math.abs(o.x - p.x) < 150); if (c) { out[c.vx > 0 ? 'left' : 'right'] = true; out.press = out.jump = true; return out; } }
    const w = plan?.[0];
    // (on a vine with nothing thought out yet: down it)
    // (this hoard is behind him: on)
    if (p.x > m.places[m.end].x0 && p.y <= m.places[m.end].floor + 6 && !p.climbing && !(q.row.from > p.x)) { out.right = true; if (p.grounded && Math.abs(p.vx) < 5 && ++stuck > 6) { stuck = 0; out.press = out.jump = true; } return out; }
    if (!w) { const h = q.row.hot; if (h && p.x > h.x0 - 30 && p.x < h.x1 + 30) out[p.x > (h.x0 + h.x1) / 2 ? 'right' : 'left'] = true; else if (plan) out.right = true; else if (p.climbing) out.down = true; return out; }
    // (he has got hold of a vine, and has no business on it: down)
    if (p.climbing && !(w.do === 'go' && w.way.vine)) { out.down = true; return out; }
    // (the lid fell out of his hands on the way over, and the coals throw him back and back: he turns round for it, as anybody would after the second one)
    if (w.do === 'go' && w.way.also && !(w.way.unless !== undefined && it.filled(w.way.unless) >= 0) && q.row.hot && P.x > q.row.hot.x0 && P.x < q.row.hot.x1 && !it.held.some((i) => it.things[i].kind === w.way.also)) { out[w.way.at < q.row.hot.x0 + 60 ? 'left' : 'right'] = true; ask = 0; return out; }
    const name = w.do === 'go' ? `to ${m.places[w.way.to].name}` : `${w.do} the ${it.things[w.thing].kind}`;
    if (name !== last) { last = name; done++; wait = slow; up = false; return out; }
    const go = (x, near) => { if (Math.abs(p.x - x) <= near && p.grounded && Math.abs(p.vx) < 30) return true; if (Math.abs(p.x - x) > near) out[p.x < x ? 'right' : 'left'] = true; return false; };
    if (w.do === 'go') {
      const to = m.places[w.way.to], a = w.way.at;
      // (up, and off the lip the rope hangs from)
      if (w.way.vine && p.grounded && Math.abs(p.y - to.floor) < 6 && p.x < to.x0) { out.right = true; ask = 0; return out; }
      if (w.way.vine) { if (p.climbing || go(a, 36)) { /* (well within its reach: he holds up or down, he does not stand on the spot first) */ delete out.left; delete out.right; if (Math.abs(p.y - to.floor) < 6 && p.grounded) ask = 0; else out[to.floor > m.places[w.way.from].floor ? 'down' : 'up'] = true; } return out; }
      if (w.way.needs === 'stick') {
        // (up, his thumb left there; and he leans at the wall till he is over it)
        if (!up) { if (!go(a, 20)) return out; up = true; low = 0; out.press = out.jump = true; return out; }
        // (it came to nothing: once more)
        low = p.grounded ? low + 1 : 0; if (low > 9) { up = false; return out; }
        // (over the edge: the thumb comes off, or he bounces on up there)
        // (he himself, not where a late thumb reckons he will be: the wall still held him, the thumb came off, and he never got up. ENG-W5D's hang)
        const lip = a + 100; if (p.x > lip + 12 && P.x > lip) { if (p.grounded) { ask = 0; up = false; } else if (p.x < lip + 60) out.right = true; return out; }
        out.jump = out.right = true;
        if (p.grounded && p.y <= to.floor + 6) { ask = 0; up = false; }
        return out;
      }
      const x = to.x1 - to.x0 < 120 ? (to.x0 + to.x1) / 2 : to.x0 >= m.places[w.way.from].x1 - 1 ? to.x0 + 60 : to.x1 - 60;
      // (something stands in his way that he can hop onto: he hops)
      if (!go(x, 8) && p.grounded && Math.abs(p.vx) < 5) { if (++stuck > 3 + lag * 30) { stuck = 0; out.press = out.jump = true; } } else if (p.grounded) stuck = 0; else if (P.vy < 0) out.jump = true;
      ask = Math.min(ask, 0.05); return out;
    }
    const t = it.things[w.thing];
    // (he stands on a lip, and it lies under it: off the lip)
    if (w.do === 'take' && p.grounded && t.y - p.y > 40) { out[t.x - p.x > 40 ? 'right' : 'left'] = true; return out; }
    if (w.do === 'take') { if (!t.free) { const c = m.places[it.state(him)?.him ?? 0]; out[c.x1 - t.x > 90 && (t.x - c.x0 < 90 || p.x > t.x) ? 'right' : 'left'] = true; return out; } go(t.x, 4); return out; }
    // (beside a filled shape a tap takes that thing out: a step away first)
    if (w.do === 'put') { const k = q.row.shapes.findIndex((h, i) => Math.abs(h.x - p.x) < 76 && Math.abs(h.floor - p.y) < 40 && (it.filled(i) >= 0 || h.kind === t.kind)); if (k >= 0) { out[m.places[it.state(him)?.him ?? 0].x0 < q.row.shapes[k].x - 130 ? 'left' : p.x < q.row.shapes[k].x ? 'left' : 'right'] = true; return out; } /* (it flies a little way before him: not over an edge, or he fetches it for ever) */ { const c = m.places[it.state(him)?.him ?? 0], to = p.x + p.facing * 85, mid = (c.x0 + c.x1) / 2; if ((to < c.x0 + 50 || to > c.x1 || (c.sheds !== undefined && (p.x < c.x0 + 40 || p.x > c.x1 - 40))) && Math.abs(p.x - mid) > 14) { go(mid, 10); return out; } } out.tap = true; wait = 0.3 + slow + 2 * Math.max(0, lag - 0.04); plan = null; return out; }
    // (in and out from anywhere near, as he comes by)
    if ((p.grounded && Math.abs(P.x - q.row.shapes[w.shape].x) < (w.do === 'fit' ? 46 : 32)) || go(q.row.shapes[w.shape].x, 26)) { out.tap = true; wait = 0.3 + slow + 2 * Math.max(0, lag - 0.04); plan = null; }
    return out;
  };
  return at;
}
