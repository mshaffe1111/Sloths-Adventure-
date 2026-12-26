/** 8-9 IN PAINT, the gray hour, as one page (ENG-W6BASKET): python3 tools/testlink/build.py --toy w89p. The same wood as w89, whole (direct/woodVoiceHarness.ts woodPaintLayout) */
import { WOOD_PAINT_TOY, woodPaintLayout } from '../game/direct/woodVoiceHarness.ts';
import type { WoodVoicePiece } from '../game/pieces/woodVoicePiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const TOY: Toy = {
  id: WOOD_PAINT_TOY,
  ways: [['full', 'The whole wood']],
  lay: (_way, setting) => woodPaintLayout(setting),
  line: 'Tap to call. They come to him.',
  /* (one line at a time: hers goes before the page's) */ here: (_x, _way, pieces) => !(pieces.find((q) => q.kind === 'woodVoice') as unknown as WoodVoicePiece | undefined)?.talks,
  last: 1800,
  gone: (pieces) => { const f = pieces.find((q) => q.kind === 'woodVoice') as unknown as WoodVoicePiece | undefined; return !!f?.log.some((e) => e.what === 'call'); },
};
export default function App() { return <ToyPage toy={TOY} />; }
