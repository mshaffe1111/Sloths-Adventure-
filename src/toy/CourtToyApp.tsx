/**
 * THE COURT'S WALL AS ONE PAGE (ENG-W6MUD): the gray court, its carving and its three climbs (direct/courtHarness.ts) and nothing else: no menu, no HUD, no
 * Dot, no save. In place of App.tsx in the toy's own build only (python3 tools/testlink/build.py --toy court). A small switch, top left, picks the setting,
 * whether he fills the chairs himself or the wall is handed an order, and holds the plays written down.
 */
import React from 'react';
import { GameEngine } from '../game/engine.ts';
import { InputEngine } from '../game/inputEngine.ts';
import { ControlSwitch } from '../components/ControlSwitch.tsx';
import { startLoaded } from '../components/screenFlow.ts';
import { bootDone } from '../game/boot.ts';
import { DIRECT_LEVELS } from '../game/direct/registry.ts';
import { COURT_TOY, courtToyLayout } from '../game/direct/courtHarness.ts';
import { threadFixtureLevel } from '../game/threadFixtureStage.ts';
import { setDifficulty } from '../game/difficulty.ts';
import { sound } from '../game/audio.ts';
import type { CourtPiece } from '../game/pieces/courtPiece.ts';

const ORDERS: ReadonlyArray<readonly [string, string, number[] | null]> = [
  ['mine', 'I fill the chairs', null], ['near', 'Nearest first', [2, 1, 3, 0, 4]], ['across', 'Left to right', [0, 1, 2, 3, 4]], ['wide', 'The widest', [0, 4, 1, 3, 2]],
];
const LINE = { mine: 'Stand at the carving. Fill five chairs.', told: 'Go to the wall.' } as const;
const WALLS = ['first climb', 'second climb', 'LAST climb'];
interface Inside { pieces: Array<{ kind: string }>; gameTime: number; player: { x: number; y: number; grounded: boolean } }

