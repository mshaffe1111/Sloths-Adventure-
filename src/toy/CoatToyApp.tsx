/** 9-6 IN GRAY as one page (ENG-W9HEAT): python3 tools/testlink/build.py --toy w96. direct/coatHarness.ts lays it. The one line goes when he has his first coat; that the coat makes a step nobody says */
import { COAT_TOY, COAT_WAYS, coatToyLayout } from '../game/direct/coatHarness.ts';
import type { CoatPiece } from '../game/pieces/coatPiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

export const TOY: Toy = {
  id: COAT_TOY, ways: COAT_WAYS, lay: (way, setting) => coatToyLayout(setting, way), line: 'Ooh, mud!',
  gone: (pieces) => !!(pieces.find((q) => q.kind === 'coat') as unknown as CoatPiece | undefined)?.log.length,
};
export default function App() { return <ToyPage toy={TOY} />; }
