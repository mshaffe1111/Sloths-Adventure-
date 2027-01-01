/**
 * HOW A STORY OPENS ON A POOR LINE (the lead, 1-1: "the painting first of all, alone"; ENG-W6LEAF). Everything a story wanted was asked for at once, and over HTTP/2 all that is asked for at once shares the line: the painting, the cast, the next paintings, the score and a hundred
 * single notes of the orchestra came in together, and for eleven seconds the picture was dark. Now one after the other: the painting of the picture he sees; then whoever stands in it and in the next one (the prologue's first speaker is in its second); then the music, and the rest. On a good line that is over in a moment.
 */
import { holdLine } from '../audio/line.ts';
import { putOff } from './atlasLoader.ts';
import { plateUrl } from './plates.ts';
import { celReady, CEL_ATLAS_URLS } from './storyCels.ts';
import { hdReady, hdUrl } from './storyHd.ts';
import { castOf, type CastPage } from './storyCast.ts';
import { paintingIn, peopleWait } from './storyArt.ts';
import type { StoryPanel } from './story.ts';

/** so long (ms) the painting has the line for itself, and so long in all the music waits: what has not come by then shares it with the others */
export const OPENING = { alone: 6000, quiet: 15000, look: 50 };

const urlOf = (c: CastPage): string | undefined => (typeof c === 'number' ? CEL_ATLAS_URLS[c] : hdUrl(c));
/** the files the first two pictures of a story are made of, the first one's painting first, by name: a new player's prologue is fetched behind the title (App.tsx, nextFiles.ts) */
export function openingFiles(two: readonly StoryPanel[]): string[] {
  return [...new Set([two[0]?.scene.plate && plateUrl(two[0].scene.plate), ...castOf(two).map(urlOf)])].flatMap((u) => (u && !u.startsWith('data:') ? [u.slice(u.lastIndexOf('/') + 1)] : []));
}

/** the same story, handed in as a new list: the page makes one at every redraw (App.tsx talkAfter, bossPanels...), and the talk after 9-10 opened twice, 0.3 s apart, each time dropping what was on its way (ENG-STEPFOOT, 1-1) */
export const sameStory = (a: readonly StoryPanel[], b: readonly StoryPanel[]): boolean => a === b || (a.length === b.length && a.every((p, i) => p === b[i] || (p.text === b[i].text && p.speaker === b[i].speaker && p.chapter === b[i].chapter)));

/** a story opens on the first of `two` pictures (the next one with it, if there is one), as it is drawn on this screen (its plate given: plateData.ts withWorldPlate). `then` asks for everything else; what this gives back ends it (the story has closed) */
export function openStory(two: readonly StoryPanel[], then: () => void): () => void {
  const first = two[0], from = Date.now(), cast = castOf(two); let asked = false, on = true;
  const line = holdLine(OPENING.quiet), timer = setInterval(() => look(), OPENING.look);
  const end = () => { if (!on) return; on = false; clearInterval(timer); peopleWait(false); line(); };
  const look = () => {
    if (!asked && (paintingIn(first.scene) || Date.now() - from > OPENING.alone)) { asked = true; peopleWait(false); then(); }
    if (asked && cast.map((c) => (typeof c === 'number' ? celReady(c) : hdReady([c]))).every(Boolean)) end();
  };
  // (what the screen before it still wants steps back: 17 sheets of the How to Play book went before the prologue's painting)
  const mine = new Set(cast.map(urlOf)); putOff((u) => !mine.has(u));
  peopleWait(true); look();
  if (on) setTimeout(() => { if (on) look(); end(); }, OPENING.quiet); // (the last look first: a phone put away and taken out again has run out of time before its first one, and the rest was asked for by nobody)
  return end;
}