export default function App() {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const [input] = React.useState(() => new InputEngine());
  const engine = React.useRef<GameEngine | null>(null);
  const [order, setOrder] = React.useState('mine');
  const [easy, setEasy] = React.useState(false);
  const now = React.useRef({ order: 'mine', easy: false });
  const lines = React.useRef<string[]>([]);
  const [open, setOpen] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [told, setTold] = React.useState(true);
  const [log, setLog] = React.useState(false);
  const [muted, setMuted] = React.useState(sound.isMuted);

  const start = React.useCallback((next: Partial<{ order: string; easy: boolean }> = {}) => {
    if (!canvas.current) return;
    Object.assign(now.current, next);
    engine.current?.stop();
    setOrder(now.current.order); setEasy(now.current.easy); setOpen(false); setDone(false); setLog(false); setTold(true);
    setDifficulty(now.current.easy ? 'easy' : 'normal');
    const l = ORDERS.find((o) => o[0] === now.current.order)![2], lists = l ? [l, l] : undefined;
    DIRECT_LEVELS[COURT_TOY] = { id: COURT_TOY, layouts: [{ normal: courtToyLayout('normal', lists), easy: courtToyLayout('easy', lists) }] };
    lines.current.push(`PLAY, ${new Date().toLocaleTimeString()}, ${now.current.easy ? 'Easy' : 'Normal'}, ${ORDERS.find((o) => o[0] === now.current.order)![1]}`);
    input.clearAll();
    const none = () => {};
    const e = new GameEngine(canvas.current, { ...threadFixtureLevel(COURT_TOY), unlocked: true }, input, {
      onProgressUpdate: none, onDefeat: () => start(), onGuide: none, onFatal: none, onVictory: () => { lines.current.push('  at the top, out'); setDone(true); },
    } as unknown as ConstructorParameters<typeof GameEngine>[3]);
    engine.current = e;
    startLoaded(e, false);
  }, [input]);

  React.useEffect(() => {
    bootDone();
    start();
    let raf = 0, seen = 0, was: unknown = null, high = 0, wall = -1;
    // (what the wall did, and each time he came down off it, in words)
    const look = () => {
      raf = requestAnimationFrame(look);
      const e = engine.current as unknown as Inside | null, c = e?.pieces.find((q) => q.kind === 'court') as unknown as CourtPiece | undefined;
      if (!e || !c) return;
      if (was !== c) { was = c; seen = 0; wall = -1; }
      for (; seen < c.log.length; seen++) {
        const q = c.log[seen], at = `${q.t.toFixed(1).padStart(6)} s  `;
        if (q.what === 'told') { setTold(false); lines.current.push(`${at}${WALLS[q.wall]}: told his order, ${c.runs[q.wall].order!.map((o) => o.map((n) => n + 1).join(' ')).join(' | ')}`); }
        else if (q.what === 'heard') { wall = q.wall; high = e.player.y; lines.current.push(`${at}${WALLS[q.wall]}: treads on chair ${q.k + 1}`); }
      }
      if (wall >= 0 && e.player.y > high + 90) { lines.current.push(`${e.gameTime.toFixed(1).padStart(6)} s  OFF THE WALL, ${WALLS[wall]}`); wall = -1; }
    };
    raf = requestAnimationFrame(look);
    (window as unknown as { __toy?: unknown }).__toy = { engine: () => engine.current };
    return () => { cancelAnimationFrame(raf); engine.current?.stop(); };
  }, [start]);

  return (
    <div className="ft">
      <canvas ref={canvas} className="ft-canvas" />
      {!done && <ControlSwitch inputEngine={input} world={7} />}
      <button type="button" className="ft-chip" aria-label="Switch" aria-expanded={open} onClick={() => setOpen(!open)}>•••</button>
      {told && !done && !log && !open && <p className="ft-line">{order === 'mine' ? LINE.mine : LINE.told}</p>}
      {open && (
        <div className="ft-card ft-pick" role="dialog" aria-label="The order">
          {ORDERS.map(([k, name]) => <button type="button" key={k} className={order === k ? 'on' : ''} onClick={() => start({ order: k })}>{name}</button>)}
          <div className="ft-row">
            {([[false, 'Normal'], [true, 'Easy']] as const).map(([k, name]) => <button type="button" key={name} className={`wide ${easy === k ? 'on' : ''}`} onClick={() => start({ easy: k })}>{name}</button>)}
          </div>
          <div className="ft-row">
            <button type="button" className="wide" onClick={() => { sound.toggleMute(); setMuted(sound.isMuted); }}>{muted ? 'Sound is off' : 'Sound is on'}</button>
            <button type="button" className="wide" onClick={() => { setLog(true); setOpen(false); }}>What happened</button>
          </div>
        </div>
      )}
      {done && !log && (
        <div className="ft-over">
          <button type="button" className="ft-again" onClick={() => start()}>Play again</button>
        </div>
      )}
      {log && (
        <div className="ft-over">
          <div className="ft-card ft-log" role="dialog" aria-label="What happened">
            <pre>{lines.current.join('\n')}</pre>
            <div className="ft-row">
              <button type="button" className="wide" onClick={(ev) => { const b = ev.currentTarget; void navigator.clipboard?.writeText(lines.current.join('\n')).then(() => { b.textContent = 'Copied'; }, () => { b.textContent = 'Select it and copy'; }); }}>Copy</button>
              <button type="button" className="wide" onClick={() => setLog(false)}>Close</button>
            </div>
          </div>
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
.ft button.wide { flex: 1; }
.ft .ft-chip { position: absolute; z-index: 80; left: calc(env(safe-area-inset-left, 0px) + 10px); top: calc(env(safe-area-inset-top, 0px) + 10px); opacity: 0.75; }
.ft-line { position: absolute; z-index: 60; left: 50%; transform: translateX(-50%); bottom: calc(env(safe-area-inset-bottom, 0px) + 12%); width: max-content; max-width: calc(100% - 32px); margin: 0; text-align: center; background: #fffbe8; border-radius: 12px; padding: 10px 14px; pointer-events: none; }
.ft-card { background: #fff; border-radius: 14px; padding: 12px; box-shadow: 0 4px 18px rgba(0, 0, 0, 0.25); }
.ft-pick { position: absolute; z-index: 80; left: calc(env(safe-area-inset-left, 0px) + 10px); top: calc(env(safe-area-inset-top, 0px) + 62px); display: grid; gap: 8px; min-width: 236px; max-height: calc(100% - 80px); overflow: auto; }
@media (orientation: landscape) { .ft-pick { grid-template-columns: 1fr 1fr; } }
.ft-row { display: flex; gap: 8px; align-items: center; }
.ft-over { position: absolute; inset: 0; z-index: 70; display: flex; align-items: center; justify-content: center; padding: 64px 12px 16px; background: rgba(217, 217, 222, 0.6); }
.ft .ft-again { min-height: 72px; padding: 0 28px; font-size: 20px; background: #fffbe8; }
.ft-log { display: flex; flex-direction: column; gap: 10px; width: 100%; max-width: 640px; max-height: 100%; }
.ft-log pre { margin: 0; overflow: auto; flex: 1; min-height: 60px; white-space: pre-wrap; font: 13px/1.45 ui-monospace, monospace; user-select: text; -webkit-user-select: text; }
`;
