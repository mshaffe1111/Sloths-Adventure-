// 7-1's waits as sums (DIRECT-62, 12-23): node clock.mjs. Run 285 px/s. A hop from stand to stand: 0.9, 1.1, 1.2 s (the shared hand 1.2 on 6-2's 120 px hops). First step after he treads: 0.2, 0.35, 0.6 s.
export const HAND = { sure: [0.2, 0.9], ordinary: [0.35, 1.1], child: [0.6, 1.2] };
// a gate: the breath, 0.4 s to open, then `stay` s in which he still fits under it (200 px high, he needs 90)
export const GATE = { normal: { breath: 2, open: 0.4, stay: 3.4 }, easy: { breath: 2.5, open: 0.4, stay: 4.3 } };
const go = (h, hops, run) => HAND[h][0] + hops * HAND[h][1] + run / 285;
const rows = [['2 the first wait: three hops', 3, 0], ['5 along the groove: 700 px and one hop', 1, 700], ['8 the gate nobody reaches: 500 px and seven ledges', 7, 500], ['9 face A by his own foot, round and up to gate A: 700 px, four ledges, the rise', 6, 700], ['9 face B by his own foot, round and up to gate B: 800 px, four ledges, two rises', 8, 800], ['9 from T4 to gate B, the tile falling meanwhile: 240 px, the rise', 2, 240]];
for (const [s, g] of Object.entries(GATE)) { const from = g.breath + g.open, to = from + g.stay; console.log(`${s}: he fits from ${from.toFixed(1)} to ${to.toFixed(1)} s after he asks`);
  for (const [n, hops, run] of rows) console.log('  ', n.padEnd(72), Object.keys(HAND).map((h) => { const t = go(h, hops, run); return `${h} there at ${t.toFixed(1)}, ${t > to ? 'TOO LATE by ' + (t - to).toFixed(1) : 'to spare ' + (to - t).toFixed(1) + (t < from ? ', waits ' + (from - t).toFixed(1) : '')}`; }).join(' | ')); }
// beat 6: the far gate's face is the first he comes to, the near gate's stands 130 px on; the near gate 270 px past that, the far one 600 px and a hop further. Which does he ask first?
for (const [s, g] of Object.entries(GATE)) for (const [n, nearFirst] of [['the near gate first, back for the far', true], ['as he comes to them, the far one first', false]]) console.log(`6 ${s}, asks for ${n}: ` + Object.keys(HAND).map((h) => {
  const [re, hop] = HAND[h], second = 130 / 285 + re, near = nearFirst ? 0 : second, far = nearFirst ? second : 0, from = g.breath + g.open;
  const at1 = Math.max(second + re + (nearFirst ? 400 : 270) / 285, near + from), in1 = at1 <= near + from + g.stay, at2 = at1 + 600 / 285 + hop, late = at2 - (far + from + g.stay);
  return `${h} ${in1 && late <= 0 ? 'through both, to spare ' + (-late).toFixed(1) : 'TOO LATE at the far one by ' + late.toFixed(1)}`; }).join(' | '));
