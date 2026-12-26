/** ONE BITE AT A TIME as one page (S-1, rounds one and two, gray; W8-PITCH-2): npx vite build -c tools/testlink/vite.thornhedge.config.ts (direct/thornHedgeHarness.ts). Not a word on the screen but his own */
import { HEDGE_TOY, hedgeLayout, type HedgeWay } from '../game/direct/thornHedgeHarness.ts';
import { PIECE_KINDS } from '../game/pieces/index.ts';
import { THORN_HEDGE_PIECE } from '../game/pieces/thornHedgePiece.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

if (!PIECE_KINDS.includes(THORN_HEDGE_PIECE)) PIECE_KINDS.push(THORN_HEDGE_PIECE);
const TOY: Toy = { id: HEDGE_TOY, ways: [['both', 'Rounds one and two'], ['one', 'Round one'], ['two', 'Round two']], lay: (way, setting) => hedgeLayout(setting, way as HedgeWay), line: '', gone: () => true };
export default function App() { return <ToyPage toy={TOY} />; }
