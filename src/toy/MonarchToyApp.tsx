/** HOW NEAR DO YOU LET HER COME? as one page (8-10's three rounds, gray; DIRECT-65): python3 tools/testlink/build.py --toy w810 (direct/monarchHarness.ts, monarch.ts). His hearts, her pages, no Dot, no save */
import React from 'react';
import { GameEngine } from '../game/engine.ts';
import { InputEngine } from '../game/inputEngine.ts';
import { ControlSwitch } from '../components/ControlSwitch.tsx';
import { startLoaded } from '../components/screenFlow.ts';
import { bootDone } from '../game/boot.ts';
import { setDifficulty } from '../game/difficulty.ts';
import { DIRECT_LEVELS } from '../game/direct/registry.ts';
import { MONARCH_THREE, MONARCH_TOY, MONARCH_TWO, monarchLayout, monarchThreeLayout, monarchTwoLayout } from '../game/direct/monarchHarness.ts';
import type { MonarchPiece } from '../game/pieces/monarchPiece.ts';
import { threadFixtureLevel } from '../game/threadFixtureStage.ts';
import { sound } from '../game/audio.ts';

type Setting = 'normal' | 'easy';
type Round = 1 | 2 | 3;
DIRECT_LEVELS[MONARCH_TWO] = { id: MONARCH_TWO, layouts: [{ normal: monarchTwoLayout('normal'), easy: monarchTwoLayout('easy') }] };
DIRECT_LEVELS[MONARCH_THREE] = { id: MONARCH_THREE, layouts: [{ normal: monarchThreeLayout('normal'), easy: monarchThreeLayout('easy') }] };
DIRECT_LEVELS[MONARCH_TOY] = { id: MONARCH_TOY, layouts: [{ normal: monarchLayout('normal'), easy: monarchLayout('easy') }] };
export default function App() {
  const canvas = React.useRef<HTMLCanvasElement>(null), [input] = React.useState(() => new InputEngine()), engine = React.useRef<GameEngine | null>(null), now = React.useRef<Setting>('normal'), round = React.useRef<Round>(1);
  const [part, setPart] = React.useState<Round>(1);
  const [setting, setSetting] = React.useState<Setting>('normal'), [open, setOpen] = React.useState(false), [hp, setHp] = React.useState(5), [done, setDone] = React.useState(false), [read, setRead] = React.useState(0), [need, setNeed] = React.useState(3), [glow, setGlow] = React.useState(0), [muted, setMuted] = React.useState(sound.isMuted);
  const start = React.useCallback((s: Setting, r: Round = round.current) => {
    if (!canvas.current) return;
    engine.current?.stop();
    now.current = s; round.current = r; setPart(r); setSetting(s); const id = [MONARCH_TOY, MONARCH_TWO, MONARCH_THREE][r - 1]; setOpen(false); setDone(false); setDifficulty(s); setHp(5); setRead(0);
    input.clearAll();
    const none = () => {}, e = new GameEngine(canvas.current, { ...threadFixtureLevel(id), unlocked: true }, input, { onProgressUpdate: (_a: number, _b: number, _c: number, h: number) => setHp(h), onDefeat: () => start(now.current), onGuide: none, onFatal: none, onVictory: () => { if (round.current < 3) start(now.current, (round.current + 1) as Round); else setDone(true); } /* (the next round follows by itself) */ } as unknown as ConstructorParameters<typeof GameEngine>[3]);
    engine.current = e;
    startLoaded(e, false);
  }, [input]);
  React.useEffect(() => {
    bootDone(); start('normal');
    let raf = 0;
    const look = () => { raf = requestAnimationFrame(look); const q = (engine.current as unknown as { pieces: Array<{ kind: string }> } | null)?.pieces?.find((k) => k.kind === 'monarch') as unknown as MonarchPiece | undefined; if (q) { setRead(q.m.pages); setNeed(q.m.need); setGlow(q.glows(engine.current as unknown as Parameters<MonarchPiece['glows']>[0])); } };
    look();
    (window as unknown as { __toy?: unknown }).__toy = { engine: () => engine.current };
    return () => { cancelAnimationFrame(raf); engine.current?.stop(); };
  }, [start]);
  const toggle = () => { if (open) engine.current?.resume(); else engine.current?.pause(); setOpen(!open); };
  return (
    <div className="mt">
      <canvas ref={canvas} className="mt-canvas" />
      {!done && <ControlSwitch inputEngine={input} world={8} />}
      <div className="mt-top">{/* (Easy: nothing there costs a heart, so none are shown) */ setting !== 'easy' && <div className="mt-hearts" aria-label={`${hp} hearts`}>{[0, 1, 2, 3, 4].map((i) => <span key={i} className={i < hp ? 'on' : ''}>♥</span>)}</div>}<div className="mt-pages" aria-label={`${read} pages of ${need}`}>{Array.from({ length: need }, (_, i) => <i key={i} className={i < read ? 'on' : i < read + glow ? 'glow' : ''} />)}</div></div>
      <button type="button" className="mt-chip" aria-label="Start again, and the setting" aria-expanded={open} /* (a finger on the menu is no finger on the glass: the world stands still from the moment it comes down, her breath and his eyes too) */ onPointerDown={() => engine.current?.pause()} onPointerCancel={() => { if (!open) engine.current?.resume(); }} /* (a second finger's tap is no click on a phone: the finger going up is what counts; a click without one is a key's) */ onPointerUp={toggle} onClick={(e) => { if (e.detail === 0) toggle(); }}>•••</button>
      {open && <div className="mt-card" role="dialog" aria-label="Switches">
        <button type="button" onClick={() => start(now.current, 1)}>Start again</button>
        <div className="mt-row">{([1, 2, 3] as const).map((r) => <button type="button" key={r} className={part === r ? 'on' : ''} onClick={() => start(now.current, r)}>{['Round one', 'Round two', 'Round three'][r - 1]}</button>)}</div>
        {(['normal', 'easy'] as const).map((s) => <button type="button" key={s} className={setting === s ? 'on' : ''} onClick={() => start(s)}>{s === 'easy' ? 'Easy' : 'Normal'}</button>)}
        <button type="button" onClick={() => { sound.toggleMute(); setMuted(sound.isMuted); }}>{muted ? 'Sound is off' : 'Sound is on'}</button>
      </div>}
      {done && <div className="mt-over"><button type="button" className="mt-again" aria-label="Play again" onClick={() => start(now.current, 1)}><svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true"><path d="M46 22 A19 19 0 1 0 49 34" fill="none" stroke="#26262b" strokeWidth="6" strokeLinecap="round" /><path d="M34 22 L48 23 L48 9 Z" fill="#26262b" /></svg></button></div>}
      <style>{CSS}</style>
    </div>
  );
}
const CSS = `
.mt { position: fixed; inset: 0; overflow: hidden; background: #0a0b14; user-select: none; -webkit-user-select: none; font: 600 15px/1.3 'Outfit', sans-serif; color: #26262b; }
.mt-canvas { width: 100%; height: 100%; display: block; touch-action: none; }
.mt button { font: inherit; color: inherit; min-height: 44px; min-width: 44px; border: 2px solid #8e8e97; border-radius: 10px; background: #f1f1f4; padding: 0 12px; }
.mt button.on { background: #26262b; color: #fffbe8; border-color: #26262b; }
.mt button:focus-visible { outline: 3px solid #fffbe8; outline-offset: 2px; }
.mt .mt-chip { position: absolute; z-index: 80; left: max(8px, env(safe-area-inset-left)); top: max(8px, env(safe-area-inset-top)); opacity: .8; }
.mt-top { position: absolute; z-index: 70; right: max(12px, env(safe-area-inset-right)); top: max(14px, env(safe-area-inset-top)); display: grid; justify-items: end; gap: 8px; pointer-events: none; }
.mt-hearts { font-size: 26px; line-height: 1; color: #4b525e; }
.mt-hearts .on { color: #e2574c; }
.mt-pages { display: flex; gap: 6px; }
.mt-pages i { width: 18px; height: 24px; border-radius: 3px; border: 2px solid #b9b9d2; background: rgba(20, 22, 40, 0.75); box-shadow: 0 0 0 1.5px #14162a; }
.mt-pages i.on { background: #fffdf2; border-color: #fffdf2; }
.mt-pages i.glow { border-color: #ffd98a; background: rgba(255, 217, 138, 0.45); box-shadow: 0 0 12px 3px #ffd98a; animation: mt-glow .5s ease-in-out infinite alternate; }
@keyframes mt-glow { from { transform: scale(1); } to { transform: scale(1.18); } }
.mt-card { position: absolute; z-index: 80; left: 8px; top: 60px; display: flex; flex-direction: column; gap: 8px; padding: 10px; background: #fffbe8; border-radius: 12px; }
.mt-row { display: flex; gap: 8px; }
.mt-over { position: absolute; inset: 0; z-index: 70; display: flex; align-items: flex-end; justify-content: center; padding-bottom: calc(env(safe-area-inset-bottom, 0px) + min(14px, 3vh)); pointer-events: none; } /* (at the bottom, clear of the two sleepers) */
.mt .mt-again { pointer-events: auto; width: 88px; height: 88px; border-radius: 48px; display: grid; place-items: center; background: #fffbe8; }
`;
