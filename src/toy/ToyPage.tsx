/**
 * ONE GRAY TOY AS ONE PAGE (ENG-W6LIGHTS): the stage and nothing else: no menu, no HUD, no Dot, no save. A small switch, top left: what the toy has to choose from, Easy, the sound; one line till
 * it is no longer needed; done, a button to play again. A toy's own app names itself (WallToyApp.tsx, CeilingToyApp.tsx), in place of App.tsx in its own build only (tools/testlink/build.py --toy).
 */
import React from 'react';
import { GameEngine } from '../game/engine.ts';
import { InputEngine } from '../game/inputEngine.ts';
import { ControlSwitch } from '../components/ControlSwitch.tsx';
import { startLoaded } from '../components/screenFlow.ts';
import { bootDone } from '../game/boot.ts';
import { setDifficulty } from '../game/difficulty.ts';
import { DIRECT_LEVELS } from '../game/direct/registry.ts';
import type { DirectLayout } from '../game/direct/lay.ts';
import { threadFixtureLevel } from '../game/threadFixtureStage.ts';
import { sound } from '../game/audio.ts';

/** a toy: its stage's id, what it has to choose from, how each is laid, and the one line he is told until `gone` says he has seen it */
export interface Toy { id: string; ways: ReadonlyArray<readonly [string, string]>; lay(way: string, setting: 'normal' | 'easy', seed: number): DirectLayout; /** (a function [ENG-W5F]: asked all the time, what he is told just here; '': nothing) */ line: string | ((way: string, x: number, pieces: ReadonlyArray<{ kind: string }>) => string); /** [ENG-W5F] his hearts come back as soon as he stands: this toy counts no lives, and no "2 lives left" is said */ lasts?: true; gone(pieces: ReadonlyArray<{ kind: string }>): boolean; /** the line only while he is here (unset: from the start) */ here?(x: number, way: string): boolean; /** [ENG-W5F] what Dot says in this toy: these lines are shown when a piece says them, for as long as they take to read */ dot?: readonly string[] }

export function ToyPage({ toy }: { toy: Toy }) {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const [input] = React.useState(() => new InputEngine());
  const engine = React.useRef<GameEngine | null>(null);
  const kind = React.useRef<string>(toy.ways[0][0]);
  const easy = React.useRef(false);
  const seed = React.useRef(1);
  const [open, setOpen] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [told, setTold] = React.useState(true);
  const [here, setHere] = React.useState(!toy.here);
  const [tip, setTip] = React.useState('');
  const [dot, setDot] = React.useState('');
  React.useEffect(() => { if (!dot) return; const id = window.setTimeout(() => setDot(''), Math.max(3000, 1200 + 300 * dot.split(' ').length)); return () => window.clearTimeout(id); }, [dot]);
  const [muted, setMuted] = React.useState(sound.isMuted);

  const start = React.useCallback(() => {
    if (!canvas.current) return;
    engine.current?.stop();
    setOpen(false); setDone(false); setTold(true);
    setDifficulty(easy.current ? 'easy' : 'normal');
    const n = seed.current++, none = () => {};
    DIRECT_LEVELS[toy.id] = { id: toy.id, layouts: [{ normal: toy.lay(kind.current, 'normal', n), easy: toy.lay(kind.current, 'easy', n) }] };
    input.clearAll();
    engine.current = new GameEngine(canvas.current, { ...threadFixtureLevel(toy.id), unlocked: true }, input, {
      onProgressUpdate: none, onDefeat: () => start(), onGuide: toy.dot ? (text: string) => { if (toy.dot!.includes(text)) setDot(text); } : none, onFatal: none, onVictory: () => setDone(true),
    } as unknown as ConstructorParameters<typeof GameEngine>[3]);
    startLoaded(engine.current, false);
  }, [input, toy]);

  React.useEffect(() => {
    bootDone();
    start();
    // (the line goes the moment the picture opens: nothing lies over it)
    let raf = 0;
    const look = () => { raf = requestAnimationFrame(look); const f = (engine.current as unknown as { pieces: Array<{ kind: string }> } | null)?.pieces; if (f && toy.gone(f)) setTold(false); if (toy.lasts) { const p = (engine.current as unknown as { player: { hp: number; maxHp: number; grounded: boolean } }).player; if (p.grounded && p.hp < p.maxHp) p.hp = p.maxHp; } if (typeof toy.line === 'function' && f) setTip(toy.line(kind.current, (engine.current as unknown as { player: { x: number } }).player.x, f)); if (toy.here && f) setHere(toy.here((engine.current as unknown as { player: { x: number } }).player.x, kind.current)); };
    look();
    (window as unknown as { __toy?: unknown }).__toy = { engine: () => engine.current };
    return () => { cancelAnimationFrame(raf); engine.current?.stop(); };
  }, [start, toy]);

  return (
    <div className="ft">
      <canvas ref={canvas} className="ft-canvas" />
      {!done && <ControlSwitch inputEngine={input} world={7} />}
      <button type="button" className="ft-chip" aria-label="Switch" aria-expanded={open} onClick={() => setOpen(!open)}>•••</button>
      {(typeof toy.line === 'string' ? told && here && toy.line : !dot && tip) && !done && !open && <p className="ft-line">{typeof toy.line === 'string' ? toy.line : tip}</p>}
      {dot && !done && !open && <p className="ft-line">{dot}</p>}
      {open && (
        <div className="ft-pick" role="dialog" aria-label="The toy">
          <div className="ft-row">
            <button type="button" onClick={() => { easy.current = !easy.current; start(); }}>{easy.current ? 'Easy' : 'Normal'}</button>
            <button type="button" onClick={() => { sound.toggleMute(); setMuted(sound.isMuted); }}>{muted ? 'Sound is off' : 'Sound is on'}</button>
          </div>
          {toy.ways.map(([k, name]) => <button type="button" key={k} className={kind.current === k ? 'on' : ''} onClick={() => { kind.current = k; start(); }}>{name}</button>)}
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
.ft-pick { position: absolute; z-index: 80; left: calc(env(safe-area-inset-left, 0px) + 10px); top: calc(env(safe-area-inset-top, 0px) + 62px); display: grid; gap: 8px; min-width: 236px; max-width: calc(100vw - 20px); box-sizing: border-box; max-height: calc(100vh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 72px); max-height: calc(100dvh - env(safe-area-inset-top, 0px) - env(safe-area-inset-bottom, 0px) - 72px); overflow-y: auto; overscroll-behavior: contain; touch-action: pan-y; -webkit-overflow-scrolling: touch; background: #fff; border-radius: 14px; padding: 12px; box-shadow: 0 4px 18px rgba(0, 0, 0, 0.25); }
.ft-row { display: flex; gap: 8px; }
.ft-row > button { flex: 1; }
.ft-over { position: absolute; inset: 0; z-index: 70; display: flex; align-items: center; justify-content: center; background: rgba(217, 217, 222, 0.6); }
.ft .ft-again { width: 104px; height: 104px; border-radius: 56px; display: grid; place-items: center; background: #fffbe8; }
`;
