/**
 * storyStage — the story that happens IN a stage (ENG-41A, World 4's mix, 4-1 "Out of the Gorge"): a stage lays a story PANEL at a spot
 * (direct/lay.ts Beat.panels, by id); when he reaches it standing or hanging, and stopping is safe, play holds and the panel shows its
 * lines one at a time (stagePanel.ts is the hold; StagePanel.tsx the card). A panel needs no tap: a tap only hurries the text.
 *
 * These lines are the story's own words AND pictures, kept here and NOWHERE else: each is a story beat written with the story's own
 * language (storyDsl.ts chapter: its plate, its cast and their poses, its music cue), exactly as its chapter had it, so the card shows
 * each line the way the chapter showed it (the lead, 12-12: the story player's own picture, no new painting). A line a stage plays is
 * taken out of its chapter, so no line is ever said twice (storyNoTwice.test.ts holds every chapter, halfway scene, guardian scene and
 * memory against this list). The words are the act card's live lines, moved verbatim (the lead, 12-12: Matt's story review SR-3, SR-12
 * and SR-13 set them; STORY-REWRITE.md is older there): a change is a text edit in one row here.
 *
 * Each panel: 1 to 3 lines.
 */
import { chapter, D, N, P } from './storyDsl.ts';
import type { StoryPanel } from './story.ts';

// ── ACT II · THE COST, climbed (its chapter keeps only the fall and her grip: storyWorlds.ts W4_ACT). The beats as the chapter wrote them ──
const COST = chapter({ name: 'ACT II · THE COST', w: 4, m: 'day', cue: 'dread', i: 0.4, base: { particles: 'sparkles' } }, [
  P('I\'m looking down.', '', { p: { plate: 'gorge', zoom: 1.08, focusX: 0.5, focusY: 0.3 } }),
  D('Don\'t look at the down! Look at the up! The up is nice! Hold on, I\'ve got you, I\'ve got you—', '', { cue: 'chase', i: 0.5, p: { plate: 'gorge', zoom: 1.05, focusX: 0.48, focusY: 0.4 } }),
  P('Dot. Let go. If I fall, I\'m not taking you with me.', '', { cue: 'hush', i: 0.25, p: { plate: 'gorge', zoom: 1.1, focusX: 0.52, focusY: 0.3 } }),
  D('Don\'t you dare say that. Don\'t you dare.', '', { cue: 'sorrow', i: 0.4, p: { plate: 'gorge', zoom: 1.08, focusX: 0.46, focusY: 0.38 } }),
  N('She didn\'t let go. It took Pokey the better part of an hour to climb up, and she held on to that claw the whole way, as if she was the one doing the climbing. At the top she sat down hard.',
    'P:tired@.4 D:dizzy@.64^.5', { cue: 'tender', i: 0.4 }),
  P('That wasn\'t the Prowler. That was the General. He used the Prowler like a hand.', 'P:talk@.3 D@.64^.45', { cue: 'dread', i: 0.4 }),
  D('I know.', 'P:worried@.3 D:sad@.64^.45', { cue: 'hush', i: 0.2 }),
  P('The Prowler said sorry. He was still saying it when the ledge went.', 'P:worried@.3 D@.64^.45', { cue: 'sorrow', i: 0.35 }),
  P('That was a loud horn.', 'P:duck@.3 D@.64^.45', { cue: 'dread', i: 0.35 }),
  D('It was a horn, Pokey. A horn has somebody on the other end. I always listen for which one it is.', 'P:duck@.3 D:perch@.64^.45', { cue: 'tender', i: 0.35 }),
]);

// ── WORLD 4 · the falls (4-2 The Falls; its card keeps only the falls' first line: storyWorlds.ts W4). The beats as the card wrote them ──
const FALLS = chapter({ name: 'WORLD 4 · MIST CASCADES', w: 4, m: 'day', cue: 'journey', i: 0.5, base: { particles: 'sparkles' } }, [
  N('A feather drifted down out of the mist, as long as Pokey\'s whole arm.', 'P:surprised@.3 D@.64^.35'),
  D('That\'s Her Majesty the Sky Sovereign, so please, please be polite. She hates being interrupted in the middle of a dive.', 'P:idle@.3 D@.64^.35 B4~@.82<'),
  P('I\'ll wait till she\'s done.', 'P:happy@.3 D@.64^.35 B4~@.82<'),
  D('She started it this morning. It\'s a very long way down.', '=', { sting: 'laugh' }),
]);

// ── WORLD 4 · not in a hurry (4-3; the lead's words, Matt 12-15 "the story in a box"): straight after Meeca's note on her leaf, where he
//    is safe. No painted plate: World 4's own day scene, as the falls' ──
const BLOOM = chapter({ name: 'WORLD 4 · MIST CASCADES', w: 4, m: 'day', cue: 'tender', i: 0.35, base: { particles: 'sparkles' } }, [
  P('Not in a hurry. I can do that.', 'P:happy@.3 D@.64^.35'),
  D('Pokey, you were BORN for this.', '=', { sting: 'laugh' }),
]);

// ── WORLD 4 · both hands (4-4; the lead's words, Matt 12-15 "the story in a box"): on the soldiers' hung platform, where he is safe. No
//    painted plate: World 4's own scene in its storm mood, with rain (the lead, 12-15 5:26 PM) ──
const HANDS = chapter({ name: 'WORLD 4 · MIST CASCADES', w: 4, m: 'storm', cue: 'tender', i: 0.35, base: { particles: 'rain' } }, [
  P('Hanging IS resting. Every sloth knows that.', 'P:happy@.3 D@.64^.35'),
  D('Then rest fast. The storm won\'t wait.', '='),
]);

