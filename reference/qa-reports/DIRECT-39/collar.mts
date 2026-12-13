import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { RealPlay } from '/home/user/Sloths-Adventure-/src/game/realPlay.ts';
import { generateAllLevels } from '/home/user/Sloths-Adventure-/src/game/worldsData.ts';
import { X, LINES_39, pathY } from '/home/user/Sloths-Adventure-/src/game/direct/level39.ts';
const cfg = { ...generateAllLevels().find((l: any) => l.id === '3-9')!, unlocked: true };
const r = new RealPlay('3-9', 1, cfg as any); const e = r.e as any;
const n = (k: number, pad = {}) => { for (let i = 0; i < k; i++) r.frame(pad); };
const hint = () => e.proto.hints.find((h: any) => h.text === LINES_39.collar);
// the cub calmed as the stills do it: rounds to the last, him seated
r.stand(14770, 860); n(30);
const cub = e.wants.runs.find((q: any) => q.row.id === 'cub');
const need = cub.def.test.rounds.normal; cub.s.rounds = need - 1; cub.s.progress = (need - 1) / need; cub.acts = cub.s.acts + 1;
n(120); console.log('cub', cub.s.phase, cub.part, 'collar shown', hint().shown);
for (let i = 0; i < 300 && cub.part !== 'beside'; i++) r.frame();
console.log('after lift', cub.part, 'collar shown', hint().shown, 'px', Math.round(e.player.x));
r.stand(15300, pathY(15300)); n(36);
for (let i = 0; i < 40; i++) r.frame({ right: true });
console.log('walked', Math.round(e.player.x), 'collar shown', hint().shown, 'said', r.said.filter((q) => q.text === LINES_39.collar).length, 'last said', r.said.slice(-3).map((q) => q.text.slice(0, 30)));
e.stop();
