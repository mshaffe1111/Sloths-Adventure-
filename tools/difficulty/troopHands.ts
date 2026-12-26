/**
 * 8-3's toy by many hands in the real engine (ENG-W5E): npx tsx tools/difficulty/troopHands.ts [plays] [easy]
 * A hand sees the hands go up (TroopPiece next, BabiesPiece asks) and flicks `react` s after, give or take, and 0.07 s for the stroke. Who sees nobody ask for a whole swing holds to a side, as the
 * toy says. The BLIND one flicks at any time and looks at nothing. A fall into the dark puts him back at his last flag. The time is the game's own.
 */
import '../../src/game/headlessDom.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { TROOP_TOY, troopLevelLayout, troopWholeLayout } from '../../src/game/direct/troopHarness.ts';
import type { TroopPiece } from '../../src/game/pieces/troopPiece.ts';
import { onward, TROOP } from '../../src/game/troop.ts';
import type { BabiesPiece } from '../../src/game/pieces/babiesPiece.ts';
/** LEVEL=1: the level; else the toy */
const LAY = process.env.LEVEL ? troopLevelLayout : troopWholeLayout;

const plays = Number(process.argv[2] ?? 20), set = process.argv[3] === 'easy' ? 'easy' as const : 'normal' as const;
const lay = LAY(set), flags = lay.beats[0].flags as Array<{ x: number; floor: number }>, PARTS = ['1 three', '2 asleep', '3 thieves', '4 chain', '5 no floor', ...(process.env.LEVEL ? ['6 two at once', '7 far over them'] : []), 'his turn'];
const hands: Array<{ name: string; react: number; wob: number; blind?: true; leans?: false; /** the same thumb holds and flicks */ one?: true; /** it flicks at whoever reaches, the pale one too */ any?: true; /** so often (0..1) it takes the pale one for a friend */ fooled?: number; /** it never lets go of the side once it has leaned */ keeps?: true; /** it has learnt "wider!" and holds to the side at every gap over 300 px (Matt, 12-25) */ wider?: true; /** it flicks by its own feeling, at the top on his friend's side, give or take 0.25 s, whoever holds up her hands or not */ feels?: true; /** one thumb: it holds to the side, and flicks slantwise from there, still held */ slant?: true }> = [{ name: 'quick 0.2', react: 0.2, wob: 0.04 }, { name: 'ordinary 0.3', react: 0.3, wob: 0.08 }, { name: 'slow 0.5', react: 0.5, wob: 0.12 }, { name: 'ordinary, late cue missed', react: 0.4, wob: 0.2 }, { name: 'ONE THUMB 0.3', react: 0.3, wob: 0.08, one: true }, { name: 'GRABS ANYONE 0.3', react: 0.3, wob: 0.08, any: true }, { name: 'FOOLED 1 in 2', react: 0.3, wob: 0.08, fooled: 0.5 }, { name: 'KEEPS LEANING 0.3', react: 0.3, wob: 0.08, keeps: true }, { name: 'NEVER LEANS 0.3', react: 0.3, wob: 0.08, leans: false }, { name: 'WIDER at every far gap 0.3', react: 0.3, wob: 0.08, wider: true }, { name: 'BY FEELING, top give or take 0.25', react: 0, wob: 0, feels: true }, { name: 'SLANTWISE, one thumb 0.3', react: 0.3, wob: 0.08, wider: true, slant: true }, { name: 'BLIND', react: 0, wob: 0, blind: true }];
const SECS = Number(process.env.SECS ?? 180);
const only = process.env.HAND;
/** FLIGHTS=<file>: every flight of every play written there, for troopPetals.ts: who threw him, who caught him (-1 nobody), and where his middle was at each frame */
const REC = process.env.FLIGHTS, FLIGHTS: Array<{ hand: string; n: number; from: number; to: number; pts: Array<[number, number]> }> = [];
const med = (l: number[]) => [...l].sort((a, b) => a - b)[l.length >> 1];
for (const h of hands) {
  if (only && !h.name.startsWith(only)) continue;
  const lost = PARTS.map(() => [] as number[]), secs = PARTS.map(() => [] as number[]), backs: number[] = [], shaken: number[] = [], waits: number[] = [], bonks: number[] = [], drops: number[] = []; let through = PARTS.map(() => 0);
  const home = PARTS.map(() => 0);
  for (let n = 1; n <= plays; n++) {
    let s = n * 7919; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const r = chairToy(TROOP_TOY, LAY, set), t = r.e.pieces.find((q: { kind: string }) => q.kind === 'troop') as unknown as TroopPiece, b = r.e.pieces.find((q: { kind: string }) => q.kind === 'babies') as unknown as BabiesPiece;
    let fool = false, teased = false, heldOn = false, part = 0, due = 0, was = false, key = '', since = 0, lean = 0, at0 = r.t, loss = PARTS.map(() => 0), last = 0, seen = 0, press = 0, lifts = 0;
    const rows = t.row.monkeys, end = lay.width - 330;
    let way: (typeof FLIGHTS)[number] | undefined;
    for (let f = 0; f < 30 * SECS && b.part !== 'home'; f++) {
      if (t.tease !== teased) { teased = t.tease; if (teased) fool = rnd() < (h.fooled ?? 0); }
      const now = r.t, p = r.p, his = b.part === 'throws' || b.part === 'climb' || b.part === 'slows', asks = his ? b.asks : t.cue || (t.tease && (!!h.any || fool)), k = his ? `b${b.log.length}` : t.by >= 0 ? `m${t.by}:${t.log.length}` : '';
      let right = false, left = false, jump = false;
      const id = his ? `b${b.caught}:${b.log.filter((q) => q.what === 'throw' || q.what === 'holdsOn').length}` : t.by >= 0 ? `m${t.log.filter((q) => q.what === 'catch' || q.what === 'joins' || q.what === 'pale').length}` : '';
      if (id !== key) { key = id; since = now; due = 0; was = false; lean = 0; }
      if (id) {
        // (which way his friend hangs, and whether far or only by a lean)
        const m = t.by >= 0 ? rows[t.by] : undefined, fr = m && !m.back ? onward(rows, t.by).find((q) => !rows[q].back) : undefined, dx = m && fr !== undefined ? rows[fr].x - m.x : 0, only = !!m && (t as unknown as { rocks: number }).rocks >= 0, far = !!m && !m.chain && !m.tug && (Math.abs(dx) >= 300 || only);
        if (h.feels) {
          // (the top of the swing on that side: when next?)
          const T = t as unknown as { phase: number; beat: number; chain?: { phase: number; w: number; row: { joins: number[] }; on: number; full: boolean }; tug?: { phase: number; beat: number } }, B = b as unknown as { phase: number };
          if (!due) {
            const c = T.chain, side = his ? (b.open === 0 || b.open === 2 ? -1 : 1) : c ? c.row.joins[c.on] ?? 1 : dx < 0 ? -1 : 1, ph = his ? B.phase : c ? c.phase : T.tug ? T.tug.phase : T.phase, w = his ? (Math.PI * 2) / TROOP.T : c ? c.w : (Math.PI * 2) / (T.tug ? T.tug.beat : T.beat);
            const wait = ((((side > 0 ? Math.PI / 2 : Math.PI * 1.5) - ph) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) / w; if (now - since > 0.35 && wait > 0.25) due = now + wait + (rnd() - 0.5) * 0.5;
          }
          lean = his ? (b.open >= 2 && b.part === 'throws' ? 1 : 0) : only && (t.tells || now - since > 1.5) ? 1 : lean;
          if (his && b.caught === b.row.count - 1 && now - since > 1 && !due) due = now;
        } else if (h.blind) { if (!due) due = now + 0.2 + rnd() * 1.5; } else {
          if (asks && !was && !due) due = now + h.react + 0.07 + (rnd() - 0.5) * 2 * h.wob;
          was = asks;
          // (the first time it leans only once the words are up: she has shown him twice by then)
          if (h.leans === false) lean = 0; else if (his ? b.open >= 2 && b.part === 'throws' : now - since > (t.log.some((q) => q.what === 'catch' && q.who > 5) ? 1.5 : 3.2) && !asks && !rows[t.by].back && !rows[t.by].chain) lean = 1; else if (his) lean = 0;
          if (his && b.caught === b.row.count - 1 && now - since > 1 && !due) due = now;
          if (h.wider && far && now - since > 0.25) lean = 1;
        }
        if (due && now >= due) { press = 2; due = 0; was = !h.feels; lifts = h.slant ? now + 0.12 : 0; }
        if (h.slant && lifts && now > lifts && now < lifts + 0.2) { right = left = false; } else if (lean > 0) { if (dx < 0) left = true; else right = true; }
      } else if (!t.fly && p.grounded) {
        /* (on to the next climb: never back under one whose climb he has done, however near; it walked off a log for her, 12-25) */ const got = Math.max(-1, ...t.log.filter((l) => l.what === 'down' || l.what === 'wins').map((l) => { const z = rows.findIndex((m, i) => i > l.who && m.sits); return z >= 0 && Math.abs(p.y - rows[z].y) < 30 ? z : -1; })), first = rows.filter((m, i) => m.first && i > got && m.y < p.y && m.y > p.y - 420).sort((x, y) => Math.abs(x.x - p.x) - Math.abs(y.x - p.x))[0], to = first ? first.x : b.part === 'wait' ? b.row.x : 1e9;
        right = p.x < to - 10; left = p.x > to + 10;
      }
      if (h.keeps && lean) heldOn = true;
      if (heldOn && (id || t.fly)) right = true;
      // (one thumb: off the side a tenth of a second before it flicks)
      if (h.one && id && (press || (due && now > due - 0.1))) right = false;
      if (press) { jump = press === 2; press--; }
      const hp = p.y;
      r.frame({ right, left, press: jump });
      if (REC) { if (t.fly) { (way ??= { hand: h.name, n, from: (t as unknown as { from: number }).from, to: -1, pts: [] }).pts.push([Math.round(r.p.x), Math.round(r.p.y - 20)]); } else if (way) { way.to = t.by >= 0 ? t.by : r.p.grounded ? rows.findIndex((m) => m.sits && Math.abs(r.p.x - m.x) < m.sits + 30 && Math.abs(r.p.y - m.y) < 30) : -1; FLIGHTS.push(way); way = undefined; } }
      if (r.p.y > lay.height - 40 || r.died) { r.died = false; loss[part]++; Object.assign(r.p, { x: flags[part].x, y: flags[part].floor - 2, vx: 0, vy: 0 }); (r.e as unknown as { pieces: Array<{ respawn?(h: unknown): void }> }).pieces.forEach((q) => q.respawn?.(null)); }
      void hp;
      while (seen < t.log.length) { const l = t.log[seen++]; if (l.what === 'set') loss[part]++; else if (l.what === 'down' && ![1, 2].some((k) => rows[l.who + k]?.sits && Math.abs(r.p.y - rows[l.who + k].y) < 30)) { if (rows[l.who]?.first) home[part]++; else loss[part]++; } /* (down anywhere but by the one he was thrown to: a fall; back on the very log he hung over is none, he has lost nothing) */ if (l.what === 'throw' || ((l.what === 'joins' || l.what === 'pale') && l.t > last)) { waits.push(l.t - last); if (process.env.LONG && l.t - last > 3.2) console.log(`  ${h.name} play ${n}: ${(l.t - last).toFixed(1)} s till ${l.what} ${l.who + 1}, part ${PARTS[part]}, at ${last.toFixed(1)}: ${t.log.filter((q) => q.t >= last - 0.01 && q.t <= l.t + 0.01).map((q) => `${(q.t - last).toFixed(1)} ${q.what} ${q.who + 1}`).join(', ')}`); } if (l.what === 'catch' || l.what === 'joins' || l.what === 'pale') last = l.t; }
      const on = r.p.grounded ? flags.findIndex((q, i) => i > part && Math.abs(q.floor - r.p.y) < 30 && r.p.x > q.x - 160) : -1;
      if (on > part) { secs[part].push(r.t - at0); lost[part].push(loss[part]); through[part]++; at0 = r.t; part = on; }
    }
    if (b.part === 'home') { secs[part].push(r.t - at0); lost[part].push(0); through[part]++; }
    if (b.part !== 'home' && process.env.LONG) console.log(`  ${h.name} play ${n} NOT HOME: at ${Math.round(r.p.x)}, ${Math.round(r.p.y)}, held by ${t.by + 1}, fly ${!!t.fly}, on ground ${r.p.grounded}, part ${PARTS[part]}, he ${b.part}; last: ${t.log.slice(-6).map((q) => `${q.t.toFixed(1)} ${q.what} ${q.who + 1}`).join(', ')}`);
    if (process.env.LOG) console.log(t.log.map((q, i) => (q.what === 'down' || q.what === 'set' || q.what === 'miss') ? `${q.what} off ${q.who + 1} (asked ${(t.log.slice(0, i).reverse().find((z) => z.what === 'throw')!.t - (t.log.slice(0, i).reverse().find((z) => z.what === 'asks')?.t ?? NaN)).toFixed(2)} before, for ${(t.log.slice(0, i).reverse().find((z) => z.what === 'asks')?.who ?? -2) + 1})` : '').filter(Boolean).join(' | '), '\n   ',b.log.map((q) => `${q.t.toFixed(2)} ${q.what} ${q.who + 1}`).join(' | '));
    shaken.push(t.log.filter((q) => q.what === 'pale').length); backs.push(t.log.filter((q) => q.what === 'back').length); bonks.push(b.log.filter((q) => q.what === 'bonk').length); drops.push(b.log.filter((q) => q.what === 'dropped').length);
  }
  const avg = (l: number[]) => (l.length ? (l.reduce((a, q) => a + q, 0) / l.length).toFixed(1) : '-');
  console.log(`${set} ${h.name}: ${PARTS.map((q, i) => `${q}: ${through[i]}/${plays}, ${avg(lost[i])} lost, ${avg(secs[i])} s`).join(' | ')} | back on his own log ${(home.reduce((a, q) => a + q, 0) / plays).toFixed(1)}, thrown back ${avg(backs)}, shaken off ${avg(shaken)}, on shut eyes ${avg(bonks)}, babies dropped ${avg(drops)}; held middle ${waits.length ? med(waits).toFixed(1) : '-'} s, longest ${Math.max(0, ...waits).toFixed(1)} s`);
}
if (REC) (await import('node:fs')).writeFileSync(REC, JSON.stringify(FLIGHTS));
