/** WHOEVER SPEAKS, EVERYBODY COMES, as one page (8-9 in gray; ENG-W6BASKET): python3 tools/testlink/build.py --toy w89 (direct/woodVoiceHarness.ts, woodVoice.ts) */
import { WOOD_ALL_TOY, woodAllLayout, woodLastLayout, woodSleepLayout } from '../game/direct/woodVoiceHarness.ts';
import type { WoodVoicePiece } from '../game/pieces/woodVoicePiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

const TOY: Toy = {
  id: WOOD_ALL_TOY,
  ways: [['last', 'The whole wood, to the end'], ['sleep', 'Without the last stretch'], ['all', 'And without the sleeper']],
  lay: (way, setting) => (way === 'last' ? woodLastLayout : way === 'sleep' ? woodSleepLayout : woodAllLayout)(setting),
  line: 'Tap to call. They come to where you called.',
  gone: (pieces) => { const f = pieces.find((q) => q.kind === 'woodVoice') as unknown as WoodVoicePiece | undefined; return !!f?.log.some((e) => e.what === 'call'); },
};
export default function App() { return <ToyPage toy={TOY} />; }
