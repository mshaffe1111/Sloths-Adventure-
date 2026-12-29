/** 8-5 "NEXT BRANCH" in gray as one page (ENG-W5F): python3 tools/testlink/build.py --toy w85. One offended moth at a time (direct/mothHarness.ts) */
import { MOTH_TOY, mothLayout, WAY_IN, type MothPart } from '../game/direct/mothHarness.ts';
import type { MothRow } from '../game/moth.ts';
import { SHUT_SAYS, type MothPiece } from '../game/pieces/mothPiece.ts';
import { NET_SAYS } from '../game/pieces/mothQuietPiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

/** the first gap's one tip, till a flower has thrown her back up to him (at most 8 words) */
const FLOWER_SAYS = 'Push her onto the light. She comes back!';
/** one tip where he first meets her, one at the first gap, each till he has done it */
function tells(way: string, x: number, pieces: ReadonlyArray<{ kind: string }>): string {
  const all = pieces.flatMap((q) => (q as unknown as { legs?: Array<{ kind: string }> }).legs ?? [q]), meets = all.find((q) => q.kind === 'mothMeet') as unknown as { row: MothRow } | undefined, gap = all.find((q) => q.kind === 'moth') as unknown as MothPiece | undefined;
  if (meets && x < meets.row.x1) return x > WAY_IN.out + 60 ? 'Grab on, push off!' : '';
  return gap && way !== 'last' && x < gap.moths[0].row.x1 && !gap.moths[0].spent.some(Boolean) && !gap.log.some((l) => l.what === 'over') ? FLOWER_SAYS : '';
}
export const MOTH_PAGE: Toy = { id: MOTH_TOY, ways: [['whole', 'The whole toy'], ['stairs', 'The stairs'], ['last', 'The last gap, and the moon'], ['along', 'New: bring her along'], ['light', 'Trial: moths go to light'], ['throw', 'New: he throws the light'], ['fly', 'New: the light flies away'], ['way', 'New: the way in'], ['quiet', 'New: the quiet place']], lay: (way, setting) => mothLayout(way as MothPart, setting), line: tells, lasts: true, dot: [SHUT_SAYS, NET_SAYS],
  gone: () => false };
/** sideways the first bud stands where the line does: there it goes up to the top edge */
export const MOTH_CSS = '@media (orientation: landscape) { p.ft-line { bottom: auto; top: calc(env(safe-area-inset-top, 0px) + 10px); } }';
export default function App() { return <><ToyPage toy={MOTH_PAGE} /><style>{MOTH_CSS}</style></>; }
