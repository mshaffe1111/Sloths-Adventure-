// WHAT EACH WALL OF THE CRUST COSTS A HAND THAT DOES NOT THINK FAR (9-5; ENG-W5H): FlipWall itself in 1/30 s steps, no page. A `child` waits 0.35 to 0.9 s before each flick, takes a red step beside
// him, mostly keeps off the one the boulder leans to, and jumps on it if he has found that out (`knows`); a `grown` one waits 0.2 to 0.45 s and always looks. They put walls in order; they say
// nothing about fun, nor about what a child understands.
//   npx tsx tools/engine/flipkids.ts [plays] [easy]
import { FlipWall, FOOT, OUT, flipNext, type FlipRow } from '../../src/game/flipStep.ts';
import { lastWall95, wall95, WALLS95, wallOf } from '../../src/game/direct/lavaHarness.ts';
const N = Number(process.argv[2] ?? 400), easy = process.argv.includes('easy');
let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const HANDS = { 'child, has not found the jump': { wait: [0.35, 0.9], looks: 0.75, jumps: 0 }, 'child, has found it': { wait: [0.35, 0.9], looks: 0.75, jumps: 0.6 }, 'grown, has found it': { wait: [0.2, 0.45], looks: 1, jumps: 0.6 } } as const;
const WALLS: Array<[string, FlipRow]> = [...(Object.keys(WALLS95) as Array<keyof typeof WALLS95>).map((k): [string, FlipRow] => [k, k === 'three' ? wallOf(WALLS95[k], 0, 0, { bed: 0 }) : wall95(k)]), ['last', { ...lastWall95(), lava: true }]];
for (const [name, h] of Object.entries(HANDS)) {
  console.log(name);
  for (const [k, row] of WALLS) {
    const secs: number[] = [], lost: number[] = [], why = { caught: 0, burn: 0 }; let never = 0;
    for (let p = 0; p < N; p++) {
      const w = new FlipWall(row, easy); let t = 0, act = 1 + rnd(), miss = 0, prev = -9;
      for (; t < 180 && !w.whole && w.at !== OUT; t += 1 / 30) {
        w.step(1 / 30);
        for (const s of w.says.splice(0)) if (s === 'caught' || s === 'burn') { miss++; why[s]++; act = t + 1.2; }
        if (!w.still || t < act || w.whole) continue;
        const me = w.place(w.at), it = w.it, on = w.onIt, opts = flipNext(row, w.at).filter((i) => i !== FOOT && w.steps[i].there), lean = it && it.phase === 'sits' ? w.aims : it?.phase === 'leap' ? it.to : -9;
        const go = (x: number, y: number) => { w.flick(x, y); act = t + 0.3 + h.wait[0] + rnd() * (h.wait[1] - h.wait[0]); };
        if (row.short !== undefined && on && w.at === row.short) { go(row.out!.x - me.x, row.out!.y - (me.y - 46)); continue; }
        // (on the last one he goes up, and waits at the top on black, till he turns round)
        if (it && it.phase === 'sits' && opts.includes(it.at) && rnd() < h.jumps) { const q = row.steps[it.at]; prev = w.at; go(q.x - me.x, q.y - me.y); continue; }
        const safe = rnd() < h.looks ? opts.filter((i) => i !== lean && i !== it?.at) : opts, red = safe.filter((i) => w.steps[i].red), from = red.length ? red : safe.filter((i) => i !== prev).length ? safe.filter((i) => i !== prev) : safe;
        if (!from.length || (!red.length && w.at >= 0 && !w.steps[w.at].red && lean !== w.at && rnd() < 0.5)) { act = t + 0.2; continue; }
        const q = row.steps[from[Math.floor(rnd() * from.length)]]; prev = w.at; go(q.x - me.x, Math.sign(q.y - me.y) * 72);
      }
      if (t >= 180) never++; else { secs.push(t); lost.push(miss); }
    }
    secs.sort((a, b) => a - b); lost.sort((a, b) => a - b);
    const at = (a: number[], q: number) => (a.length ? a[Math.min(a.length - 1, Math.floor(a.length * q))] : NaN);
    console.log(`  ${k.padEnd(6)} half are done in ${at(secs, 0.5).toFixed(0)} s, 9 of 10 in ${at(secs, 0.9).toFixed(0)} s; tries lost ${at(lost, 0.5)} (9 of 10: ${at(lost, 0.9)}); caught ${(why.caught / N).toFixed(1)}, burnt ${(why.burn / N).toFixed(1)} a play; not in 3 minutes ${((never / N) * 100).toFixed(0)}%`);
  }
}
