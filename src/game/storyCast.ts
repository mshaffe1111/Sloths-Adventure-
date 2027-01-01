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
import { dotPage, type DotPose } from './dotSprite.ts';
import { CELS, HEADS } from './storyCels.ts';

/** a page of the three who are in nearly every story by its name (storyHd.ts: `pokey-2`), one of the crowd's by its number (storyCels.ts) */
export type CastPage = string | number;

/** the mood of Pokey and of Meeca where the picture gives them none */
export const REST = { milo: 'idle', daisy: 'happy', daisy_wave: 'scaredwave' } as const;

/** the General's card, one of the crowd's pictures, where a boss of World 10 stands as himself (storyArt.ts) */
export const generalCard = (a?: Pick<SceneActor, 'beaten' | 'angry'>): string => `gn.card_${a?.beaten ? 'fallen' : a?.angry ? 'roar' : 'idle'}`;

/** every frame Pokey, Meeca or Dot may be shown in, in one picture, with the page it is on */
const known = new WeakMap<SceneActor, Array<[frame: string, page: string]>>();
function shownIn(a: SceneActor): Array<[frame: string, page: string]> {
  let q = known.get(a);
  if (!q) {
    const on = (names: string[], page: (n: string) => string | undefined) => names.flatMap((n) => { const k = page(n); return k ? [[n, k] as [string, string]] : []; });
    q = a.kind === 'milo' ? (a.portrait ? on(faces(a), pokeyPage) : on(framesOf(POKEY, a, REST.milo), POKEY.page)) : a.kind === 'daisy' || a.kind === 'daisy_wave' ? on(framesOf(MEECA, a, REST[a.kind]), MEECA.page) : a.kind === 'dot' && !a.floury ? on([a.dotPose ?? 'hover'], (p) => dotPage(p as DotPose)) : [];
    known.set(a, q);
  }
  return q;
}
/** the pages Pokey, Meeca or Dot is shown from in one picture, whatever he does in it */
export const onPages = (a: SceneActor): string[] => [...new Set(shownIn(a).map(([, k]) => k))];
/**
 * While some of them are still on their way (`ready` starts fetching those that are not in): the ONE pose of this picture he holds, from a page that is; undefined: all are in, he does what the picture says; null: none is, he is not there yet.
 * So he comes on with his first page, does not come and go with his poses, and who stood in the last picture is not gone in this one (the lead's sheet, 1-1)
 */
export function holds(a: SceneActor, ready: (page: string) => boolean): string | null | undefined {
  let all = true, one: string | null = null;
  for (const [f, k] of shownIn(a)) if (!ready(k)) all = false; else one ??= f;
  return all ? undefined : one;
}
/** his big face: the faces of its timeline, the calm one where that names none; and while he talks a calm face moves its mouth (storyArt.ts drawPortrait) */
function faces(a: SceneActor): string[] {
  const all = a.seq?.length ? a.seq.flatMap((k) => k.frame || 'face_calm') : ['face_calm'];
  return a.mood === 'talk' && all.some((n) => n === 'face_calm' || n === 'face_neutral') ? [...all, ...VISEMES] : all;
}

/**
 * The pages a story shows, each once, in the order it first shows them: of each picture first ONE page for everybody in it, for with one he stands there (holds), then the others; only who has come on stays: the other pages of Pokey and of Meeca that the story will want come before anybody new does. (On a poor line he stood in the prologue's sixth picture and was
 * gone in the seventh, where he sits another way: the lead's sheet, 1-1)
 */
export function castOf(panels: readonly StoryPanel[]): CastPage[] {
  const all = seenIn(panels), on = new Set<CastPage>();
  for (const p of panels) { for (const k of seenIn([p])) on.add(k); for (const who of ['pokey-', 'meeca-']) if ([...on].some((k) => String(k).startsWith(who))) for (const k of all) if (String(k).startsWith(who)) on.add(k); }
  return [...on];
}
function seenIn(panels: readonly StoryPanel[]): CastPage[] {
  const on = new Set<CastPage>(), cel = (key?: string) => { const c = key === undefined ? undefined : CELS[key]; if (c) on.add(c.a); };
  const see = (s: StoryScene) => {
    const others: string[] = [];
    if (s.lineup) cel(generalCard());
    for (const a of s.actors) {
      if (a.kind === 'cel') (a.seq ?? []).flatMap((k) => k.frame ?? []).forEach(cel);
      else if (a.kind === 'boss' && a.world === 10) cel(generalCard(a));
      else { const [one, ...more] = onPages(a); if (one) on.add(one); others.push(...more); }
    }
    for (const k of others) on.add(k);
  };
  // (`reach`: the picture while he holds one hand out, StoryHold; the head beside a speaker's name is cut from the crowd's pages too, CelHead.tsx)
  for (const p of panels) { see(p.scene); if (p.hold) see(p.hold.reach); cel(HEADS[p.speaker]?.key); }
  return [...on];
}