// ── WORLD 4 · 4-5 Together: the rest ledge on the soldiers' nets (new lines, the lead's 12-15; Matt 12-15: the story in a box). The World 4
//    day scene the falls panels use (no plate), Dot close by him ──
const TOGETHER = chapter({ name: 'WORLD 4 · MIST CASCADES', w: 4, m: 'day', cue: 'tender', i: 0.35, base: { particles: 'sparkles' } }, [
  P('You untie. I hang on. That\'s teamwork.', 'P:happy@.3 D@.4^.35'),
  D('Mostly I untie. But you hang on beautifully.', 'P:happy@.3 D:perch@.4^.35'),
]);

// ── WORLD 4 · 4-6 Mid-Dive: the rest, a cave behind a fall, safe while she dives (new lines, the lead's 12-17; Matt 12-15: the story in a
//    box). On the World 4 day scene, 'w4-day' (no cave plate exists), Dot close by him ──
const MIDDIVE = chapter({ name: 'WORLD 4 · MIST CASCADES', w: 4, m: 'day', cue: 'tender', i: 0.35, base: { particles: 'sparkles' } }, [
  P('She dives right past us and never even looks.', 'P:idle@.3 D@.4^.35', { p: { plate: 'w4-day' } }),
  D('Good. Small and quiet. That\'s us today.', 'P:happy@.3 D:perch@.4^.35', { p: { plate: 'w4-day' } }),
]);

// ── WORLD 4 · 4-7 Off the Edge: the rest pool between runs, Dot catching up out of breath (the lead's words, 12-19; Matt 12-15: the
//    story in a box). On the World 4 day scene, 'w4-day' (no pool plate exists), Dot close by him ──
const SLIDE = chapter({ name: 'WORLD 4 · MIST CASCADES', w: 4, m: 'day', cue: 'tender', i: 0.35, base: { particles: 'sparkles' } }, [
  D('Pokey, you\'re going FAST.', 'P:idle@.3 D@.4^.35', { p: { plate: 'w4-day' } }),
  P('I\'m not. The mountain is.', 'P:happy@.3 D:perch@.4^.35', { p: { plate: 'w4-day' } }),
]);

// ── WORLD 4 · 4-8 Her Cliff, Floor by Floor: the rest between floors III and IV (new lines, the lead's 12-17; Matt 12-15: the story in a
//    box). On the World 4 day scene, 'w4-day' (no cliff plate exists; the lead's ruling 4), Dot close by him ──
const CLIFF = chapter({ name: 'WORLD 4 · MIST CASCADES', w: 4, m: 'day', cue: 'tender', i: 0.35, base: { particles: 'sparkles' } }, [
  P('Five floors of his lookouts. And we\'re only on three.', 'P:idle@.3 D@.4^.35', { p: { plate: 'w4-day' } }),
  D('Then we\'re over halfway. I\'m counting that as winning.', 'P:happy@.3 D:perch@.4^.35', { p: { plate: 'w4-day' } }),
]);

// ── WORLD 4 · 4-9 Nothing Climbs My Cliffs: the look down near the top of her spire (new lines, the lead's 12-19; Matt 12-15: the story in a
//    box). The bookend of 4-1's first panel (COST: "I'm looking down." on the gorge plate): the same plate, the gorge, the falls, the white ──
const SPIRE_LOOK = chapter({ name: 'WORLD 4 · MIST CASCADES', w: 4, m: 'day', cue: 'tender', i: 0.35, base: { particles: 'sparkles' } }, [
  // (no cast over the plate: the gorge plate is painted with him on the vine and Dot, as 4-1's first panel draws it; a cast drew them twice)
  P('I\'m looking down again.', '', { p: { plate: 'gorge', zoom: 1.08, focusX: 0.5, focusY: 0.3 } }),
  D('Look at the up! The up is nice!', '', { p: { plate: 'gorge', zoom: 1.05, focusX: 0.48, focusY: 0.4 } }),
]);

/** every in-stage story panel, by id (the id a stage lays): its lines, each a story panel the story player can draw */
export const STAGE_PANELS: Readonly<Record<string, readonly StoryPanel[]>> = {
  /** the opening hang, at the vine's knot */
  'cost.hang': COST.slice(0, 2),
  /** the first ledge (he is still over the drop) */
  'cost.ledge': COST.slice(2, 4),
  /** the top: she sits down hard */
  'cost.top': COST.slice(4, 7),
  /** the top, straight after */
  'cost.sorry': COST.slice(7, 8),
  /** the top: the horn */
  'cost.horn': COST.slice(8, 10),
  /** 4-2: where the drifting feather lands (no how-to: the feather shows the way without words, the mix's ruling 7) */
  'falls.feather': FALLS.slice(0, 1),
  /** 4-2: the Sovereign far off down her falls, mid-dive */
  'falls.sovereign': FALLS.slice(1, 4),
  /** 4-3: straight after Meeca's note on her leaf */
  'bloom.hurry': BLOOM,
  /** 4-4: on the soldiers' hung platform, the rest over the white */
  'hands.rest': HANDS,
  /** 4-5: the rest ledge on the soldiers' nets, Dot close */
  'together.rest': TOGETHER.slice(0, 2),
  /** 4-6: the rest in the cave behind a fall, while she dives */
  'dive.rest': MIDDIVE.slice(0, 2),
  /** 4-7: the rest pool between runs, Dot catching up */
  'slide.rest': SLIDE.slice(0, 2),
  /** 4-8: the rest between floors III and IV of her cliff */
  'cliff.rest': CLIFF,
  /** 4-9: the look down near the top of her spire, the bookend of 4-1's first panel */
  'spire.look': SPIRE_LOOK,
};

/** every line any stage panel plays (for the no-line-twice test and the panel check) */
export function stagePanelLines(): StoryPanel[] {
  return Object.values(STAGE_PANELS).flat();
}
