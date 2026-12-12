/**
 * "See first, then go" (ENG-38A P7, the lead's ruling 12-11; puzzlePlay.ts camFocus / beadFocus, engine.ts updateCamera): in a bead room,
 * while the glow-bead is out of his hands the view leans to it, so where it landed, the ledge its light shows, and Pokey are on screen
 * together, upright 390x844 and sideways 844x390; once he holds it the room lets go and the view follows him as anywhere.
 * The throws are the bots' own: every toss and throw the first-timer (kid and child) made on the bead hall (direct/beadHarness.ts, 3-83),
 * Normal and Easy (FTRun.beadThrows), each flown again on an engine with the game's camera at each phone size.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import './headlessDom.ts';
import { GameEngine } from './engine.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { setDifficulty } from './difficulty.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { BEAD_TOY, beadToyLayout } from './direct/beadHarness.ts';
import { firstTimer, FT_CHILD, FT_CHILD_EASY, FT_KID } from '../../tools/inspect/firsttimer.ts';

type Setting = 'easy' | 'normal';
type It = { variant: string; mode: string; x: number; y: number; plat: number };
type Room = { items: It[]; ledges: Array<{ plat: { id: number; x: number; y: number; width: number } }> };
type Eng = {
  kit: { rooms: Room[]; held: { room: number; item: number } | null };
  camera: { x: number; y: number; viewportWidth: number; viewportHeight: number };
  player: { x: number; y: number; facing: 1 | -1 };
  updateCamera: () => void; viewCssW: number; viewCssH: number; introT: number; applyZoom(): void; stop(): void;
};
const PHONES: Array<[number, number]> = [[390, 844], [844, 390]];
const SETTINGS: Setting[] = ['normal', 'easy'];
const layouts = { id: BEAD_TOY, layouts: [{ normal: beadToyLayout('normal'), easy: beadToyLayout('easy') }] };

/** the bots' throws on the hall, per setting (each distinct spot once) */
function botThrows(setting: Setting) {
  DIRECT_LEVELS[BEAD_TOY] = layouts;
  try {
    return withFixtureConfig(threadFixtureLevel(BEAD_TOY), () => {
      const seen = new Map<string, { x: number; y: number; kind: 'up' | 'fwd'; facing: -1 | 1 }>();
      for (const who of setting === 'easy' ? [{ ...FT_KID, setting: 'easy' as const }, FT_CHILD_EASY] : [{ ...FT_KID, setting: 'normal' as const }, FT_CHILD]) {
        const r = firstTimer(BEAD_TOY, 1, who, { cap: 1200, dotSetting: true });
        for (const t of r.beadThrows ?? []) seen.set(`${Math.round(t.x / 4)} ${t.y} ${t.kind} ${t.facing}`, t);
      }
      return [...seen.values()];
    });
  } finally {
    delete DIRECT_LEVELS[BEAD_TOY];
  }
}

for (const setting of SETTINGS) {
  test(`P7 ${setting}: for every throw the bots make on the bead hall, the landed bead, the ledge it lit and Pokey are in view, upright and sideways`, () => {
    const throws = botThrows(setting);
    assert.ok(throws.length >= 5, `the bots threw (${throws.length})`);
    setDifficulty(setting);
    DIRECT_LEVELS[BEAD_TOY] = layouts;
    try {
      let checked = 0;
      for (const [w, h] of PHONES) for (const t of throws) {
        const r = withFixtureConfig(threadFixtureLevel(BEAD_TOY), () => new RealPlay(BEAD_TOY, 1));
        const e = r.e as unknown as Eng;
        e.updateCamera = (GameEngine.prototype as unknown as Record<string, () => void>).updateCamera.bind(e);
        e.viewCssW = w;
        e.viewCssH = h;
        e.introT = 99;
        e.applyZoom();
        try {
          const ri = e.kit.rooms.findIndex((q) => q.items.some((i) => i.variant === 'bead'));
          const room = e.kit.rooms[ri];
          const ii = room.items.findIndex((i) => i.variant === 'bead');
          const bead = room.items[ii];
          // (as the bot had it: the bead lying at his feet where he picks it up, its light showing the ledge he stands on, then in his hands)
          const under = (e as unknown as { platforms: Array<{ id: number; x: number; y: number; width: number }> }).platforms
            .find((q) => q.x <= t.x && q.x + q.width >= t.x && Math.abs(q.y - t.y) < 1)!;
          Object.assign(bead, { mode: 'rest', plat: under.id, x: t.x + t.facing * 20, y: t.y });
          for (let i = 0; i < 4; i++) r.frame();
          r.stand(t.x, t.y);
          e.player.facing = t.facing;
          for (let i = 0; i < 4; i++) r.frame();
          bead.mode = 'held';
          e.kit.held = { room: ri, item: ii };
          for (let i = 0; i < 75; i++) r.frame();
          r.frame(t.kind === 'up' ? { press: true } : { kick: t.facing });
          let n = 0;
          for (; n < 90 && bead.mode !== 'rest'; n++) r.frame();
          for (let i = 0; i < 45; i++) r.frame();
          const c = e.camera;
          const v = { x0: c.x, x1: c.x + c.viewportWidth, y0: c.y, y1: c.y + c.viewportHeight };
          const where = `${w}x${h} ${t.kind} from ${Math.round(t.x)},${t.y}: bead ${bead.mode} at ${Math.round(bead.x)},${Math.round(bead.y)}; view ${Math.round(v.x0)}..${Math.round(v.x1)} x ${Math.round(v.y0)}..${Math.round(v.y1)}`;
          assert.equal(bead.mode, 'rest', `${where}: it landed`);
          const inView = (x0: number, x1: number, y0: number, y1: number) => x0 >= v.x0 && x1 <= v.x1 && y0 >= v.y0 && y1 <= v.y1;
          assert.ok(inView(bead.x - 14, bead.x + 14, bead.y - 26, bead.y + 2), `${where}: the landed bead is in view`);
          const ld = room.ledges.find((l) => l.plat.id === bead.plat);
          if (ld) assert.ok(inView(ld.plat.x, ld.plat.x + ld.plat.width, ld.plat.y - 4, ld.plat.y + 22), `${where}: the whole ledge it lit is in view`);
          const p = e.player;
          assert.ok(inView(p.x - 22, p.x + 22, p.y - 80, p.y), `${where}: and Pokey`);
          checked++;
        } finally {
          e.stop();
        }
      }
      assert.equal(checked, throws.length * PHONES.length);
    } finally {
      delete DIRECT_LEVELS[BEAD_TOY];
      setDifficulty('normal');
    }
  });
}
