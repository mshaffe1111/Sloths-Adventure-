/**
 * THE BOTS' SWIM (ENG-SWIM; openWater.ts): what a first-timer does in clear water, on the game's own gestures and nothing else: the thumb held
 * the way on, and now and then a slide down (a dive), a flick up (a leap, a kick up from under), or the thumb off the glass for a moment. A
 * bot never needs a trick to get out: the thumb held toward a bank or a root climbs him out. With mud behind him nobody plays: he goes.
 * On gray water a light falls on, lightSkill.ts. On land, the water's top is a floor he can walk off onto (waterDeck), gray water never is. Its own random stream, so a stage with no open
 * water draws not one number more.
 */
import { DECK, graySwum, swimView } from '../../src/game/openWater.ts';
import { swimsGray } from '../../src/game/waterLight.ts'; // (ENG-W6A)
import { lightSwim } from './lightSkill.ts'; // (ENG-W6A)
import type { GeneratedStage } from '../../src/game/stageGenerator.ts';
import type { Pad } from '../../src/game/realPlay.ts';
import type { OpenWaterPiece } from '../../src/game/pieces/openWaterPiece.ts';
import type { Platform, PlayerState } from '../../src/game/types.ts';

/** `on`: off, he holds the thumb still in the water (the control: a toy a bot can only pass by swimming). `play`: how often he does each */
export const SWIM_SKILL = { on: true, every: [0.8, 2.4], dive: 0.24, flick: 0.2, idle: 0.07 } as const as { on: boolean; every: readonly [number, number]; dive: number; flick: number; idle: number };

const decks = new WeakMap<object, Platform[]>();
/** the clear water's top as floors, for a bot's eye: none under mud that has come */
export function waterDecks(stage: GeneratedStage): Platform[] {
  if (!stage.openWater?.length) return [];
  let d = decks.get(stage);
  if (!d) decks.set(stage, (d = swimView(stage).platforms.filter((p) => !stage.platforms.includes(p) && p.height === 14)));
  return d;
}
/** the water's top at x as a floor within reach of `y`, or null: gone gray, it is none */
export function waterDeck(stage: GeneratedStage, piece: OpenWaterPiece | null | undefined, x: number, y: number, down: number): Platform | null {
  for (const q of waterDecks(stage)) {
    if (x < q.x || x > q.x + q.width || q.y < y - 6 || q.y > y + Math.max(down, DECK + 40)) continue;
    const i = stage.openWater!.findIndex((r) => x > r.x0 && x < r.x1);
    // (gray a light falls on is a floor to him while it is lit: waterLight.ts, ENG-W6A)
    if (i >= 0 && swimsGray(stage.openWater![i], stage.openWater!)) { if (piece?.litAt(x)) return q; continue; }
    if (i >= 0 && piece && graySwum(stage.openWater![i], x + (stage.openWater![i].mud?.from === 'right' ? 200 : -200), piece.front(i))) continue;
    return q;
  }
  return null;
}

/** one bot's swim: what he is doing in the water now, and until when */
export class SwimThumb {
  private until = 0;
  private act: 'swim' | 'dive' | 'flick' | 'idle' = 'swim';
  private fresh = false;
  /** for the run's report: leaps, dives and seconds swum */
  readonly did = { leaps: 0, dives: 0, idles: 0, swum: 0 };
  constructor(private readonly r: () => number) {}
  step(p: PlayerState, t: number, dt: number, dir: -1 | 1, stage: GeneratedStage, piece: OpenWaterPiece | null | undefined): Pad | null {
    if (!p.swim?.open) { this.act = 'swim'; this.until = t + 0.6; return null; }
    if (!SWIM_SKILL.on) return {};
    this.did.swum += dt;
    const lit = lightSwim(p, dir, stage.openWater!, stage.platforms, piece); // (ENG-W6A)
    if (lit) { this.act = 'swim'; this.until = t + 0.6; return lit; }
    const i = stage.openWater!.findIndex((r) => p.x > r.x0 && p.x < r.x1), r = stage.openWater![i];
    const mud = !!r?.mud && piece?.front(i) !== undefined;
    const left = r ? (dir > 0 ? r.x1 - p.x : p.x - r.x0) : 0;
    if (t >= this.until) {
      const u = this.r(), [a, b] = SWIM_SKILL.every;
      // (near the far bank, or with the mud behind him, he only swims)
      const play = !mud && left > 380;
      this.act = !play ? 'swim' : u < SWIM_SKILL.dive ? 'dive' : u < SWIM_SKILL.dive + SWIM_SKILL.flick ? 'flick' : u < SWIM_SKILL.dive + SWIM_SKILL.flick + SWIM_SKILL.idle ? 'idle' : 'swim';
      this.until = t + (this.act === 'flick' ? 0.3 : this.act === 'dive' ? 0.4 + this.r() * 0.8 : a + this.r() * (b - a));
      this.fresh = true;
      if (this.act === 'flick') this.did.leaps++;
      if (this.act === 'dive') this.did.dives++;
      if (this.act === 'idle') this.did.idles++;
    }
    const side = dir > 0 ? { right: true } : { left: true };
    const press = this.act === 'flick' && this.fresh;
    this.fresh = false;
    if (this.act === 'idle') return {};
    if (this.act === 'dive') return { ...side, down: true };
    return press ? { ...side, press: true, jump: true } : side;
  }
}
