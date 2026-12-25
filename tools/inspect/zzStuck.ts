import '../../src/game/headlessDom.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { NIGHT_TREE_TOY, nightTreeLayout } from '../../src/game/direct/nightTreeHarness.ts';
import { TreeHand } from './treeHand.ts';
const [th, set, s, a, z, each] = [Number(process.argv[2]), process.argv[3] as 'normal', Number(process.argv[4]), Number(process.argv[5]), Number(process.argv[6]), Number(process.argv[7] ?? 5)];
const r = chairToy(NIGHT_TREE_TOY, () => nightTreeLayout('w88'), set), P = (r.e.pieces as any[]).find((q) => q.kind === 'nightTree'), h = new TreeHand(P, 9, false, s * 7 + 3, false), due: any[] = []; h.lag = 3; h.thumb = th; if (th) h.sloppy = { x: 25, vy: 180 };
let acts: string[] = [];
for (let f = 0; f < z * 30; f++) { const k = P.log.length; due.push(h.pad(r.p)); r.frame(due.length > 3 ? due.shift()! : {}); for (const e of P.log.slice(k)) acts.push(e.what + (e.who ?? '')); if (f >= a * 30 && f % (each * 30) === 0) { const T = P.tree; console.log(`${f / 30}s w${T.works.toFixed(1)} he ${Math.round(r.p.x - T.r.x)},${Math.round(T.r.floor - r.p.y)} | ${T.beasts.map((b: any, i: number) => b.mode === 'bed' ? '=' : `${i}${b.kind[0]}${b.mode[0]}${b.up}@${Math.round(b.x - T.r.x)}${b.met ? 'm' : ''}L${b.late}${b.sits > 0 ? 's' : ''}${T.gives(b) ? 'G' : ''}`).join(' ')} | ${acts.join(' ')}`); acts = []; } }
