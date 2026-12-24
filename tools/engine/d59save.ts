// The save a player brings to 5-9 when 5-1 to 5-8 are behind him (DIRECT-59), for d59tips.mjs: a kid bot plays each of the eight on Normal, what the
// engine said on the way is turned into the skills Dot marks as taught (dotGuideHelp.ts tipsSkill), and the moves he did are kept.
//   npx tsx tools/engine/d59save.ts <out.json>
import '../../src/game/headlessDom.ts';
import fs from 'node:fs';
import { RealPlay } from '../../src/game/realPlay.ts';
import { setDifficulty } from '../../src/game/difficulty.ts';
import { engineGuideLine } from '../../src/game/dotLines.ts';
import { tipsSkill } from '../../src/game/dotGuideHelp.ts';
import { FIRST_OF_STAGE } from '../../src/game/tipMemory.ts';
const { CAST_BOTS } = await import('../inspect/castBots.ts');
const { firstTimer } = await import('../inspect/firsttimer.ts');

const seen = new Set<string>(), moves = new Set<string>(['walk', 'jump', 'double', 'glide', 'climb', 'swing']), save: Record<string, string> = {};
let stage = '';
const hooked = new WeakSet<object>(), frame = RealPlay.prototype.frame;
RealPlay.prototype.frame = function (this: RealPlay, pad = {}) {
  if (!hooked.has(this)) {
    hooked.add(this);
    const cb = (this.e as unknown as { callbacks: { onGuide?: (...a: unknown[]) => void } }).callbacks, was = cb.onGuide;
    cb.onGuide = (...a) => {
      const [text, , passed, opts] = a as [string, number, boolean, object | undefined];
      const l = text && !passed ? engineGuideLine(text, stage, opts ?? {}) : null, k = l && (l.kind === 'teach' || l.mech || l.thing) ? tipsSkill(l) : undefined;
      if (k) seen.add(k);
      if (l?.move) moves.add(l.move);
      return was?.apply(cb, a);
    };
  }
  return frame.call(this, pad);
};
setDifficulty('normal');
for (let n = 1; n <= 8; n++) {
  stage = `5-${n}`;
  const had = new Set(seen);
  const c = firstTimer(stage, 1, CAST_BOTS.kid.normal!, { cap: 600, knows: ['double', 'jump', 'glide'], realInput: true });
  console.log(stage, c.end, `${c.time.toFixed(0)} s`, 'new:', [...seen].filter((k) => !had.has(k)).join(', ') || 'none');
  save[`sloth_lvl_${stage}`] = JSON.stringify({ completed: true, stars: 2, score: 1000, time: Math.round(c.time) });
}
save.sloth_dot_seen = JSON.stringify([...seen]);
save.sloth_dot_moves = JSON.stringify([...moves]);
const first = (globalThis as { localStorage?: Storage }).localStorage?.getItem(`sloth_tips_${FIRST_OF_STAGE}`);
if (first) save[`sloth_tips_${FIRST_OF_STAGE}`] = first;
fs.writeFileSync(process.argv[2], JSON.stringify(save, null, 1));
