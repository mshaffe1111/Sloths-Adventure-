/** WHOEVER SPEAKS, EVERYBODY COMES, as one page (8-9 in gray; ENG-W6BASKET): python3 tools/testlink/build.py --toy w89 (direct/woodVoiceHarness.ts, woodVoice.ts) */
import { WOOD_ALL_TOY, woodAllLayout, woodSleepLayout } from '../game/direct/woodVoiceHarness.ts';
import type { WoodVoicePiece } from '../game/pieces/woodVoicePiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const TOY: Toy = {
  id: WOOD_ALL_TOY,
  ways: [['all', 'The whole wood, three little ones'], ['sleep', 'And one who sleeps']],
  lay: (way, setting) => (way === 'sleep' ? woodSleepLayout : woodAllLayout)(setting),
  line: 'Tap to call. They come to where you called.',
  gone: (pieces) => { const f = pieces.find((q) => q.kind === 'woodVoice') as unknown as WoodVoicePiece | undefined; return !!f?.log.some((e) => e.what === 'call'); },
};
export default function App() { return <ToyPage toy={TOY} />; }
