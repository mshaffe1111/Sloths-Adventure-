/** 8-9, the trunk: from where on the step does she who carries him sit down where he can get on her (ENG-BOTS2)?  npx tsx tools/inspect/trunk89.ts */
import '../../src/game/headlessDom.ts';
import { chairToy } from '../../src/game/direct/chairsToy.ts';
import { WOOD_LONG_TOY, woodPaintLayout } from '../../src/game/direct/woodVoiceHarness.ts';
import type { WoodVoicePiece } from '../../src/game/pieces/woodVoicePiece.ts';
for (const x of [4950, 5000, 5030, 5060, 5090, 5110, 5125, 5140, 5151]) for (const late of [0.2, 0.6]) {
  const r = chairToy(WOOD_LONG_TOY, woodPaintLayout, 'normal'), p = r.p, W = ((r.e as unknown as { pieces: Array<{ kind: string }> }).pieces.find((q) => q.kind === 'woodVoice') as unknown as WoodVoicePiece).wood, m = W.moths.filter((q) => q.row.lift)[0];
  W.kids.forEach((q, i) => Object.assign(q, { x: 4996 + 40 * i, to: 4996 + 40 * i, asleep: false, seen: 9 })); W.warned = true; r.stand(x, 805); for (let i = 0; i < 10; i++) r.frame({}); r.frame({ punch: true }); let n = 0; for (; n < 150 && m.at !== 'looks'; n++) r.frame({});
  const at = `she looks from x ${Math.round(m.x)}, ${Math.round(900 - m.y)} up${m.air ? ', on the wing' : ''}`; for (let i = 0; i < late * 30; i++) r.frame({}); const g = m.x > p.x ? { right: true } : { left: true }; r.frame({ ...g, jump: true, press: true }); let rides = false; for (let i = 0; i < 60 && !rides; i++) { r.frame({ ...(Math.abs(p.x - m.x) < 16 ? {} : g), jump: i < 13 }); rides = !!W.ride; if (i > 5 && p.grounded) break; }
  console.log(`called from x ${Math.round(x)}: ${at}; his hop ${late} s later: ${rides ? 'on her back' : `NOT on her (he is at x ${Math.round(p.x)}, ${Math.round(900 - p.y)} up)`}`);
}
