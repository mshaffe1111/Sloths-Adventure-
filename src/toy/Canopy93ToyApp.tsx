/** 9-3's first half in gray as one page (ENG-W9FIRE): python3 tools/testlink/build.py --toy w93 (direct/level93.ts) */
import { LEVEL_93, level93Layout, S93, WORDS_93 } from '../game/direct/level93.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

export const TOY: Toy = { id: LEVEL_93, ways: [['whole', 'Ember Canopy']], lay: (_way, set) => level93Layout(set), line: WORDS_93.description, gone: () => false, here: (x) => x > S93.b1[0] - 60 && x < S93.b2[0] + 200 };
export default function App() { return <ToyPage toy={TOY} />; }
