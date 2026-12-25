/** ALL OF 8-4 on one page (DIRECT-68): python3 tools/testlink/build.py --toy w84level (direct/homeFlowersHarness.ts, 'level'; reference/design/v2/w8-4-level.md) */
import React from 'react';
import { HOME_TOY, homeFlowersLayout, type HomeWay } from '../game/direct/homeFlowersHarness.ts';
import type { HomeFlowersPiece } from '../game/pieces/homeFlowersPiece.ts';
import { HomeSky } from './HomeSky.tsx';
import { ToyPage, type Toy } from './ToyPage.tsx';

const TOY: Toy = { id: HOME_TOY, ways: [['level', 'The whole level']], lay: (way) => homeFlowersLayout(way as HomeWay), line: '', here: () => false, gone: () => true };
/** its two lines: what he goes out for, by the gate; and the one tip, till he has been in a flower */
function Words() {
  const [line, setLine] = React.useState('');
  React.useEffect(() => {
    let raf = 0;
    const look = () => {
      raf = requestAnimationFrame(look);
      const e = (window as unknown as { __toy?: { engine(): { player: { x: number }; pieces: Array<{ kind: string }> } | null } }).__toy?.engine(), h = e?.pieces?.find((q) => q.kind === 'homeFlowers') as unknown as HomeFlowersPiece | undefined;
      if (!e || !h) return;
      const first = h.rows[0].flowers[0], near = Math.abs(e.player.x - first.x);
      setLine(h.row !== h.rows[0] || h.log.some((q) => q.what === 'wakes') ? '' : near < 420 ? 'Hop into a flower.' : 'Take the lights home to bed.');
    };
    look();
    return () => cancelAnimationFrame(raf);
  }, []);
  return line ? <p className="ft-line" style={{ color: "#26262b", font: "600 15px/1.3 'Outfit', sans-serif" }}>{line}</p> : null;
}
export default function App() { return <HomeSky><ToyPage toy={TOY} /><div className="ft-words"><Words /></div></HomeSky>; }
