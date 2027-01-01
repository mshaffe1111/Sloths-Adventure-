/**
 * WHO IS IN A STORY, AND ON WHICH PAGES THEY ARE PAINTED (ENG-W6LEAF, 1-1). Every opening fetched and unpacked the whole cast, 18 files, 7.9 MB, 208 MiB of memory: Pokey, Meeca, Dot and the crowd, whoever was in it. On a poor line Pokey and Dot stood in
 * that queue behind people who were not coming. Here a story is read for its figures, in the order they come on, and storyArt.ts warmStoryCast asks for those pages and no others. storyCast.test.ts draws every story of the game and holds it to this, both ways:
 * nothing is drawn that was not asked for, nothing asked for that is not drawn.
 * (the guardians' levels keep the whole cast on their lists, stageFiles.json: as plain files, fetched while he plays, they are there for every later story, and cost no memory)
 */
import type { SceneActor, StoryPanel, StoryScene } from './story.ts';
import { framesOf } from './storyActors.ts';
import { POKEY, VISEMES, pokeyPage } from './heroStory.ts';
import { MEECA } from './jennifurSprite.ts';
import { dotPage } from './dotSprite.ts';
import { CELS, HEADS } from './storyCels.ts';

/** a page of the three who are in nearly every story by its name (storyHd.ts: `pokey-2`), one of the crowd's by its number (storyCels.ts) */
export type CastPage = string | number;

/** the mood of Pokey and of Meeca where the picture gives them none */
export const REST = { milo: 'idle', daisy: 'happy', daisy_wave: 'scaredwave' } as const;

/** the General's card, one of the crowd's pictures, where a boss of World 10 stands as himself (storyArt.ts) */
export const generalCard = (a?: Pick<SceneActor, 'beaten' | 'angry'>): string => `gn.card_${a?.beaten ? 'fallen' : a?.angry ? 'roar' : 'idle'}`;

const known = new WeakMap<SceneActor, string[]>();
/** the pages Pokey, Meeca or Dot is shown from in one picture, whatever he does in it */
export function onPages(a: SceneActor): string[] {
  let q = known.get(a);
  if (!q) {
    const of = (ch: typeof POKEY, rest: string) => framesOf(ch, a, rest).map(ch.page), all = a.kind === 'milo' ? (a.portrait ? faces(a).map(pokeyPage) : of(POKEY, REST.milo)) : a.kind === 'daisy' || a.kind === 'daisy_wave' ? of(MEECA, REST[a.kind]) : a.kind === 'dot' && !a.floury ? [dotPage(a.dotPose ?? 'hover')] : [];
    known.set(a, (q = [...new Set(all.filter((k) => k !== undefined))]));
  }
  return q;
}
/** his big face: the faces of its timeline, the calm one where that names none; and while he talks a calm face moves its mouth (storyArt.ts drawPortrait) */
function faces(a: SceneActor): string[] {
  const all = a.seq?.length ? a.seq.flatMap((k) => k.frame || 'face_calm') : ['face_calm'];
  return a.mood === 'talk' && all.some((n) => n === 'face_calm' || n === 'face_neutral') ? [...all, ...VISEMES] : all;
}

/** the pages a story shows, each once, in the order it first shows them */
export function castOf(panels: readonly StoryPanel[]): CastPage[] {
  const on = new Set<CastPage>(), cel = (key?: string) => { const c = key === undefined ? undefined : CELS[key]; if (c) on.add(c.a); };
  const see = (s: StoryScene) => {
    if (s.lineup) cel(generalCard());
    for (const a of s.actors) {
      if (a.kind === 'cel') (a.seq ?? []).flatMap((k) => k.frame ?? []).forEach(cel);
      else if (a.kind === 'boss' && a.world === 10) cel(generalCard(a));
      else for (const k of onPages(a)) on.add(k);
    }
  };
  // (`reach`: the picture while he holds one hand out, StoryHold; the head beside a speaker's name is cut from the crowd's pages too, CelHead.tsx)
  for (const p of panels) { see(p.scene); if (p.hold) see(p.hold.reach); cel(HEADS[p.speaker]?.key); }
  return [...on];
}
