/** 9-9, NO DEAD END, the whole list (ENG-W6MUD): npx tsx tools/inspect/hoardLaw.ts <one|two|pipe|shaft|boards|three> <normal|easy> [hand: late] [every n-th: 1]. From every state of that room he can bring about on paper
 *  (hoardWays.ts), set up in the engine, a hand plays on: the longest it goes without getting nearer the end, and every start from which it waits over 15 s or never comes out. The short form is in hoardRooms.test.ts */
import '../../src/game/headlessDom.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { HOARD_TOY, hoardLayout } from '../../src/game/direct/hoardHarness.ts';
// @ts-ignore (a plain .mjs tool)
import { hand99 } from '../testlink/w99hand.mjs';
import { S99, level99 } from '../../src/game/direct/level99.ts';
import { IN, HAND, settled, wayOut, deadEnds } from '../../src/game/hoardWays.ts';
const [way, set, who = 'late', step = '1'] = process.argv.slice(2);
const names: any = { one: 0, two: 1, pipe: 2, shaft: 3, boards: 4, three: 5 };
let n = 0; const bad: string[] = []; let worst = 0, total = 0, worstAt = '';
const beat = level99(set as any).beats[names[way]], row = beat.hoard!, m = row.map!, T = row.things;
const spots = m.places.map((p, i) => i).filter((i) => i !== m.end);
const mk = () => { const r: any = chairToy(HOARD_TOY, (s: any) => hoardLayout(s, way as any), set as any); for (let k = 0; k < 6; k++) r.frame({}); return r; };
let q0 = 0; const key = (h: number, at: number[]) => h + '|' + at.join(), can = new Set(deadEnds(row, m, settled(m, { him: 0, at: T.map((t) => t.in === undefined ? m.places.findIndex((p) => t.x >= p.x0 && t.x < p.x1 && t.floor > p.top && t.floor <= p.floor + 14) : IN + t.in), held: [] })).states.map((s) => key(s.him, s.at))); console.log('states', can.size);
for (const him of spots) {
  const each = (i: number): number[] => [HAND, ...row.shapes.map((s, k) => (s.kind === T[i].kind ? IN + k : -99)).filter((x) => x !== -99), ...spots];
  const go = (at: number[]) => { if (at.length < T.length) { for (const a of each(at.length)) go([...at, a]); return; }
    const held = at.map((a, i) => (a === HAND ? i : -1)).filter((i) => i >= 0); if (held.length > 2) return;
    const ins = at.filter((a) => a >= IN); if (new Set(ins).size < ins.length) return;
    if (m.places[him].x1 - m.places[him].x0 < 10) return;
    if (!can.has(key(him, settled(m, { him, at, held, made: 0 }).at)) || q0++ % +step) return;
    // where he can stand at all
    const P = m.places[him], S1 = settled(m, { him, at, held, made: 0 });
    const r = mk(), e = r.e, q = e.pieces.find((k: any) => k.kind === 'twoHands'), it = (q.rooms ? q.rooms[names[way]] : q).it;
    const cx = (i: number, off: number) => { const p = m.places[i]; return Math.max(p.x0 + 30, Math.min(p.x1 - 30, (p.x0 + p.x1) / 2 + off)); };
    if (m.places[him].name === 'in the pipe') return;
    r.stand(cx(him, 0), P.floor); r.p.vx = 0;
    T.forEach((t: any, i: number) => { const th = it.things[i], a = at[i]; it.held.splice(0, it.held.length, ...held); if (a === HAND) Object.assign(th, { is: 'held', free: false, shape: -1 }); else if (a >= IN) Object.assign(th, { is: 'in', shape: a - IN, x: row.shapes[a - IN].x, y: row.shapes[a - IN].floor, free: false }); else Object.assign(th, { is: 'lies', shape: -1, x: cx(a, 50 * (i - 1) + 40), y: m.places[a].floor, free: true }); });
    const h: any = hand99(e, null, who, 1); let won = false, len = Infinity, since = 0, k = 0, w = 0, wa = ''; e.callbacks.onVictory = () => { won = true; };
    const end = S99.at[way as 'one'] + 0, endX = m.places[m.end].x0;
    for (; k < 30 * 120 && r.p.x < endX + 20 ; k++) { const p = h.pad(); r.frame({ left: p.left, right: p.right, up: p.up, down: p.down, punch: p.tap, press: p.press, jump: p.jump }); const s = r.p.grounded && it.state({ x: r.p.x, y: r.p.y, facing: 1, climbing: false }), pl = s && wayOut(row, m, s); if (pl && pl.length < len) { len = pl.length; since = 0; } else since++; if (since > w) { w = since; wa = h.last; } if (since > 30 * 40) break; }
    n++; total += k / 30; const st = `${P.name} ${JSON.stringify(at)}`; if (w / 30 > worst) { worst = w / 30; worstAt = st + ' ' + wa; }
    if (w > 30 * 15 || r.p.x < endX) bad.push(`${st}: ${(w / 30).toFixed(0)} s at '${wa}' ${Math.round(r.p.x - S99.at[way as 'one'])},${Math.round(r.p.y)}`);
  }; go([]);
}
console.log(way, set, who, 'starts', n, 'worst wait', worst.toFixed(1), worstAt, 'mean out', (total / n).toFixed(1), 'bad', bad.length); for (const b of bad.slice(0, 14)) console.log('  ', b);
