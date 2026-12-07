/**
 * The bar's toy row, PLAYED by the bots (ENG-34A): src/game/direct/barHarness.ts (a direct level on a stage tempo with each of the bar's
 * rows) in the real engine, each bot of the cast (castBots CAST_BOTS) on its settings, over seeds. What each row costs is counted by cause:
 *   lianas  a splash in a liana's soft water: 'leap' (he held a liana, let go and came down in the water) or 'catch' (he jumped for one
 *           and never held it). Soft water costs nothing, so the let-go is what is judged;
 *   drips   a drip that found him (a knock, or a heart on Normal);
 *   caps    a splash in the caps' soft water: 'sunk' (a cap went dark under him: the beat misread) or 'short' (every cap lit, a hop that
 *           fell short: a thumb's fumble, as on any pond).
 *   npx tsx tools/inspect/barBots.ts [--seeds 1-16] [--bots kid,adult,child,middle,expert] [--setting normal|easy]
 */
import '../../src/game/headlessDom.ts';
import { BAR, BAR_TOY, barLevel, withBarToy, type BarToyOpts } from '../../src/game/direct/barHarness.ts';
import type { RealPlay } from '../../src/game/realPlay.ts';
import { CAST_BOTS } from './castBots.ts';
import { firstTimer, type FTRun } from './firsttimer.ts';
import type { Setting } from './tierBots.ts';

export interface BarRun {
  bot: string; setting: Setting; seed: number; end: FTRun['end']; time: number; lives: number; hits: number; rescues: number;
  /** splashes at the lianas by cause, at the caps, and drips that found him */
  leap: number; catch: number; caps: number; sunk: number; short: number; drips: number;
  /** lianas he held */
  held: number;
}

/** one bot over the toy on a setting and seed */
export function barRun(bot: string, setting: Setting, seed: number, o: BarToyOpts = {}, cap = 300): BarRun {
  const who = CAST_BOTS[bot]?.[setting];
  if (!who) throw new Error(`no ${bot} bot on ${setting}`);
  const lianaWater = BAR.edges.map((e) => ({ x0: e, x1: e + BAR.liana.out + BAR.liana.beyond }));
  const capWater = { x0: BAR.caps.x - BAR.caps.gap, x1: BAR.caps.x + BAR.caps.n * (BAR.caps.w + BAR.caps.gap) };
  let held = 0, leap = 0, katch = 0, caps = 0, sunk = 0, drips = 0;
  let holding = -1, heldSince = false, lastX = NaN, lastY = NaN, knocks = 0, darkUnder = false;
  const r = withBarToy(() => firstTimer(BAR_TOY, seed, who, {
    cap, dotSetting: true,
    onFrame(sim: RealPlay) {
      const p = sim.p;
      // (a liana held: counted once per catch; held since he last stood on the ground)
      const on = p.isVineSwinging ? (p.swingVineId ?? 0) : -1;
      if (on >= 0 && holding < 0) { held++; heldSince = true; }
      holding = on;
      if (p.grounded) heldSince = false;
      // (a splash: put back in one frame onto a soft water's `back` spot, from low over the water; a catch's snap onto a liana is no splash)
      const backs = (sim.stage.safeWater ?? []).map((w) => w.backX);
      if (Number.isFinite(lastX) && Math.abs(p.x - lastX) > 60 && lastY > BAR.floor + 10 && p.grounded && backs.some((b) => Math.abs(p.x - b) < 1)) {
        const lw = lianaWater.find((w) => lastX > w.x0 && lastX < w.x1);
        if (lw) { if (heldSince) leap++; else katch++; }
        else if (lastX > capWater.x0 && lastX < capWater.x1) { caps++; if (darkUnder) sunk++; }
        heldSince = false;
        darkUnder = false;
      }
      // (a cap that went dark while he stood on it, or that he came down on dark)
      const capUnder = sim.platforms.find((q) => q.pad?.bar && p.x >= q.x - 14 && p.x <= q.x + q.width + 14 && Math.abs(p.y - q.y) <= 6);
      if (capUnder?.broken) darkUnder = true;
      if (p.grounded && !capUnder) darkUnder = false;
      const k = (sim.e as unknown as { knocked: number }).knocked ?? 0;
      if (k > 0 && knocks <= 0 && p.x > BAR.drips[0] - 200 && p.x < BAR.drips[1] + 200) drips++;
      knocks = k;
      lastX = p.x;
      lastY = p.y;
    },
  }), barLevel(o));
  return {
    bot, setting, seed, end: r.end, time: Math.round(r.time * 10) / 10, lives: r.harms.filter((h) => h.kind === 'life').length,
    hits: r.harms.filter((h) => h.kind === 'hit').length, rescues: r.rescues, leap, catch: katch, caps, sunk, short: caps - sunk, drips, held,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
  const [a, b] = (arg('--seeds') ?? '1-4').split('-').map(Number);
  const bots = (arg('--bots') ?? 'kid,adult,child,middle,expert').split(',');
  for (const setting of (arg('--setting') ? [arg('--setting')] : ['normal', 'easy']) as Setting[]) {
    for (const bot of bots.filter((q) => CAST_BOTS[q]?.[setting])) {
      for (let s = a; s <= (b ?? a); s++) console.log(JSON.stringify(barRun(bot, setting, s)));
    }
  }
}
