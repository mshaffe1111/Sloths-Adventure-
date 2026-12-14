// DIRECT-39: the cub calmed while it climbs back from its fruit (off its floor): its path home and where it lies (ENG-BAT job 7)
import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { RealPlay } from '/home/user/Sloths-Adventure-/src/game/realPlay.ts';
import { generateAllLevels } from '/home/user/Sloths-Adventure-/src/game/worldsData.ts';
import { X } from '/home/user/Sloths-Adventure-/src/game/direct/level39.ts';
const cfg = { ...generateAllLevels().find((l: any) => l.id === '3-9')!, unlocked: true };
const r = new RealPlay('3-9', 1, cfg as any); const e = r.e as any;
const cub = () => e.wants.runs.find((q: any) => q.row.id === 'cub');
// walk past its teach spot so it drops to the fruit, then wait for it to climb back, him seated by its post
r.stand(X.teachAt + 20, 1070 - 1); for (let i = 0; i < 30; i++) r.frame({ right: true });
const c = cub(); const b = () => c.body;
let f = 0; for (; f < 900 && !(b() && b().y > 870 && b().y < 1000 && (b().vy ?? 0) <= 0 && c.s.phase !== 'calm'); f++) { if (f === 200) r.stand((X.seat[0] + X.seat[1]) / 2, X.boughY); r.frame(); }
console.log('climbing at frame', f, 'cub', Math.round(b()?.x), Math.round(b()?.y), 'phase', c.s.phase);
r.stand((X.seat[0] + X.seat[1]) / 2, X.boughY);
const need = c.def.test.rounds.normal; c.s.rounds = need - 1; c.s.progress = (need - 1) / need; c.acts = c.s.acts + 1;
const path: string[] = []; let last = '';
for (let i = 0; i < 400; i++) { r.frame(); const k = `${c.s.phase}/${c.part}/${c.homing ? 'homing' : '-'} ${Math.round(b().x)},${Math.round(b().y)}`; if (k !== last) { path.push(`g${e.gameTime.toFixed(1)} ${k}`); last = k; } if (c.part === 'go') break; }
console.log(path.join('\n'));
const said = r.said.find((q) => q.text.startsWith('Pokey. He'));
console.log('collar line said at g', said?.t?.toFixed(1), 'cub then at', 'bough top y', X.boughY, '(its floor; body y is its top)');
e.stop();
