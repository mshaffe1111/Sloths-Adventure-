/** THE FERRY as one page (2-10 in gray, on the guardians' frame; DIRECT-64): python3 tools/testlink/build.py --toy w210 (direct/ferryHarness.ts). As GuardianToyApp.tsx: his hearts, the little windows, his words, the card; no map, no save */
import React from 'react';
import { GameEngine } from '../game/engine.ts';
import { InputEngine } from '../game/inputEngine.ts';
import { ControlSwitch } from '../components/ControlSwitch.tsx';
import { PageWindows } from '../components/PageWindows.tsx';
import { startLoaded } from '../components/screenFlow.ts';
import { bootDone } from '../game/boot.ts';
import { setDifficulty } from '../game/difficulty.ts';
import { DIRECT_LEVELS } from '../game/direct/registry.ts';
import { FERRY_TOY, ferryLayout, ferryPainted } from '../game/direct/ferryHarness.ts';
import { heartRow } from '../game/heartRow.ts';
import type { FerryPiece } from '../game/pieces/ferryPiece.ts';
import type { PageCount, PieceHost } from '../game/stagePiece.types.ts';
import { threadFixtureLevel } from '../game/threadFixtureStage.ts';
import { sound } from '../game/audio.ts';
import { pendingSheets, whenSheetsReady } from '../game/atlasLoader.ts';
import { setsReady } from '../game/paintedBackdrops.ts';
import { stageBackdropStem } from '../game/stageBackdrops.ts';

