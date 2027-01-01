/** The satchel keeps the story's great secret (who the General is) until the end: no friend's page, no count and no keepsake's words give it away before 10-10 (MENUS, 1-1-2027) */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { FRIENDS, friendMet, friendsShown } from '../../game/people.ts';
import { FINDS } from '../../game/finds.ts';

const TELLS = /grandfather|grandpa|general|iron-?claw/i;
const upTo = (...done: string[]) => done.map((id) => ({ id, completed: true }));

test('before the end nobody in the friends gives him away: he is not there, not as a shape, not in the number; after it he is', () => {
  const nine = upTo('1-1', '2-1', '3-6', '5-10', '6-6', '6-10', '7-5', '10-9'), before = friendsShown(nine), after = friendsShown([...nine, ...upTo('10-10')]);
  assert.ok(!before.some((f) => f.id === 'grandfather'));
  assert.equal(after.length, before.length + 1);
  assert.ok(friendMet(FRIENDS.find((f) => f.id === 'grandfather')!, upTo('10-10')));
  for (const f of before) assert.doesNotMatch(f.name + f.card, TELLS, f.id);
});
test('what was said over a keepsake at the tea table is read only after it: until then it opens in the reader, whose own words do not tell', () => {
  const src = readFileSync(new URL('./FindsTab.tsx', import.meta.url), 'utf8'), satchel = readFileSync(new URL('../Satchel.tsx', import.meta.url), 'utf8');
  assert.match(src, /\(ended \? setOpen\(f\.id\) : onOpenFind\(f\.id\)\)/);
  assert.match(satchel, /ended=\{levels\.some\(\(l\) => l\.id === '10-10' && l\.completed\)\}/);
  for (const f of FINDS.filter((q) => q.kind === 'keepsake')) for (const pg of f.pages) assert.doesNotMatch(pg.text ?? '', /grandfather|grandpa/i, `${f.id}: ${pg.text}`);
});
