/**
 * THE WALL OF CHAIRS as one page (7-3; ENG-W6LIGHTS): the first carving and the climb it makes (direct/chairWallHarness.ts) and nothing else: no menu, no HUD, no Dot, no save. In place of
 * App.tsx in the toy's own build only (python3 tools/testlink/build.py --toy wall). A small switch, top left: the climb, the way down, the last climb; Easy; the sound.
 */
import React from 'react';
import { GameEngine } from '../game/engine.ts';
import { InputEngine } from '../game/inputEngine.ts';
import { ControlSwitch } from '../components/ControlSwitch.tsx';
import { startLoaded } from '../components/screenFlow.ts';
import { bootDone } from '../game/boot.ts';
import { setDifficulty } from '../game/difficulty.ts';
import { DIRECT_LEVELS } from '../game/direct/registry.ts';
import { CHAIR_WALL_TOY, chairWallLayout, type ChairToy } from '../game/direct/chairWallHarness.ts';
import { threadFixtureLevel } from '../game/threadFixtureStage.ts';
import { sound } from '../game/audio.ts';
import type { PicturePiece } from '../game/pieces/picturePiece.ts';

const WAYS: ReadonlyArray<readonly [ChairToy, string]> = [['climb', 'The first climb'], ['down', 'And down again'], ['last', 'The last climb: ten']];

export default function App() {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const [input] = React.useState(() => new InputEngine());
  const engine = React.useRef<GameEngine | null>(null);
  const kind = React.useRef<ChairToy>('climb');
  const easy = React.useRef(false);
  const seed = React.useRef(1);
  const [open, setOpen] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [told, setTold] = React.useState(true);
  const [muted, setMuted] = React.useState(sound.isMuted);

  const start = React.useCallback(() => {
    if (!canvas.current) return;
    engine.current?.stop();
    setOpen(false); setDone(false); setTold(true);
    setDifficulty(easy.current ? 'easy' : 'normal');
    const n = seed.current++, none = () => {};
    DIRECT_LEVELS[CHAIR_WALL_TOY] = { id: CHAIR_WALL_TOY, layouts: [{ normal: chairWallLayout('normal', kind.current, undefined, n), easy: chairWallLayout('easy', kind.current, undefined, n) }] };
    input.clearAll();
    engine.current = new GameEngine(canvas.current, { ...threadFixtureLevel(CHAIR_WALL_TOY), unlocked: true }, input, {
      onProgressUpdate: none, onDefeat: () => start(), onGuide: none, onFatal: none, onVictory: () => setDone(true),
    } as unknown as ConstructorParameters<typeof GameEngine>[3]);
    startLoaded(engine.current, false);
  }, [input]);

  React.useEffect(() => {
    bootDone();
    start();
    // (the line goes the moment the picture opens: nothing lies over it)
    let raf = 0;
    const look = () => { raf = requestAnimationFrame(look); const f = (engine.current as unknown as { pieces: Array<{ kind: string }> } | null)?.pieces.find((q) => q.kind === 'picture') as unknown as PicturePiece | undefined; if (f?.run || f?.walls.some((w) => w.done)) setTold(false); };
    look();
    (window as unknown as { __toy?: unknown }).__toy = { engine: () => engine.current };
    return () => { cancelAnimationFrame(raf); engine.current?.stop(); };
  }, [start]);

  return (
    <div className="ft">
      <canvas ref={canvas} className="ft-canvas" />
      {!done && <ControlSwitch inputEngine={input} world={7} />}
      <button type="button" className="ft-chip" aria-label="Switch" aria-expanded={open} onClick={() => setOpen(!open)}>•••</button>
      {told && !done && !open && <p className="ft-line">Stand still at the carving.</p>}
      {open && (
        <div className="ft-pick" role="dialog" aria-label="The carving">
          {WAYS.map(([k, name]) => <button type="button" key={k} className={kind.current === k ? 'on' : ''} onClick={() => { kind.current = k; start(); }}>{name}</button>)}
          <div className="ft-row">
            <button type="button" onClick={() => { easy.current = !easy.current; start(); }}>{easy.current ? 'Easy' : 'Normal'}</button>
            <button type="button" onClick={() => { sound.toggleMute(); setMuted(sound.isMuted); }}>{muted ? 'Sound is off' : 'Sound is on'}</button>
          </div>
        </div>
      )}
      {done && (
        <div className="ft-over">
          <button type="button" className="ft-again" aria-label="Play again" onClick={start}>
            <svg viewBox="0 0 60 60" width="60" height="60" aria-hidden="true"><path d="M46 22 A19 19 0 1 0 49 34" fill="none" stroke="#26262b" strokeWidth="6" strokeLinecap="round" /><path d="M34 22 L48 23 L48 9 Z" fill="#26262b" /></svg>
          </button>
        </div>
      )}
      <style>{CSS}</style>
    </div>
  );
}

const CSS = `
.ft { position: fixed; inset: 0; overflow: hidden; background: #d9d9de; user-select: none; -webkit-user-select: none; font: 600 15px/1.3 'Outfit', sans-serif; color: #26262b; }
.ft-canvas { width: 100%; height: 100%; display: block; touch-action: none; }
.ft button { font: inherit; color: inherit; min-height: 44px; min-width: 44px; border: 2px solid #8e8e97; border-radius: 10px; background: #f1f1f4; padding: 0 10px; }
.ft button.on { background: #26262b; color: #fffbe8; border-color: #26262b; }
.ft button:focus-visible { outline: 3px solid #26262b; outline-offset: 2px; }
.ft .ft-chip { position: absolute; z-index: 80; left: calc(env(safe-area-inset-left, 0px) + 10px); top: calc(env(safe-area-inset-top, 0px) + 10px); opacity: 0.75; }
.ft-line { position: absolute; z-index: 60; left: 50%; transform: translateX(-50%); bottom: calc(env(safe-area-inset-bottom, 0px) + 12%); width: max-content; max-width: calc(100% - 32px); margin: 0; text-align: center; pointer-events: none; background: #fffbe8; border-radius: 10px; padding: 8px 14px; }
.ft-pick { position: absolute; z-index: 80; left: calc(env(safe-area-inset-left, 0px) + 10px); top: calc(env(safe-area-inset-top, 0px) + 62px); display: grid; gap: 8px; min-width: 236px; background: #fff; border-radius: 14px; padding: 12px; box-shadow: 0 4px 18px rgba(0, 0, 0, 0.25); }
.ft-row { display: flex; gap: 8px; }
.ft-row > button { flex: 1; }
.ft-over { position: absolute; inset: 0; z-index: 70; display: flex; align-items: center; justify-content: center; background: rgba(217, 217, 222, 0.6); }
.ft .ft-again { width: 104px; height: 104px; border-radius: 56px; display: grid; place-items: center; background: #fffbe8; }
`;
