/**
 * A HAND FOR 9-9's GRAY BASE (ENG-W5D): it looks at what lies where and thinks one thing ahead: the way out open? The sock in its shape? The door below open? What is missing is fetched.
 * `way`: { vine, up, low, out } (x of the vine, the two floors, x beyond the way out). who: 'sure'; 'late' (0.25 s between one thing and the next); 'child' (0.5 s; stops, and taps for nothing); 'greedy' (as late, and never goes
 * down the vine with one hand empty while there is something to take).
 * One self-contained function: it goes into the page as text.
 */
export function hand99(e, way, who, seed) {
  let s = seed * 9301 + 7, wait = 0.6, idle = 3, last = '', done = 0;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, slow = { sure: 0.05, late: 0.25, child: 0.5, greedy: 0.25 }[who];
  /** @type {any} */
  const at = { get n() { return done; }, get last() { return last; } };
  at.pad = () => {
    const p = e.player, q = e.pieces.find((k) => k.kind === 'twoHands'), it = q.it, R = q.row, out = {};
    if (wait > 0) { wait -= 1 / 30; return out; }
    if (who === 'child' && p.grounded && (idle -= 1 / 30) < 0) { idle = 3 + rnd() * 4; wait = 0.2 + rnd() * 0.5; if (rnd() < 0.35) out.tap = true; return out; }
    const say = (what) => { if (what !== last) { last = what; done++; wait = slow; } return out; };
    const go = (x, y, near) => {
      // (to the other floor by the vine)
      if (p.climbing || Math.abs(p.y - y) > 60) { if (!p.climbing && Math.abs(p.x - way.vine) > 10) { out[p.x < way.vine ? 'right' : 'left'] = true; return false; } if (p.climbing || p.grounded) out[p.y < y - 6 ? 'down' : 'up'] = true; return false; }
      if (Math.abs(p.x - x) <= near && p.grounded && Math.abs(p.vx) < 25) return true;
      if (Math.abs(p.x - x) > near) out[p.x < x ? 'right' : 'left'] = true;
      return false;
    };
    const tap = (what) => { say(what); if (wait > 0 && slow > 0.1) { last = what; } out.tap = true; wait = 0.3 + slow; return out; };
    const thing = (kind) => it.things.findIndex((t) => t.kind === kind), held = (i) => it.held.includes(i), low = (y) => Math.abs(y - way.low) < 60;
    const fetch = (i) => {
      const t = it.things[i];
      if (t.is === 'in') { if (it.held.length > 1) return tap('a hand free'); return go(t.x, t.y, 22) ? tap(`${t.kind} out`) : out; }
      if (t.is !== 'lies') return out;
      if (it.held.length > 1) return tap('a hand free');
      // (he has only just put it down: off it first)
      if (!t.free && Math.abs(t.y - p.y) < 60) { out[t.x < way.vine - 200 ? 'right' : 'left'] = true; return out; }
      go(t.x, t.y, 4); return out;
    };
    const put = (kind, k) => { const i = thing(kind); if (!held(i)) return fetch(i); return go(R.shapes[k].x, R.shapes[k].floor, 22) ? tap(`${kind} in ${k}`) : out; };
    if (it.open(0)) { go(way.out, way.up, 4); return out; }
    const sock = thing('sock'), S = it.things[sock], shut = S.is === 'lies' && low(S.y) && S.x < R.doors[1].x;
    if (who === 'greedy' && it.held.length < 2 && !low(p.y) && shut) { const more = ['lid', 'stick'].map(thing).find((i) => it.things[i].is === 'lies' && !low(it.things[i].y)); if (more !== undefined && !p.climbing) return fetch(more); }
    if (it.filled(0) >= 0) return put('lid', 1);
    if (!shut || it.open(1)) return put('sock', 0);
    return it.filled(2) < 0 ? put('stick', 2) : put('lid', 3);
  };
  return at;
}
