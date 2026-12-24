/**
 * IS THERE A PLACE HE CANNOT GET OUT OF, WHERE THE WAY ON IS A RIDE OR A ROOM TO BE SOLVED? (DIRECT-64, the lead 12-24: "start the finder from places a real run has stood in, never put him there".)
 * stuckcheck.ts puts pieces back before each move and solves nothing, so it never gets past the first ride of 7-9 or the first dig of 7-6. Here the level's own hand plays it from the first step
 * (tools/inspect/wayHands.ts), and every few seconds somebody takes the thumb from it for 3 to 9 s: runs one way with double jumps, stands, goes down, or does anything. Nothing is put back, and his hearts are filled up (RealPlay has no way back from a life lost). Then the
 * hand goes on from where he is. The hand may not know a place it never makes itself: where it does nothing for a minute any thumb tries for ten, till he stands farther along (to the right: for levels
 * that go right) than ever before. Where that fails too, and where the run does not come to the door, it is a SUSPICION, to be stood in.
 *   npx tsx tools/engine/stuckplay.ts 7-9 [normal|easy] [--runs 12] [--every 12] [--part 1/3] [--seed 40 (that one run, told in full)]
 */
import { handRun } from '../../../../../tools/inspect/wayHands.ts';
import type { Pad, RealPlay } from '../../../../../src/game/realPlay.ts';
const [id, set = 'normal'] = process.argv.slice(2), arg = (k: string, d: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const runs = +arg('--runs', '12'), every = +arg('--every', '12'), [part, of] = arg('--part', '1/1').split('/').map(Number), only = arg('--seed', '');
const dice = (n: number) => () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const t0 = Date.now(); const by = new Map<string, number>(), dead = new Map<string, number[]>(); let holds = 0, bad = 0, never = 0, all = 0, taken = 0;
for (const seed of only ? [+only] : Array.from({ length: runs }, (_, k) => k + 1).filter((k) => k % of === part - 1)) {
  const rnd = dice(seed * 977 + 5), took: string[] = [], lost: string[] = []; let askAt = 0, far = 0, next = 2 + rnd() * every, t = 0, busy = false, last = '', still = 0;
  const where = (r: RealPlay) => `${Math.round(r.p.x)},${Math.round(r.p.y)}`;
  const q = handRun(id, set as never, 'quick', 1 + (seed % 5), (r) => {
    t += 1 / 30; const w = where(r); if (w === last) still += 1 / 30; else { still = 0; last = w; }
    r.p.hp = r.p.maxHp; if (busy) return;
    if (r.p.grounded) far = Math.max(far, r.p.x);
    // (the hand does nothing for a whole minute: any thumb, till he stands farther along the level than ever before, for ten minutes at the most; then the hand again)
    if (still > 60) {
      const mode = arg('--thumb', '');
      if (mode && r.p.climbing) {
        // (--thumb r|u|ur|jr|jl|d: what ONE plain thing does from there, for 20 s)
        busy = true; const row = [w], x9 = r.p.x, y9 = r.p.y; let first = -1;
        for (let f = 0; f < 600; f++) { const c = f % 45; r.frame({ left: mode.includes('l'), right: mode.includes('r'), up: mode.includes('u'), down: mode.includes('d'), jump: mode.includes('j') && c < 40, press: mode.includes('j') && (c === 0 || c === 12) }); if (first < 0 && Math.hypot(r.p.x - x9, r.p.y - y9) > 6) first = f; if ([5, 15, 30, 60, 120, 240, 420, 599].includes(f)) row.push(`${Math.round(r.p.x)},${Math.round(r.p.y)}${r.p.grounded ? '' : r.p.climbing ? 'c' : '~'}`); }
        console.log(`  ${set} ${seed} ${mode.padEnd(2)} ${first < 0 ? 'NOTHING HAPPENS IN 20 s' : `moves after ${(first / 30).toFixed(1)} s`}: ${row.join(' ')}`); if (holds) console.log(`   ${holds} holds asked: ${[...by].map(([k, v]) => `${k} ${v}`).join(', ')}${dead.size ? `; DEAD at ${[...dead].map(([k, v]) => `${k} (seed ${[...new Set(v)].join(' ')})`).join(' | ')}` : ''}`);
process.exit(0);
      }
      busy = true; still = 0; const p = r.p as never as Record<string, unknown>, from = w, how = p.grounded ? 'stands' : p.climbing ? 'climbs' : p.hanging ? 'hangs' : 'is in the air'; let n = 0, f = 0, pad: Pad = {}, out = false;
      for (; f < 600 * 30 && !out; f++) { if (n-- <= 0) { n = 4 + Math.floor(rnd() * 26); const d = rnd(), u = rnd(); pad = { left: d < 0.4, right: d >= 0.4 && d < 0.8, up: u < 0.4, down: u > 0.93, jump: rnd() < 0.6, press: false }; if (pad.jump) pad.press = true; } r.frame(pad); pad = { ...pad, press: n % 12 === 0 && !!pad.jump }; out = r.p.grounded && r.p.x > far + 30; }
      lost.push(`${Math.round(t)} s: the hand ${how} at ${from} and does nothing; any thumb: ${out ? `on after ${Math.round(f / 30)} s, at ${where(r)}` : `NOT ON IN 600 s, at ${where(r)}, never past x ${Math.round(far)}`}`); if (!out) never++;
      busy = false; next = Math.max(next, t + 6); return;
    }
    // (--holds: on a wall or under a roof, every few seconds: push right, up, up and right, jumps right, 1.5 s each, till one moves him. All four dead: named)
    if (process.argv.includes('--holds') && (r.p.climbing || (r.p as never as { hanging?: boolean }).hanging) && t > askAt && !r.died) {
      busy = true; const x9 = r.p.x, y9 = r.p.y, on = r.p.climbing ? 'wall' : 'ROOF'; let did = '';
      for (const m of arg('--ask', 'r,u,ur,jr').split(',')) { for (let f = 0; f < 45 && !did; f++) { r.frame({ right: m.includes('r'), up: m.includes('u'), jump: m === 'jr' && f % 45 < 40, press: m === 'jr' && (f === 0 || f === 12) }); if (Math.hypot(r.p.x - x9, r.p.y - y9) > 6) did = m; } if (did) break; for (let f = 0; f < 4; f++) r.frame({}); }
      holds++; did = did || 'DEAD'; by.set(`${on} ${did}`, (by.get(`${on} ${did}`) ?? 0) + 1); if (did === 'DEAD') dead.set(`${on} ${Math.round(x9)},${Math.round(y9 / 10) * 10}`, [...(dead.get(`${on} ${Math.round(x9)},${Math.round(y9 / 10) * 10}`) ?? []), seed]);
      busy = false; askAt = t + 1 + rnd() * 3; return;
    }
    if (t < next || !r.p.grounded || r.died) return;
    busy = true; const from = w, kind = ['left', 'right', 'stand', 'down', 'any', 'any'][Math.floor(rnd() * 6)], secs = 3 + rnd() * 6; let pad: Pad = {}, n = 0;
    for (let f = 0; f < secs * 30; f++) {
      if (n-- <= 0) { n = 4 + Math.floor(rnd() * 22); const d = rnd(); pad = { left: d < 0.4, right: d >= 0.4 && d < 0.8, down: rnd() < 0.15, up: rnd() < 0.15, jump: rnd() < 0.5, press: false }; if (pad.jump) pad.press = true; }
      const c = f % 45;
      r.frame(kind === 'any' ? pad : kind === 'stand' ? {} : kind === 'down' ? { down: true } : { left: kind === 'left', right: kind === 'right', jump: c < 40, press: c === 0 || c === 12 }); pad = { ...pad, press: false };
    }
    taken++; took.push(`${Math.round(t)} s ${kind} ${secs.toFixed(0)} s: ${from} -> ${where(r)}`); busy = false; next = t + every * (0.5 + rnd());
  });
  all++; if (!q.out) bad++;
  console.log(`${q.out ? 'out ' : '????'} ${id} ${set} seed ${seed}: ${Math.round(q.seconds)} s, ${q.hearts} hearts, thumb taken ${took.length} times${q.out ? '' : `; ended: ${q.at}, stood at ${last} for ${still.toFixed(0)} s\n     ${took.slice(only ? 0 : -4).join('\n     ')}`}${lost.length ? `\n     ${lost.join('\n     ')}` : ''}`);
}
console.log(`${id} ${set}: ${all} runs, ${bad} did not come to the door, ${never} times no thumb found the way on; thumb taken ${taken} times, ${Math.round((Date.now() - t0) / 1000)} s`);
if (holds) console.log(`   ${holds} holds asked: ${[...by].map(([k, v]) => `${k} ${v}`).join(', ')}${dead.size ? `; DEAD at ${[...dead].map(([k, v]) => `${k} (seed ${[...new Set(v)].join(' ')})`).join(' | ')}` : ''}`);
process.exit(0);
