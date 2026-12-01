import '/home/user/Sloths-Adventure-/src/game/headlessDom.ts';
import { RealPlay } from '/home/user/Sloths-Adventure-/src/game/realPlay.ts';
import { loadSeedList } from '/home/user/Sloths-Adventure-/src/game/gen2/seedList.ts';
await loadSeedList('3-1');
const [v, x, y] = process.argv.slice(2).map(Number);
const rp = new RealPlay('3-1', v);
const show = (tag: string) => { const p = rp.p as any; console.log(`${tag}: x ${Math.round(p.x)} y ${Math.round(p.y)} grounded ${p.grounded} climbing ${p.climbing} on #${rp.standingOn}`); };
for (const [name, pads] of [
  ['hold down 3 s', Array(90).fill({ down: true })],
  ['down + left/right taps', [...Array(30).fill({ down: true, left: true }), ...Array(30).fill({ down: true, right: true })]],
  ['hop and hold down', [{ jump: true, press: true }, ...Array(8).fill({ jump: true }), ...Array(80).fill({ down: true })]],
  ['hop and hold up', [{ jump: true, press: true }, ...Array(8).fill({ jump: true }), ...Array(80).fill({ up: true })]],
] as const) {
  rp.stand(x, y);
  for (const pad of pads) rp.frame(pad as any);
  show(name);
}
