/** 8-5 "NEXT BRANCH" in its paint as one page (ART-W6; ENG-W5F): python3 tools/testlink/build.py --toy w85p. All as the gray one (MothToyApp.tsx) but its number and its layouts */
import { MOTH_PAINT_TOY, mothPaintLayout, type MothPart } from '../game/direct/mothHarness.ts';
import { MOTH_CSS, MOTH_PAGE } from './MothToyApp.tsx';
import { ToyPage } from './ToyPage.tsx';

export default function App() { return <><ToyPage toy={{ ...MOTH_PAGE, id: MOTH_PAINT_TOY, lay: (way, setting) => mothPaintLayout(way as MothPart, setting) }} /><style>{MOTH_CSS}</style></>; }
