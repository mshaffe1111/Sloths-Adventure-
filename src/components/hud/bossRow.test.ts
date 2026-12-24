/** Upright in a boss fight the lives and the boss's name never touch (READ-1's "VENOM3FANG", 2026-12-24): the rectangles, at every phone width. The real page's: tools/qa/bossRow.mjs */
import test from 'node:test';
import assert from 'node:assert/strict';
import { bossNameIn, bossRect, hudGeo, hudMode, LIVES, livesRect, type Insets } from './hudLayout.ts';
import { WORLDS_DATA } from '../../game/worldsData.ts';

const INS: Insets[] = [{ top: 0, right: 0, bottom: 0, left: 0 }, { top: 47, right: 0, bottom: 34, left: 0 }, { top: 24, right: 0, bottom: 24, left: 8 }];
/** how wide a letter of the title is at its smallest (12 px, BossHud.tsx useFitName), measured on the page over the longest name: 145 px for 18 */
const LETTER = 8.1;
test('at every width from 320 to 520 the name starts right of the lives, and there is room for the longest name we have beside the hits left', () => {
  const longest = WORLDS_DATA.map((w) => w.bossName).sort((a, b) => b.length - a.length)[0];
  for (const ins of INS) for (let w = 320; w <= 520; w++) for (const h of [w + 1, 568, 740, 932]) {
    if (hudMode(w, h) !== 'port') continue;
    const l = livesRect(ins), b = bossRect(w, h, ins), name = b.x + bossNameIn(w, h, ins);
    assert.ok(name >= l.x + l.w + 4, `${w} x ${h}: the name at ${name}, the lives to ${l.x + l.w}`);
    const count = b.w < 340 ? 32 : 82;
    assert.ok(b.x + b.w - name - count - 10 >= longest.length * LETTER, `${w} x ${h}: ${Math.round(b.x + b.w - name - count - 10)} px for ${longest}`);
    // (planted: where it began before)
    assert.ok(b.x < l.x + l.w, 'at the bar\'s left end they met');
  }
});
test('sideways nothing moves: the bar is clear of the lives there', () => { for (const [w, h] of [[568, 320], [740, 360], [844, 390], [932, 430]]) assert.equal(bossNameIn(w, h), 0); assert.equal(LIVES.at * hudGeo('port').step, 42); });
