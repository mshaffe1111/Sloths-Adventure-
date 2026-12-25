/** ALL OF 8-4 on one page (DIRECT-68): python3 tools/testlink/build.py --toy w84level (direct/homeFlowersHarness.ts, 'level'; reference/design/v2/w8-4-level.md) */
import React from 'react';
import { HOME_TOY, homeFlowersLayout, type HomeWay } from '../game/direct/homeFlowersHarness.ts';
import { HomeSky } from './HomeSky.tsx';
import { ToyPage, type Toy } from './ToyPage.tsx';

const TOY: Toy = { id: HOME_TOY, ways: [['level', 'The whole level']], lay: (way) => homeFlowersLayout(way as HomeWay), line: '', here: () => false, gone: () => true };
/** what he goes out for stands so long (s), and goes when Dot speaks; what she says here is what she says in the game (homeWords.ts), in one line at the foot of the page */
const GOAL = 4;
interface Inside { callbacks: { onGuide?: (text: string, pad?: unknown, off?: unknown) => unknown } }
function Words() {
  const [line, setLine] = React.useState('');
  React.useEffect(() => {
    let raf = 0, mine: Inside | null = null, till = 0;
    const look = () => {
      raf = requestAnimationFrame(look);
      const e = (window as unknown as { __toy?: { engine(): Inside | null } }).__toy?.engine();
      if (e && e !== mine) {
        mine = e; setLine('Take the lights home to bed.'); till = performance.now() + GOAL * 1000;
        e.callbacks.onGuide = (text, _pad, off) => { if (off || !text) return; till = performance.now() + 1200 + text.length * 60; setLine(text); };
      }
      if (till && performance.now() > till) { till = 0; setLine(''); }
    };
    look();
    return () => cancelAnimationFrame(raf);
  }, []);
  return line ? <p className="ft-line" style={{ color: "#26262b", font: "600 15px/1.3 'Outfit', sans-serif" }}>{line}</p> : null;
}
export default function App() { return <HomeSky><ToyPage toy={TOY} /><div className="ft-words"><Words /></div></HomeSky>; }
