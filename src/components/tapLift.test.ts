/** A BUTTON OVER THE GAME HEARS THE FINGER (tapLift.ts, ENG-W6MUD): once for one tap, only a finger that came down on it, and no click on what opens under it. In the running game: tools/testlink/padreal.mjs --taps */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SAME_TAP, TapLift } from './tapLift.ts';

test('down on it and up on it is one tap, whatever else lies on the glass; the click that may follow is the same tap', () => {
  const q = new TapLift();
  q.down(3); assert.ok(q.up(3, true, 1000));
  assert.ok(!q.click(1001) && !q.click(1000 + SAME_TAP)); assert.ok(!q.up(3, true, 1010), 'its lift is told twice');
  assert.ok(q.click(1000 + SAME_TAP + 1), 'a mouse, a key, a screen reader');
  assert.ok(new TapLift().click(0), 'the very first click');
});
test('a slide that only ends over it, one that left it, a second finger and one the phone took away do nothing', () => {
  const q = new TapLift();
  assert.ok(!q.up(1, true, 0), 'it came down elsewhere');
  q.down(1); assert.ok(!q.up(1, false, 10)); assert.ok(q.click(20), 'and no click is eaten for it');
  q.down(1); q.down(2); assert.ok(!q.up(2, true, 30)); assert.ok(q.up(1, true, 40));
  q.down(1); q.cancel(); assert.ok(!q.up(1, true, 2000)); q.down(4); assert.ok(q.up(4, true, 2010));
});
test('the pause leaf, Skip tips and the two answers to her offer are such buttons, and none of them hears a bare click', () => {
  const src = (f: string) => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
  const H = src('./hud/VineHud.tsx'), D = src('./dot/DotGuide.tsx'), O = src('./HelpOffer.tsx');
  assert.equal(H.split('{...menuTap}').length, 3); assert.ok(!H.includes('onClick={onMenu}'));
  assert.ok(D.includes('{...skipLift}') && D.includes('onTouchStartCapture={skipLift.onTouchStart}') && D.includes('skipLift.onTouchEnd(e)') && !D.includes('onClick={onSkip}'));
  assert.ok(O.includes('{...yes}') && O.includes('{...no}') && !/ho-btn[^>]*onClick/.test(O));
  // (no click is to follow the lift: it would fall on the page that has just opened)
  assert.match(src('./tapLift.ts'), /if \(e\.cancelable\) e\.preventDefault\(\);/);
});
