/** THE SMALL BOARD OF A SECOND TRY (GoalCard.tsx; the lead, 12-31): nothing stands before its line, so it begins with a capital, whatever the level's own words begin with; on the first try's card "This stage:" stands before it, and the words stay as written. */
import '../../game/headlessDom.ts';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { everyLevel } from '../../game/everyLevel.ts';
import { forgetGoalCards, GoalCard } from './GoalCard.tsx';
import { goalInfo, standsAlone } from './goalInfo.ts';

const levels = everyLevel().map((l) => ({ l, info: goalInfo(l) })).filter((q) => q.info.line && q.info.kind !== 'none');
/** the big words of the card as it is really drawn, on a first try or a later one */
const drawn = (l: (typeof levels)[number]['l'], info: (typeof levels)[number]['info'], again: boolean): string => {
  forgetGoalCards(again ? [l.id] : []);
  const html = renderToStaticMarkup(React.createElement(GoalCard, { stageId: l.id, label: l.id, info, target: l.targetCount, lane: { x: 0, y: 0, w: 390, h: 200 } as never, mode: 'port', counter: { current: null } }));
  assert.equal(/vh-card quick/.test(html), again, l.id); assert.equal(html.includes('This stage:</span>'), !again, l.id);
  return html.match(/class="vh-card-big">([^<]*)</)![1].replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
};
test('on the board of a second try every goal in words begins with a capital, and is the level\'s own words otherwise; on the first try\'s card they stand as they are written', () => {
  const inWords = levels.filter((q) => q.info.kind !== 'count'); let small = 0; assert.ok(inWords.length > 60 && levels.length > inWords.length);
  for (const { l, info } of inWords) {
    const own = info.line.replace(/^This stage:\s*/, ''), again = drawn(l, info, true); if (/^[a-z]/.test(own)) small++;
    assert.match(again, /^[^a-z]/, `${l.id}: "${again}"`); assert.equal(again.slice(1), own.slice(1), l.id); assert.equal(drawn(l, info, false), own, l.id);
  }
  assert.ok(small > 20, `${small} goals are written small: it looked at nothing`); forgetGoalCards();
});
test('a goal that is a number stays one', () => {
  const { l, info } = levels.find((q) => q.info.kind === 'count')!; assert.equal(drawn(l, info, true), `0/${l.targetCount}`); forgetGoalCards(); assert.equal(standsAlone('"M." is here'), '"M." is here'); assert.equal(standsAlone(''), '');
});
