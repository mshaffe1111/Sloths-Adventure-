/** 8-5 "NEXT BRANCH" as one page (ART-W6; ENG-W5F): python3 tools/testlink/build.py --toy w85p. First the level as it stands in the game, from the wood to the door, its petals and tips with it (direct/level85.ts); then its parts, as the gray page has them (MothToyApp.tsx) */
import { GRAB_85, level85Layout, LIGHT_85 } from '../game/direct/level85.ts';
import { MOTH_PAINT_TOY, mothPaintLayout, type MothPart } from '../game/direct/mothHarness.ts';
import { MOTH_CSS, MOTH_PAGE } from './MothToyApp.tsx';
import { ToyPage } from './ToyPage.tsx';

export default function App() { return <><ToyPage toy={{ ...MOTH_PAGE, id: MOTH_PAINT_TOY, ways: MOTH_PAGE.ways.map(([k, name]) => [k, k === 'whole' ? 'Next Branch' : name]), dot: [...(MOTH_PAGE.dot ?? []), GRAB_85, LIGHT_85], lay: (way, setting) => (way === 'whole' ? level85Layout(setting) : mothPaintLayout(way as MothPart, setting)) }} /><style>{MOTH_CSS}</style></>; }
