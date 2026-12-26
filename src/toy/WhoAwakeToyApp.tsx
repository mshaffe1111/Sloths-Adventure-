/** 7-5 "STONE SENTRIES", THE WHOLE LEVEL IN GRAY, as one page (DIRECT-63): python3 tools/testlink/build.py --toy whoawake (direct/hall75Harness.ts). The toy's page says no line of a level's own, so this one does, and shows his hearts */
import React from 'react';
import { HALL75_TOY, hall75Layout } from '../game/direct/hall75Harness.ts';
import { ToyPage, type Toy } from './ToyPage.tsx';

interface Inside { player: { hp: number }; callbacks: { onGuide?: (text: string, ...more: unknown[]) => unknown } }
const TOY: Toy = {
  id: HALL75_TOY,
  ways: [['whole', 'Start to door']],
  lay: (_way, setting) => hall75Layout(setting),
  line: 'Find out who is awake.',
  gone: (pieces) => !!(pieces.find((q) => q.kind === 'sentry') as unknown as { log: unknown[] } | undefined)?.log.length,
};
/** as long as a line is read: 0.09 s a letter and a breath */
const reads = (text: string) => 1200 + 90 * text.length;

export default function App() {
  const [line, setLine] = React.useState(''), [hp, setHp] = React.useState(5);
  React.useEffect(() => {
    let raf = 0, mine: Inside | null = null, till = 0;
    const look = () => {
      raf = requestAnimationFrame(look);
      const e = (window as unknown as { __toy?: { engine(): Inside | null } }).__toy?.engine() ?? null;
      if (e && e !== mine) { mine = e; till = 0; e.callbacks.onGuide = (text, _pad, off) => { if (off || !text) return; till = performance.now() + reads(text); setLine(text); }; }
      if (till && performance.now() > till) { till = 0; setLine(''); }
      if (e) setHp(e.player.hp);
    };
    look();
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <>
      <ToyPage toy={TOY} />
      <p style={{ position: 'fixed', zIndex: 60, right: 14, top: 14, margin: 0, font: "700 18px/1 'Outfit', sans-serif", color: '#c2303f', pointerEvents: 'none' }} aria-label={`${hp} hearts`}>{'\u2665'.repeat(Math.max(0, hp))}</p>
      {line && <p style={{ position: 'fixed', zIndex: 60, left: '50%', transform: 'translateX(-50%)', top: 72, width: 'max-content', maxWidth: 'calc(100% - 32px)', margin: 0, textAlign: 'center', pointerEvents: 'none', font: "600 18px/1.3 'Outfit', sans-serif", color: '#26262b', background: '#fffbe8', border: '2px solid #26262b', borderRadius: 12, padding: '6px 14px' }}>{line}</p>}
    </>
  );
}
