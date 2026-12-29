/**
 * A SLOPPY THUMB ON 9-5'S LONG ROAD (ENG-W9FIRE for ENG-W5H, 12-29): a hand that is not the level's own. What it wants is simple: on to the next plate, wait for the lizard, up when the lump leaps at him. How its fingers do it is not: they land up to
 * 40 px beside the place, slip as they land, lie there 0.2 to 0.35 s for a jump, jump too soon or too late, forget to lift, rest; and it sees plates, lizard and lump 0.2 s late. It knows the way (`path`, stand by stand) and where he is, and
 * gives back finger events: [ms from now, 'd' | 'm' | 'u', finger, x, y]. The same hand on the engine (road95count.mjs) and on the page (road95play.mjs)
 */
export const SLOPPY = { lands: 40, slips: 0.3, lag: 0.2, lead: 40, spread: 16, press: [200, 350], forgets: 0.15, thinks: [0.1, 0.55], rests: 0.012, hasty: 0.1 };
export function sloppy({ path, road, W, H, rnd, me = SLOPPY }) {
  const g = () => { let s = 0; for (let i = 0; i < 6; i++) s += rnd(); return (s - 3) / 0.707; }, L = { on: false, x: 0, y: 0, way: 0 }, R = { until: -1 }, near = (x, y) => [x + (rnd() * 2 - 1) * me.lands, y + (rnd() * 2 - 1) * me.lands];
  const old = []; let think = 0, was = -2, lead = 40, second = 0, aim = 1, rest = 0, waits = 0, pops = 0, hist = null, brave = 0, seenLeap = -1, slow = 0;
  /** a finger lands, slips, goes on to where it means to go (dx, dy), and lies till `ms` */
  const line = (id, x, y, dx, dy, t0, t1, out) => { const n = Math.max(2, Math.round((t1 - t0) / 12)); for (let i = 1; i <= n; i++) out.push([t0 + ((t1 - t0) * i) / n, 'm', id, x + (dx * i) / n, y + (dy * i) / n]); };
  const steer = (way, out) => {
    if (way === L.way) return; const far = 44 + rnd() * 34, dy = (rnd() * 2 - 1) * 24;
    if (!way) { if (L.on) out.push([0, 'u', 1, L.x, L.y]); L.on = false; L.way = 0; return; }
    if (!L.on) { [L.x, L.y] = near(W * 0.24, H * 0.7); out.push([0, 'd', 1, L.x, L.y]); L.on = true; const s = rnd() < me.slips ? 14 + rnd() * 26 : rnd() * 12, a = rnd() * 6.283; line(1, L.x, L.y, Math.cos(a) * s, Math.sin(a) * s, 0, 50, out); L.x += Math.cos(a) * s; L.y += Math.sin(a) * s; line(1, L.x, L.y, way * far, dy, 55, 130, out); }
    else line(1, L.x, L.y, way * (far + 40), dy, 0, 90, out);
    const last = out.filter((q) => q[2] === 1).at(-1); L.x = last[3]; L.y = last[4]; L.way = way;
  };
  const jump = (t, out) => {
    let t0 = 0; const [x, y] = near(W * 0.74, H * 0.68), s = rnd() < me.slips ? 14 + rnd() * 26 : rnd() * 12, a = rnd() * 6.283, sx = x + Math.cos(a) * s, sy = y + Math.sin(a) * s, up = 46 + rnd() * 44, lean = (rnd() * 2 - 1) * 22, swipe = 70 + rnd() * 70, ms = me.press[0] + rnd() * (me.press[1] - me.press[0]);
    if (R.until > t) { out.push([0, 'u', 2, 0, 0]); t0 = 30; } /* (it still lay there) */
    out.push([t0, 'd', 2, x, y]); line(2, x, y, sx - x, sy - y, t0, t0 + 40, out); line(2, sx, sy, lean, -up, t0 + 45, t0 + 45 + swipe, out); const end = rnd() < me.forgets ? 600 + rnd() * 600 : Math.max(ms, 60 + swipe); out.push([t0 + end, 'u', 2, sx + lean, sy - up]); R.until = t + (t0 + end) / 1000; R.lift = out.at(-1);
  };
  const row = road.row, chase = row.chase?.by ?? [], stand = (p) => path.findLastIndex((q) => p.x > q.x0 - 22 && p.x < q.x1 + 22 && Math.abs(p.y - q.y) < 5);
  return {
    get aim() { return aim; }, get waiting() { return waits; }, lost() { was = -2; rest = 0.5; second = 0; },
    /** once a step: the player, the seconds since the last step */
    next(t, dt, p) {
      const out = []; old.push({ t, went: road.went, red: road.steps.map((q) => q.red), there: road.steps.map((q) => q.there), it: road.it ? { ...road.it } : null }); while (old.length > 1 && old[1].t <= t - me.lag) old.shift(); const S = old[0];
      if (rest > 0) { rest -= dt; steer(0, out); return out; }
      if (p.grounded) {
        const net = row.net?.plates.indexOf(road.on) ?? -1; let i = stand(p); if (net >= 0) { const a = row.plates[row.net.on[net + 1]]; i = path.findIndex((q) => Math.abs((q.x0 + q.x1) / 2 - a.x) < 1 && q.y === a.y) - 1; } if (i < 0) i = path.reduce((b, q, k) => (Math.hypot((q.x0 + q.x1) / 2 - p.x, (q.y - p.y) * 2) < Math.hypot((path[b].x0 + path[b].x1) / 2 - p.x, (path[b].y - p.y) * 2) ? k : b), 0);
        const n = path[i + 1]; if (!n) { steer(p.x > row.lift.x + 12 ? -1 : p.x < row.lift.x - 12 ? 1 : 0, out); return out; }
        const here = net >= 0 ? { x0: row.plates[road.on].x - 47, x1: row.plates[road.on].x + 47, y: p.y } : path[i], key = net >= 0 ? 100 + net : i;
        if (key !== was) { was = key; think = me.thinks[0] + rnd() * (me.thinks[1] - me.thinks[0]); lead = me.lead + g() * me.spread; waits = 0; second = 0; brave = rnd(); seenLeap = -1; slow = 0.05 + rnd() * 0.15; }
        aim = i + 1; const mid = (n.x0 + n.x1) / 2, over = mid > here.x0 - 30 && mid < here.x1 + 30, way = mid > p.x ? 1 : -1, edge = way > 0 ? here.x1 - p.x : p.x - here.x0, up = here.y - n.y, gap = way > 0 ? n.x0 - here.x1 : here.x0 - n.x1, k = row.plates.findIndex((q) => Math.abs(q.x - mid) < 1 && q.y === n.y);
        const it = S.it, by = chase.indexOf(road.on), on = it && by >= 0 && ['sits', 'leap', 'drop'].includes(it.phase) ? by - chase.indexOf(it.phase === 'leap' ? it.to : it.at) : null, sinks = road.on >= 0 && S.red[road.on];
        // (it leaps at him: up)
        if (it && it.phase === 'leap' && it.to === road.on) { steer(0, out); if (seenLeap < 0) seenLeap = t; if (t - seenLeap >= slow && R.jumped !== seenLeap) { R.jumped = seenLeap; jump(t, out); } return out; }
        if ((think -= dt) > 0 && !sinks) { steer(0, out); return out; } if (rnd() < me.rests && !sinks) { rest = 0.3 + rnd() * 1.2; return out; }
        // (the lizard has not been there yet: black would turn red under him. The lump sits on the next one: he waits on black, or goes for its back)
        const lizard = i > 0 && row.lizard && row.lizard.takes.indexOf(k) >= S.went && (me.patient || Math.abs((road.lizard?.x ?? 0) - p.x) < 800) /* (he waits for it only where he can see it; `patient`: he always waits) */, lump = on !== null && on === 1 && net < 0 && !sinks && brave > 0.4; if ((lizard || (k >= 0 && !S.there[k])) && (waits += dt) < (brave < me.hasty ? 1.2 : 1e9)) { steer(0, out); return out; } if (lump && (waits += dt) < 6) { steer(0, out); return out; }
        steer(over ? 0 : way, out); if (over ? Math.abs(p.vx) < 60 : gap <= 0 && up > 0 ? edge < 60 || Math.abs(mid - p.x) < 90 : edge < lead) if (!(R.at > t - 0.45)) { R.at = t; second = up > 88 || gap + Math.max(0, up) > 185 || Math.abs(p.vx) < 170 ? 1 : rnd() < 0.15 ? 1 : 0; pops = 0.02 + rnd() * 0.14; jump(t, out); }
      } else {
        // (thrown up off the lump's back: on to the one after it)
        if (road.thrown || (p.vy < -650 && road.it?.phase === 'cold')) { const b = row.plates[road.it.at], j = path.findIndex((q) => Math.abs((q.x0 + q.x1) / 2 - b.x) < 1 && q.y === b.y); if (j >= 0) { aim = Math.min(path.length - 1, j + 1); second = 1; pops = 0.05 + rnd() * 0.15; } }
        const n = path[Math.min(aim, path.length - 1)], mid = (n.x0 + n.x1) / 2, d = mid - (p.x + p.vx * 0.1), fall = p.vy > 0 ? Math.max(0, (n.y - p.y) / Math.max(120, p.vy)) : 0.3; steer(Math.abs(d) < 26 ? 0 : d > 0 ? 1 : -1, out);
        // (the second jump: he meant it, or he sees that he will not get there)
        const short = p.vy > 60 && (Math.abs(mid - p.x) - 47 > Math.abs(p.vx) * fall + 20 || p.y > n.y + 6); if (second !== 2 && p.vy > -30 && (second === 1 || short) && (pops -= dt) <= 0 && p.airJumps !== 0) { second = 2; jump(t, out); }
      }
      return out;
    },
  };
}
