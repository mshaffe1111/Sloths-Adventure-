// 8-9 the flower over the hole: how he holds on and lets go; argv: port name x-of-the-flower (stand him on its left bank first)
import { mk } from './me.mjs'; const [,, port, name, xf] = process.argv, h = mk(+port), X = +xf; let s;
const L = async () => h.read(`((q)=>[q.log.length,q.wood.hang?1:0])(e.pieces.find(z=>z.kind=='woodVoice'))`), R = async (n) => h.read(`e.pieces.find(z=>z.kind=='woodVoice').log.slice(${n}).filter(z=>/hangs|slips|off|swings|jumps/.test(z.what)).map(z=>z.what)`);
const watch = async (ms) => { const out = []; let was = null; for (let t = 0; t < ms; t += 50) { s = await h.do('wait 50'); const [, k] = await L(); if (k !== was) { was = k; out.push(`${(t / 1000).toFixed(1)}:${k ? 'HANGS' : 'free'}@${s.x},${s.y}`); } } return out.join(' '); };
const near = async (side) => { await h.walk(X - side * 118, 6, 6000); s = await h.do('wait 300'); };
const jump = (d) => `down a .4 .7; move a ${45 * d} -58 50`;
const case_ = async (label, side, moves, after) => { await near(side); const from = `${s.x},${s.y}`; const n = (await L())[0]; await h.do(moves[0]); let o = await watch(1500); for (const [m, ms] of after) { await h.do(m); o += ` |${m}| ` + await watch(ms); } console.log(label, 'from', from, '::', o, '::', (await R(n)).join(',')); try { await h.do('up a'); } catch {} };
await case_('2 from the right, flick left', -1, [jump(-1)], [['wait 800', 100], ['up a; wait 120; down a .6 .7; move a -55 -20 60; up a', 1600]]);
await case_('3 hang, lift (drop), then climb out right by the ledge', 1, [jump(1)], [['wait 500', 100], ['up a', 1500]]);
for (const side of [1]) { const n = (await L())[0]; let o = ''; for (let i = 0; i < 4; i++) { s = await h.do('wait 1'); if (s.ground && s.y < 910) break; await h.do('down b .7 .7; move b ' + 40 * side + ' -56 34; up b'); o += ' ' + await watch(900); } console.log('  out:', o, s.x, s.y, (await R(n)).join(',')); }
await h.walk(5100, 10); await case_('4 hang, then lean hard left and flick up-left as I did before', -1, [jump(-1)], [['wait 300', 60], ['up a; down a .5 .7; move a -50 0 40', 900], ['down b .78 .7; move b 0 -56 34; up b', 900], ['up a', 1200]]);
s = await h.do('wait 100'); console.log('stands', s.x, s.y);
await h.do('wait 300'); s = await h.do('wait 1'); if (s.y > 950) { for (let i = 0; i < 4 && s.y > 910; i++) { await h.do('down b .3 .7; move b -40 -56 34; up b; wait 1000'); s = await h.do('wait 1'); } console.log('  got out at', s.x, s.y); }
await case_('5 two thumbs: left steers and lifts, right thumb flicks and stays', 1, ['down a .22 .75; move a 40 0 17; down b .78 .75; move b 0 -56 34'], [['up a', 1500], ['up b', 1200]]);
s = await h.do('wait 100'); console.log('stands', s.x, s.y);
