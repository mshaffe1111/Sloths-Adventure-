// DIRECT-39: 3-9's own want lines on the real engine, Normal (Tips, the default): two wrong tries at each creature, then the bat calmed.
import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { RealPlay } from '/home/user/Sloths-Adventure-/src/game/realPlay.ts';
import { generateAllLevels } from '/home/user/Sloths-Adventure-/src/game/worldsData.ts';
import { setDifficulty } from '/home/user/Sloths-Adventure-/src/game/difficulty.ts';
import { X, LINES_39, pathY } from '/home/user/Sloths-Adventure-/src/game/direct/level39.ts';
const setting = (process.argv[2] ?? 'normal') as 'normal' | 'easy';
setDifficulty(setting);
const cfg = { ...generateAllLevels().find((l: any) => l.id === '3-9')!, unlocked: true };
const r = new RealPlay('3-9', 1, cfg as any);
const e = r.e as any;
const n = (k: number, pad = {}) => { for (let i = 0; i < k; i++) r.frame(pad); };
const out: string[] = [];
const check = (name: string, text: string) => {
  const l = r.said.find((q) => q.text === text);
  out.push(`${l && r.shows(l, 'reminders') && r.shows(l, 'teach') && l.o?.laid && l.o?.who === 'Dot' ? 'SAID ' : 'NOT  '} ${name}: "${text}"${l ? ` at x ${Math.round(l.x)}` : ''}`);
};
const wrong = (id: string, x: number, pad: any, k = 3) => { for (let j = 0; j < k; j++) { r.stand(x, pathY(x)); n(20); n(12, pad); n(40); } };
// the bat: walk into its gap again and again
for (let j = 0; j < 4; j++) { r.stand(X.bat - 160, pathY(X.bat)); n(90, { right: true }); n(30); }
check('bat point', LINES_39.batPoint);
r.stand((X.hook[0] + X.hook[1]) / 2, pathY(X.bat)); r.frame({ press: true, jump: true, up: true } as any);
for (let i = 0; i < 30 && !e.player.hanging; i++) r.frame({ jump: true, up: true } as any);
n(90);
check('bat calmed', LINES_39.batCalmed);
// the salamander: punch it (a wrong try), twice and more
// the salamander: punch it where it waits (a wrong try: the led one's piece reports it, job 4b)
for (let j = 0; j < 4; j++) { const q = e.leads.find((l: any) => l.row.id === 'sal').l; r.stand(q.x - 40, pathY(q.x)); e.player.facing = 1; n(4); r.frame({ punch: true } as any); n(40); }
check('salamander point (punching the waiting salamander)', LINES_39.salPoint);
// its sibling the same
for (let j = 0; j < 4; j++) { const q = e.leads.find((l: any) => l.row.id === 'sal2').l; r.stand(q.x - 40, pathY(q.x)); e.player.facing = 1; n(4); r.frame({ punch: true } as any); n(40); }
{ const l = r.said.filter((x) => x.text === LINES_39.salPoint); out.push(`  (salamander point said ${l.length} times: ${l.map((x) => Math.round(x.x)).join(', ')})`); }
const s2 = e.wants.runs.find((q: any) => q.row.id === 'sal2'); out.push(`  (sal2 want: wrong ${s2.s.wrong}, pointed ${s2.s.pointed})`);
for (let j = 0; j < 4; j++) { r.stand(X.salHome - 40, pathY(X.salHome)); n(8); r.frame({ punch: true } as any); n(40); }
check('salamander point (punching at its home crack, the want row post)', LINES_39.salPoint);
const sw = e.wants.runs.find((q: any) => q.row.id === 'sal'); out.push(`  (sal want: wrong ${sw.s.wrong}, pointed ${sw.s.pointed})`);
// the mum: walk into her (a touch), punch her
{ const m = e.cast.members.find((q: any) => q.e.kitWant === 'mum');
  for (let j = 0; j < 4; j++) {
    for (let i = 0; i < 400 && !['rest', 'recover', 'tell'].includes(m.s.phase); i++) r.frame();
    const mx = m.s.x ?? m.e.x; const side = mx > 5200 ? -1 : 1; r.stand(mx + side * 45, pathY(mx)); e.player.facing = -side; n(2);
    r.frame({ punch: true, ...(side < 0 ? { right: true } : { left: true }) } as any); n(30);
    out.push(`  (mum at ${Math.round(mx)} ${m.s.phase}, him ${Math.round(e.player.x)}, wrong ${e.wants.runs.find((q: any) => q.row.id === 'mum').s.wrong})`); }
  check('mum point', LINES_39.mumPoint);
  const mw = e.wants.runs.find((q: any) => q.row.id === 'mum'); out.push(`  (mum want: wrong ${mw.s.wrong}, pointed ${mw.s.pointed})`); }
// the cub: punch it from beside its seat on the bough
{ for (let j = 0; j < 4; j++) { r.stand(X.cub - 50, X.boughY); n(6); r.frame({ punch: true } as any); n(40); }
  check('cub point', LINES_39.cubPoint);
  const cw = e.wants.runs.find((q: any) => q.row.id === 'cub'); out.push(`  (cub want: wrong ${cw.s.wrong}, pointed ${cw.s.pointed})`); }
// the cub calmed (its calmed line is her collar line, the lead's ruling 12-13): seated beside it, its last round; said at once on the calm
{ const cub = e.wants.runs.find((q: any) => q.row.id === 'cub');
  r.stand((X.seat[0] + X.seat[1]) / 2, X.boughY); n(30);
  const need = cub.def.test.rounds.normal; cub.s.rounds = need - 1; cub.s.progress = (need - 1) / need; cub.acts = cub.s.acts + 1;
  let f = 0; for (; f < 600 && cub.s.phase !== 'calm'; f++) r.frame();
  const at = r.e.gameTime; n(3);
  check('cub calmed (her collar line)', LINES_39.collar);
  const l = r.said.find((q) => q.text === LINES_39.collar);
  out.push(`  (cub calmed after ${f} frames, part ${cub.part}; her line said at g ${l ? (l.t ?? '?') : '-'}, calm at g ${at.toFixed(1)}, him at x ${Math.round(e.player.x)})`); }
console.log(`3-9 ${setting} want lines (Tips/Help, laid by Dot):\n` + out.join('\n'));
e.stop();