type Setting = 'normal' | 'easy';
type Now = { s: Setting; r: number };
const lay = (painted: boolean) => { const L = painted ? ferryPainted(ferryLayout()) : ferryLayout(); DIRECT_LEVELS[FERRY_TOY] = { id: FERRY_TOY, layouts: [{ normal: L, easy: L }] }; };
type Inside = { pieces: Array<{ kind: string }>; pieceHost: PieceHost };
const pieceOf = (e: GameEngine | null) => (e as unknown as Inside | null)?.pieces?.find((q) => q.kind === 'guardian') as unknown as FerryPiece | undefined;
export default function App({ painted = false }: { painted?: boolean }) {
  const canvas = React.useRef<HTMLCanvasElement>(null), [input] = React.useState(() => new InputEngine()), engine = React.useRef<GameEngine | null>(null), now = React.useRef<Now>({ s: 'normal', r: 0 });
  const [at, setAt] = React.useState(now.current), [open, setOpen] = React.useState(false), [hp, setHp] = React.useState(5), [done, setDone] = React.useState(false), [count, setCount] = React.useState<PageCount | null>(null), [away, setAway] = React.useState(false), [line, setLine] = React.useState<string | null>(null), [says, setSays] = React.useState<string | null>(null), gone = React.useRef(0), [muted, setMuted] = React.useState(sound.isMuted);
  /** (the game's own clock: a line stays as long as the game goes, not the wall: DIRECT-68 held the game still, and Dot's words were gone) */
  const clock = () => (engine.current as unknown as Inside | null)?.pieceHost?.t ?? 0;
  const start = React.useCallback((to: Partial<Now> = {}) => {
    if (!canvas.current) return;
    lay(painted); engine.current?.stop(); now.current = { ...now.current, r: 0, ...to }; const { s, r } = now.current; setAt(now.current); setOpen(false); setDone(false); setLine(null); setSays(null); gone.current = 0; setDifficulty(s); setHp(5); input.clearAll();
    // (his last heart: the engine puts him back at the round's flag by itself; out of lives, the page begins this round again)
    const none = () => {}, again = () => start({ r: pieceOf(engine.current)?.g.i ?? 0 });
    const e = new GameEngine(canvas.current, { ...threadFixtureLevel(FERRY_TOY), unlocked: true }, input, { onProgressUpdate: (_a: number, _b: number, _c: number, h: number) => setHp(h), onDefeat: again, onGameOver: again, onGuide: (text: string, secs: number) => { if (text) { setSays(text); gone.current = clock() + Math.max(2.4, secs || 0); } }, onFatal: none, onWindows: (w: PageCount | null) => setCount(w && { ...w }), onVictory: () => setDone(true) } as unknown as ConstructorParameters<typeof GameEngine>[3]);
    engine.current = e; if (r) pieceOf(e)!.resume((e as unknown as Inside).pieceHost, [r]);
    // (nothing opens before its painting is there: as the game's title card waits, stageReady.ts: every sheet that was asked for, and the backdrop)
    const stem = painted ? stageBackdropStem(FERRY_TOY) ?? 'w2' : null; void Promise.race([Promise.all([whenSheetsReady(pendingSheets(), 25000), stem ? setsReady([stem]) : null]), new Promise((ok) => setTimeout(ok, 25000))]).then(() => { if (engine.current === e) { e.settlePieces(); startLoaded(e, false); } });
  }, [input, painted]);
  React.useEffect(() => {
    bootDone(); start(); let raf = 0;
    const look = () => { raf = requestAnimationFrame(look); if (gone.current && clock() > gone.current) { gone.current = 0; setSays(null); } setAway(heartRow.away); const g = pieceOf(engine.current)?.g, w = g?.word?.word; setLine(w && (w.who ?? 'guardian') !== 'guardian' ? w.text : null); if (g?.part === 'over') setDone(true); };
    look(); (window as unknown as { __toy?: unknown }).__toy = { engine: () => engine.current, start };
    return () => { cancelAnimationFrame(raf); engine.current?.stop(); };
  }, [start]);
  const toggle = () => { if (open) engine.current?.resume(); else engine.current?.pause(); setOpen(!open); }, row = pieceOf(engine.current)?.row;
  return (
    <div className="mt">
      <canvas ref={canvas} className="mt-canvas" />
      {!done && <ControlSwitch inputEngine={input} world={2} />}
      <div className="mt-top">{!away && <div className="mt-hearts" role="img" aria-label={`${hp} hearts`}>{[0, 1, 2, 3, 4].map((i) => <span key={i} className={i < hp ? 'on' : ''}>&#9829;</span>)}</div>}</div>
      {count && !done && <PageWindows count={count} />}
      {(line ?? says) && !done && <div className="mt-line">{line ?? says}</div>}
      <button type="button" className="mt-chip" aria-label="Start again, and the setting" aria-expanded={open} onPointerDown={() => engine.current?.pause()} onPointerCancel={() => { if (!open) engine.current?.resume(); }} onPointerUp={toggle} onClick={(ev) => { if (ev.detail === 0) toggle(); }}>Menu</button>
      {open && <div className="mt-card" role="dialog" aria-label="Switches">
        <button type="button" onClick={() => start()}>Start again</button>
        <div className="mt-row">{[0, 1, 2].map((r) => <button type="button" key={r} onClick={() => start({ r })}>{['Round one', 'Round two', 'Round three'][r]}</button>)}</div>
        <div className="mt-row">{(['normal', 'easy'] as const).map((s) => <button type="button" key={s} className={at.s === s ? 'on' : ''} onClick={() => start({ s })}>{s === 'easy' ? 'Easy' : 'Normal'}</button>)}</div>
        <button type="button" onClick={() => { sound.toggleMute(); setMuted(sound.isMuted); }}>{muted ? 'Sound is off' : 'Sound is on'}</button>
      </div>}
      {done && row && <div className="mt-end"><b>{row.won}</b><span>{row.name}</span></div>}
      {done && <div className="mt-over"><button type="button" className="mt-again" aria-label="Play again" onClick={() => start()}><svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true"><path d="M46 22 A19 19 0 1 0 49 34" fill="none" stroke="#26262b" strokeWidth="6" strokeLinecap="round" /><path d="M34 22 L48 23 L48 9 Z" fill="#26262b" /></svg></button></div>}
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
.mt-card { position: absolute; z-index: 80; left: 8px; top: 60px; display: flex; flex-direction: column; gap: 8px; padding: 10px; background: #fffbe8; border-radius: 12px; }
.mt-row { display: flex; gap: 8px; }
.mt-over { position: absolute; inset: 0; z-index: 70; display: flex; align-items: flex-end; justify-content: center; padding-bottom: calc(env(safe-area-inset-bottom, 0px) + min(14px, 3vh)); pointer-events: none; } /* (at the bottom, clear of the two sleepers) */
.mt .mt-again { pointer-events: auto; width: 88px; height: 88px; border-radius: 48px; display: grid; place-items: center; background: #fffbe8; }
.mt-line { position: absolute; z-index: 75; left: 50%; transform: translateX(-50%); bottom: calc(env(safe-area-inset-bottom, 0px) + 18px); max-width: min(88vw, 420px); padding: 10px 16px; border-radius: 12px; background: #fffbe8; border: 2px solid #26262b; pointer-events: none; text-align: center; font-size: 17px; }
.mt-end { position: absolute; z-index: 75; left: 0; right: 0; top: calc(env(safe-area-inset-top, 0px) + 11vh); display: grid; justify-items: center; gap: 2px; text-align: center; color: #fffbe8; line-height: 1.05; font-weight: 800; text-shadow: 0 2px 0 #26262b, 0 0 8px rgba(38,38,43,.55); pointer-events: none; }
.mt-end b { font-size: clamp(38px, 11.5vw, 54px); font-weight: 800; }
.mt-end span { font-size: 21px; font-weight: 700; }
@media (orientation: landscape) { .mt-line { bottom: calc(env(safe-area-inset-bottom, 0px) + 6px); padding: 6px 14px; } .mt-end { top: calc(env(safe-area-inset-top, 0px) + 8px); } .mt-over { justify-content: flex-end; padding-right: 24px; } }
`;
