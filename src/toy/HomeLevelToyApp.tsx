/** ALL OF 8-4 on one page (DIRECT-68): python3 tools/testlink/build.py --toy w84level (direct/homeFlowersHarness.ts, 'level'; reference/design/v2/w8-4-level.md) */
import React from 'react';
import { HOME_TOY, homeFlowersLayout, type HomeWay } from '../game/direct/homeFlowersHarness.ts';
import type { HomeFlowersPiece } from '../game/pieces/homeFlowersPiece.ts';
import { HomeSky } from './HomeSky.tsx';
import { ToyPage, type Toy } from './ToyPage.tsx';

const TOY: Toy = { id: HOME_TOY, ways: [['level', 'The whole level']], lay: (way) => homeFlowersLayout(way as HomeWay), line: '', here: () => false, gone: () => true };
/** what he goes out for stands so long (s), and no line beside Dot's own (the lead, 12-25) */
const GOAL = 4;
/** its lines: what he goes out for, by the gate; the one tip, till he has been in a flower; and where to, at the three places a stranger stood still (READ-2, 12-25) */
function Words() {
  const [line, setLine] = React.useState('');
  React.useEffect(() => {
    let raf = 0, goal = 0, then = 0, hop = false;
    const look = (now = 0) => {
      raf = requestAnimationFrame(look);
      const dt = Math.min(0.1, (now - then) / 1000); then = now;
      const e = (window as unknown as { __toy?: { engine(): { player: { x: number; y: number; grounded: boolean }; pieces: Array<{ kind: string }> } | null } }).__toy?.engine(), h = e?.pieces?.find((q) => q.kind === 'homeFlowers') as unknown as HomeFlowersPiece | undefined;
      if (!e || !h) return;
      const p = e.player, [end, road] = h.rows, [a, b] = h.runs, first = end.flowers[0], near = (x: number, d: number) => Math.abs(p.x - x) < d;
      // (not before the open one itself is over him, READ-2: a shut gray one was, and he tried it)
      hop = near(first.x, hop ? 420 : 130); const woke = Number.isNaN(a.firstT), stands = a.lift < 0 && p.grounded;
      goal = h.speaks ? GOAL : goal + dt;
      setLine(h.speaks ? '' : h.row === end
        ? a.phase === 'home' ? (woke && near(end.bed.x, 420) && stands ? 'Home again! The flowers will carry you.' : near(end.door.x, 330) && stands ? 'Not yet! On past the gate.' : '') : h.log.some((q) => q.what === 'wakes') ? '' : hop ? 'Hop into a flower.' : goal < GOAL ? 'Take the lights home to bed.' : ''
        // (home again and the door still shut: where to, in one line; and at the great tree's foot, that it is climbed. READ-2, 12-25)
        : b.phase === 'before' || (b.phase === 'out' && near(road.door.x, 420)) ? 'Not yet! On past the gate.' : b.phase === 'out' && road.foot && near(road.foot.x, 330) && p.y > road.foot.floor - 60 ? 'Up the tree!' : '');
    };
    look();
    return () => cancelAnimationFrame(raf);
  }, []);
  return line ? <p className="ft-line" style={{ color: "#26262b", font: "600 15px/1.3 'Outfit', sans-serif" }}>{line}</p> : null;
}
export default function App() { return <HomeSky><ToyPage toy={TOY} /><div className="ft-words"><Words /></div></HomeSky>; }
