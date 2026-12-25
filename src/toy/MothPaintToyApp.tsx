/** 8-5 "NEXT BRANCH" in its paint as one page (ART-W6): python3 tools/testlink/build.py --toy w85p. The gray one: MothToyApp.tsx. One offended moth at a time (direct/mothHarness.ts) */
import { MOTH_PAINT_TOY, mothPaintLayout, WAY_IN, type MothPart } from '../game/direct/mothHarness.ts';
import { SHUT_SAYS, type MothPiece } from '../game/pieces/mothPiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

/** the first gap's one tip, till a flower has thrown her back up to him (at most 8 words) */
const FLOWER_SAYS = 'Push her onto the light. She comes back!';
const TOY: Toy = { id: MOTH_PAINT_TOY, ways: [['whole', 'The whole toy'], ['stairs', 'The stairs'], ['last', 'The last gap, and the moon'], ['along', 'New: bring her along'], ['light', 'Trial: moths go to light'], ['throw', 'New: he throws the light'], ['way', 'New: the way in']], lay: (way, setting) => mothPaintLayout(way as MothPart, setting), line: (way) => (way === 'way' ? 'Grab on, push off!' : FLOWER_SAYS), lasts: true, dot: [SHUT_SAYS], here: (x, way) => way !== 'way' || x > WAY_IN.out + 60,
  gone: (pieces) => { const f = pieces.find((q) => q.kind === 'moth') as unknown as MothPiece | undefined; return !!f ? f.moths.some((m) => m.spent.some(Boolean)) || f.log.some((l) => l.what === 'over') : pieces.some((q) => q.kind === 'along' || q.kind === 'mothLight') || pieces.some((q) => q.kind === 'mothMeet' && (q as unknown as { log: Array<{ what: string }> }).log.some((l) => l.what === 'push')); } };
/** sideways the first bud stands where the line does: there it goes up to the top edge */
const CSS = '@media (orientation: landscape) { p.ft-line { bottom: auto; top: calc(env(safe-area-inset-top, 0px) + 10px); } }';
export default function App() { return <><ToyPage toy={TOY} /><style>{CSS}</style></>; }
