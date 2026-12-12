// 3-9's pup carried down to its mum (ENG-39B B2; puzzleKit.ts ITEM.pup and trader.keep, direct/lay.ts Beat.gives): the pup lies on the
// raised bank past her lane (toy 3-79); he picks it up, carries it down (his hands full: a jump press throws, so none is pressed), gives it
// at her spot (a tap); the want's trader is done for good: a room reset never undoes it, the pup never comes back. Here without her body
// (her want stripped: the want kit's runner is what holds her while he carries; with her, helpBots.ts).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { setDifficulty } from './difficulty.ts';
import { RealPlay, withFixtureConfig } from './realPlay.ts';
import { DIRECT_LEVELS } from './direct/registry.ts';
import { threadFixtureLevel } from './threadFixtureStage.ts';
import { PANGOLIN_ROW, PANGOLIN_TOY, pangolinToyLayout } from './direct/pangolinHarness.ts';
import type { DirectLayout } from './direct/lay.ts';
import { layDirect } from './direct/lay.ts';
import { ITEM, KIT } from './puzzleKit.ts';

type Room = { items: Array<{ variant: string; mode: string; x: number; taken?: boolean }>; traders: Array<{ spec: { id: string; keep?: true }; x: number; y: number; done: boolean }> };
type Kit = { rooms: Room[]; heldThing(): { variant: string } | null; traded(id: string): boolean; moveTrader(id: string, x: number, y: number): void };

for (const setting of ['normal', 'easy'] as const) {
  test(`he carries the pup down and gives it at her spot; the trade is kept through a room reset (${setting})`, () => {
    setDifficulty(setting);
    // (the toy without her want: the kit's carry, or the engine's lip, alone; her rolls are pangolinLane.test.ts's and helpBots.ts's)
    const noMum = (L: DirectLayout): DirectLayout => ({ ...L, beats: L.beats.map(({ wants: _w, ...b }) => b) });
    DIRECT_LEVELS[PANGOLIN_TOY] = { id: PANGOLIN_TOY, layouts: [{ normal: noMum(pangolinToyLayout('normal')), easy: noMum(pangolinToyLayout('easy')) }] };
    const r = withFixtureConfig(threadFixtureLevel(PANGOLIN_TOY), () => new RealPlay(PANGOLIN_TOY, 1));
    const e = r.e as unknown as { player: { x: number; y: number; grounded: boolean }; kit: Kit };
    const p = e.player, kit = e.kit;
    const room = kit.rooms.find((q) => q.traders.some((t) => t.spec.keep))!;
    const pup = room.items[0], mum = room.traders[0];
    assert.equal(pup.variant, 'pup');
    assert.equal(mum.spec.id, 'mum');
    assert.equal(kit.traded('mum'), false);
    for (let i = 0; i < 30 * 30 && !(p.grounded && p.y === PANGOLIN_ROW.bank.y && p.x >= PANGOLIN_ROW.pup - 10); i++) {
      r.frame(p.x > PANGOLIN_ROW.bank.x - 60 && p.x < PANGOLIN_ROW.bank.x && p.grounded ? { right: true, press: true, jump: true } : { right: true, jump: !p.grounded });
    }
    for (let i = 0; i < 15; i++) r.frame();
    r.frame({ punch: true });
    for (let i = 0; i < 10; i++) r.frame();
    assert.equal(kit.heldThing()?.variant, 'pup', 'picked up');
    // (a tap away from her sets it down, not a trade; picked up again)
    for (let i = 0; i < 30 * 20 && p.x > mum.x + KIT.tradeReach - 30; i++) r.frame({ left: true });
    assert.equal(kit.heldThing()?.variant, 'pup', 'carried all the way down to her spot');
    for (let i = 0; i < 10; i++) r.frame();
    r.frame({ punch: true });
    for (let i = 0; i < 10; i++) r.frame();
    assert.ok(kit.traded('mum'), 'given: her want is met');
    assert.equal(kit.heldThing(), null);
    assert.ok(pup.taken && pup.mode === 'gone');
    // (a room reset, as the reset stone or the stuck help does it: the kept trade stays, the pup does not come back to the bank)
    (kit as unknown as { resetRoom(room: Room, h: unknown): void }).resetRoom(room, { sfx() {}, float() {}, player: p });
    assert.ok(kit.traded('mum') && mum.done, 'a reset never undoes it');
    assert.equal(pup.mode, 'gone');
    // (her trader moves with her body: the trade reach is from where she is)
    kit.moveTrader('mum', 2400, PANGOLIN_ROW.floor);
    assert.equal(mum.x, 2400);
  });
}

test('a trader not kept (World 4\'s capuchin) is still reset as before; the pup is a small carryable', () => {
  assert.ok(ITEM.pup.r * 2 <= 89 * 0.3, 'about a quarter of Pokey across');
  const L = pangolinToyLayout('normal');
  const st = layDirect(threadFixtureLevel(PANGOLIN_TOY), L, 'normal') as { kit?: { rooms: Array<{ pieces: Array<{ kind: string; keep?: true; id: string }> }> } };
  const trader = st.kit!.rooms.flatMap((q) => q.pieces).find((q) => q.kind === 'trader')!;
  assert.equal(trader.keep, true);
  assert.equal(trader.id, 'mum');
  // (the builder's check: the pup off any floor throws)
  const bad = { ...L, beats: L.beats.map((b) => (b.gives ? { ...b, gives: [{ ...b.gives[0], at: { x: PANGOLIN_ROW.pup, floor: 300 } }] } : b)) };
  assert.throws(() => layDirect(threadFixtureLevel(PANGOLIN_TOY), bad, 'normal'), /the pup carried to 'mum'.*no floor/);
});
