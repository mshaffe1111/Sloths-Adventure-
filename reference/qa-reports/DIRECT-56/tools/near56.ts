/** the petals and beats near an x: near56.ts <setting> <x> */
import { LEVEL_56, MARKS_56 } from '../../../../src/game/direct/level56.ts';
const s = process.argv[2] as 'normal' | 'easy', x = +process.argv[3], L = (LEVEL_56.layouts[0] as any)[s];
console.log(L.beats.flatMap((b: any) => (b.petals ?? []).map((p: any) => [Math.round(p.x), Math.round(p.floor), b.name])).filter((p: any) => Math.abs(p[0] - x) < 600).map((p: any) => p.join(' ')).join('\n'), '\n', MARKS_56[s].at.filter((a) => Math.abs(a.x - x) < 900));
