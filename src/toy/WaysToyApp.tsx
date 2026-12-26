/**
 * YOU GO ONE WAY, HE GOES THE OTHER, AS ONE PAGE (ENG-W6MUD; direct/waysHarness.ts, SCOUT-W7's plan): the tower and nothing else: no menu, no HUD, no Dot, no save. In place of App.tsx in
 * the toy's own build only (python3 tools/testlink/build.py --toy ways). A small switch, top left, picks the setting and holds the plays written down.
 */
import React from 'react';
import { GameEngine } from '../game/engine.ts';
import { InputEngine } from '../game/inputEngine.ts';
import { ControlSwitch } from '../components/ControlSwitch.tsx';
import { startLoaded } from '../components/screenFlow.ts';
import { bootDone } from '../game/boot.ts';
import { DIRECT_LEVELS } from '../game/direct/registry.ts';
import { WAYS_TOY, waysToyLayout } from '../game/direct/waysHarness.ts';
import { threadFixtureLevel } from '../game/threadFixtureStage.ts';
import { setDifficulty } from '../game/difficulty.ts';
import { sound } from '../game/audio.ts';
import type { WaysPiece } from '../game/pieces/waysPiece.ts';

const WHO = 'You are Pokey. He is the stone sentry.', BEFORE = 'Knock on the worn spot. Step on a face. He is always one breath late.', LINE = "You take that side. I'll race you.", AFTER = 'You\'re both up.';
interface Inside { pieces: Array<{ kind: string }>; gameTime: number; input: { state: Record<string, unknown> } }
const SAID: Record<string, string> = { knock: 'knocks for stone #', kept: '(he is still on his way: kept)', out: 'stone # is out', tread: 'steps on face #', 'left it': 'the wind has him off the face', lifts: 'his floor goes up', there: 'he is there: #', shut: 'they have changed sides', gone: 'the tile is gone' };

export default function App() {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const [input] = React.useState(() => new InputEngine());
  const engine = React.useRef<GameEngine | null>(null);
  const [easy, setEasy] = React.useState(false);
  const now = React.useRef({ easy: false });
  const lines = React.useRef<string[]>([]);
  const [open, setOpen] = React.useState(false);
  const [done, setDone] = React.useState(false);
  const [begun, setBegun] = React.useState(false);
  const [told, setTold] = React.useState(true);
  const [time, setTime] = React.useState('');
  const [log, setLog] = React.useState(false);
  const [muted, setMuted] = React.useState(sound.isMuted);

  const start = React.useCallback((next: Partial<{ easy: boolean }> = {}) => {
    if (!canvas.current) return;
    Object.assign(now.current, next);
    engine.current?.stop();
    setEasy(now.current.easy); setOpen(false); setDone(false); setLog(false); setTold(true);
    setDifficulty(now.current.easy ? 'easy' : 'normal');
    DIRECT_LEVELS[WAYS_TOY] = { id: WAYS_TOY, layouts: [{ normal: waysToyLayout('normal'), easy: waysToyLayout('easy') }] };
    lines.current.push(`PLAY, ${new Date().toLocaleTimeString()}, ${now.current.easy ? 'Easy' : 'Normal'}`);
    input.clearAll();
    const none = () => {};
    const e = new GameEngine(canvas.current, { ...threadFixtureLevel(WAYS_TOY), unlocked: true }, input, {
      onProgressUpdate: none, onDefeat: () => start(), onGuide: none, onFatal: none, onVictory: none,
    } as unknown as ConstructorParameters<typeof GameEngine>[3]);
    engine.current = e;
    startLoaded(e, false);
  }, [input]);

  React.useEffect(() => {
    bootDone();
    start();
    let raf = 0, seen = 0, was: unknown = null, from = 0, thumb = 0, most = 0, last = '';
    const count = { kept: 0, tile: 0, face: 0 };
    // (what each of them did, in words, and what SCOUT-W7 wants to know: knocks while he was still on his way, tiles gone under him, the wind, the longest a thumb was still)
    const look = () => {
      raf = requestAnimationFrame(look);
      const e = engine.current as unknown as Inside | null, c = e?.pieces.find((q) => q.kind === 'ways') as unknown as WaysPiece | undefined;
      if (!e || !c) return;
      if (was !== c) { was = c; seen = 0; from = e.gameTime; thumb = e.gameTime; most = 0; count.kept = count.tile = count.face = 0; }
      const k = JSON.stringify([e.input.state.left, e.input.state.right, e.input.state.up, e.input.state.jumpHeld, e.input.state.punchPressed]);
      if (k !== last) { last = k; if (!c.runs[0].ended) most = Math.max(most, e.gameTime - thumb); thumb = e.gameTime; } else if (k.includes('true')) thumb = e.gameTime;
      if (e.gameTime - from > 5) setTold(false);
      for (; seen < c.log.length; seen++) {
        const q = c.log[seen], say = SAID[q.what];
        if (q.what === 'kept') count.kept++; else if (q.what === 'gone') count.tile++; else if (q.what === 'left it') count.face++;
        if (say) lines.current.push(`${(q.t - from).toFixed(1).padStart(6)} s  ${say.replace('#', q.id)}`);
        if (q.what === 'both up') { const s = (q.t - from).toFixed(0); lines.current.push(`  UP, ${s} s. Knocks while he was on his way: ${count.kept}. Tiles gone: ${count.tile}. Blown off the face: ${count.face}. Longest the thumb was still: ${most.toFixed(1)} s`); setTime(`${s} seconds`); setTimeout(() => setDone(true), 1400); }
      }
    };
    raf = requestAnimationFrame(look);
    (window as unknown as { __toy?: unknown }).__toy = { engine: () => engine.current };
    return () => { cancelAnimationFrame(raf); engine.current?.stop(); };
  }, [start]);

  return (
    <div className="ft">
      <canvas ref={canvas} className="ft-canvas" />
      {begun && !done && <ControlSwitch inputEngine={input} world={7} />}
      <button type="button" className="ft-chip" aria-label="Switch" aria-expanded={open} onClick={() => setOpen(!open)}>•••</button>
      {begun && told && !done && !log && !open && <p className="ft-line">{LINE}</p>}
      {!begun && (
        <div className="ft-over">
          <div className="ft-card ft-first">
            <p className="ft-who">{WHO}</p>
            <p>{BEFORE}</p>
            <button type="button" className="ft-again" onClick={() => { setBegun(true); start(); }}>Play</button>
          </div>
        </div>
      )}
      {open && (
        <div className="ft-card ft-pick" role="dialog" aria-label="Settings">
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
          <div className="ft-card ft-first">
            <p>{AFTER} {time}</p>
            <button type="button" className="ft-again" onClick={() => start()}>Play again</button>
          </div>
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
.ft { position: fixed; inset: 0; overflow: hidden; background: #7b3f55; user-select: none; -webkit-user-select: none; font: 600 15px/1.3 'Outfit', sans-serif; color: #26262b; }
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
.ft-first { display: grid; gap: 14px; justify-items: center; max-width: 320px; text-align: center; font-size: 18px; } .ft-first p { margin: 0; } .ft-first .ft-who { font-size: 15px; white-space: nowrap; }
.ft .ft-again { min-height: 72px; padding: 0 28px; font-size: 20px; background: #fffbe8; }
.ft-log { display: flex; flex-direction: column; gap: 10px; width: 100%; max-width: 640px; max-height: 100%; }
.ft-log pre { margin: 0; overflow: auto; flex: 1; min-height: 60px; white-space: pre-wrap; font: 13px/1.45 ui-monospace, monospace; user-select: text; -webkit-user-select: text; }
`;
