// The NEW SKILL! card's heading (ENG-W4 job 1c, the lead 12-14: DIRECT-41's first 4-1 stills showed "NEW SKILL!" overlapping its ribbon).
// Cause: SkillLearned.tsx drew its own old SVG ribbon beside an h2 inside .clr-ribbon, whose CSS now lays only the carved-log plaque
// (ClrParts.tsx ClrRibbon; index.css .clr-ribbon is a flex row): the SVG banner and the words sat side by side and ran over each other,
// upright and sideways. The rule: a result card's ribbon is the one ClrRibbon, a single carved-log h2 holding the words and nothing else
// drawn beside it. RED on the old card (an <svg> and a bare h2 in the ribbon), GREEN on ClrRibbon.
import test from 'node:test';
import assert from 'node:assert/strict';
import '../game/headlessDom.ts';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { SkillLearned } from './SkillLearned.tsx';
import { ClrRibbon } from './ClrParts.tsx';
import { SKILLS } from '../game/skills.ts';

/** the inner markup of the card's .clr-ribbon (the ribbon holds no nested div, so its first closing div ends it) */
const ribbonOf = (html: string): string => {
  const m = html.match(/<div class="clr-ribbon[^"]*">([\s\S]*?)<\/div>/);
  assert.ok(m, 'the card has a .clr-ribbon');
  return m![1];
};

test('every skill card heads with the result cards\' one ribbon, ClrRibbon: a single carved-log h2, nothing drawn beside it', () => {
  const plaque = ribbonOf(renderToStaticMarkup(React.createElement(ClrRibbon, { title: 'NEW SKILL!' })));
  for (const skill of SKILLS) {
    const inner = ribbonOf(renderToStaticMarkup(React.createElement(SkillLearned, { skill, onContinue: () => {} })));
    assert.ok(!/<svg/.test(inner), `${skill.id}: no SVG banner beside the words in the ribbon: ${inner.slice(0, 160)}`);
    assert.equal(inner, plaque, `${skill.id}: the ribbon is ClrRibbon's plaque, word for word`);
  }
});

test('the words stay "NEW SKILL!"', () => {
  for (const skill of SKILLS) {
    const inner = ribbonOf(renderToStaticMarkup(React.createElement(SkillLearned, { skill, onContinue: () => {} })));
    assert.equal(inner.replace(/<[^>]+>/g, ''), 'NEW SKILL!');
  }
});
