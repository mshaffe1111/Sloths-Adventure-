import { plan, runner, K, make, act, step } from './hall.mjs';
let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; const E = { ...K, breath: 2.5, walk: 88, hold: 8 };
const show = (n, H) => { for (const [nm, k] of [['Normal', K], ['Easy', E]]) { const t = Date.now(), w = plan(H, k, 60, 45, rnd); console.log(n, nm, w.length ? `won in ${w[0].w.t.toFixed(1)} s, ${w[0].w.sinks} sunk, crossed ${w[0].w.crossed}` : 'NOT WON', nm === 'Normal' && w[0] ? w[0].path.filter((p) => p[1] !== 'wait').map((p) => p.join(' ')).join(' | ') : ''); } const r = runner(H, K); console.log('   only runs:', r.dead ? `caught at ${r.t.toFixed(1)} s` : `through in ${r.t.toFixed(1)} s`); };
// 3: one lane, he comes from the far end, the way out is behind him
show('3 the first hat', { ladders: [], faces: [[0, 420]], pieces: [[0, 960]], sentries: [[0, 900]], need: [], start: [0, 40] });
// 4: one from each end; the one stone lies between him and the only ladder; the way out is upstairs (on a floor 900 wide with him at 460 it could not be won)
show('4 two of them', { ladders: [[0, 160]], faces: [[0, 460]], pieces: [[1, 900]], sentries: [[0, 40], [0, 1240]], need: [], start: [0, 640] });
// 5: the turn: two floors, a ladder at each end; the one stone is upstairs, he with the piece is down here
show('5 the turn', { ladders: [[0, 50], [0, 750]], faces: [[1, 400]], pieces: [], sentries: [[0, 560]], start: [0, 200] });
const L = [[0, 40], [0, 400], [1, 160], [1, 400], [2, 160], [2, 400]], A = { ladders: L, faces: [[1, 280], [3, 280]], pieces: [[3, 530]], sentries: [[1, 470], [2, 90], [3, 470]], start: [0, 40] };
show('6 four in the hall', A); show('6 three left (his is found in the turn)', { ...A, need: [0, 2] }); // (the first one is the one on the third floor, [2, 90])
// when to ask: he stands on the far side, one sentry walks straight at the stone
for (const [nm, k] of [['Normal', K], ['Easy', E]]) { const ok = []; for (let d = 100; d <= 620; d += 20) { const w = make({ ladders: [], faces: [[0, 700]], pieces: [], sentries: [[0, 700 + d]], start: [0, 635] }, k); w.f[0].c = 0; for (let i = 0; i < 200 && !w.dead && !w.sinks; i++) step(w, null); if (w.sinks) ok.push(d); } console.log('ask when he is', ok[0], 'to', ok[ok.length - 1], 'px from the stone,', nm); }
