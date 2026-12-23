/**
 * THE MINUTE BEFORE THE FIGHT AS ONE PAGE (7-10, the Golem; ENG-W7DIG; direct/golemHarness.ts): the room, Pokey, and the hand that does what he did; no menu, no HUD, no Dot, no save. In place
 * of App.tsx in the toy's own build only (python3 tools/testlink/build.py --toy golem; vite.testlink.config.ts); never in the game. Nothing on the page says what to do. A chip, top left,
 * holds start again, the setting, the breath's sound and what was done, written down.
 */
import React from 'react';
import { GameEngine } from '../game/engine.ts';
import { InputEngine } from '../game/inputEngine.ts';
import { ControlSwitch } from '../components/ControlSwitch.tsx';
import { startLoaded } from '../components/screenFlow.ts';
import { bootDone } from '../game/boot.ts';
import { setDifficulty } from '../game/difficulty.ts';
import { DIRECT_LEVELS } from '../game/direct/registry.ts';
import { GOLEM_TOY, golemToyLayout } from '../game/direct/golemHarness.ts';
import { threadFixtureLevel } from '../game/threadFixtureStage.ts';
import { sound } from '../game/audio.ts';
import { CopyHandPiece } from '../game/pieces/copyHandPiece.ts';

type Setting = 'normal' | 'easy';
interface Kept { when: string; setting: Setting; sound: boolean; seconds: number; line: string }
const KEY = 'golem-toy-plays';
const load = (): Kept[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') as Kept[]; } catch { return []; } };
DIRECT_LEVELS[GOLEM_TOY] = { id: GOLEM_TOY, layouts: [{ normal: golemToyLayout('normal'), easy: golemToyLayout('easy') }] };

export default function App() {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const [input] = React.useState(() => new InputEngine());
  const engine = React.useRef<GameEngine | null>(null);
  const [setting, setSetting] = React.useState<Setting>('normal');
  const now = React.useRef<Setting>('normal');
  const [open, setOpen] = React.useState(false);
  const [log, setLog] = React.useState(false);
  const [plays, setPlays] = React.useState<Kept[]>(load);
  const [muted, setMuted] = React.useState(sound.isMuted);
  const [breathes, setBreathes] = React.useState(CopyHandPiece.breathes);
  const [off, setOff] = React.useState(CopyHandPiece.off);
  const piece = () => (engine.current as unknown as { pieces: Array<{ kind: string }> } | null)?.pieces.find((q) => q.kind === 'copyHand') as CopyHandPiece | undefined;

  /** write this play down (one in which he did nothing is no play) */
  const keep = React.useCallback(() => {
    const q = piece();
    if (!q?.told.length) return;
    const k: Kept = { when: new Date().toLocaleString(), setting: now.current, sound: !sound.isMuted, seconds: Math.round(q.it.t), line: q.told.map((w) => `${w.t.toFixed(1)} ${w.what}`).join(', ') };
    setPlays((was) => {
      const next = [...was, k].slice(-40);
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage blocked: kept while the page is open */ }
      return next;
    });
  }, []);
  const start = React.useCallback((s: Setting) => {
    if (!canvas.current) return;
    keep();
    engine.current?.stop();
    sound.cutBreath();
    now.current = s;
    setSetting(s); setOpen(false); setLog(false);
    setDifficulty(s);
    input.clearAll();
    const none = () => {};
    const e = new GameEngine(canvas.current, { ...threadFixtureLevel(GOLEM_TOY), unlocked: true }, input, { onProgressUpdate: none, onDefeat: () => start(now.current), onGuide: none, onFatal: none, onVictory: none } as unknown as ConstructorParameters<typeof GameEngine>[3]);
    engine.current = e;
    startLoaded(e, false);
    // (the hall is still: not a sound but his own)
    sound.storyMusic('silence');
  }, [input, keep]);
  React.useEffect(() => {
    bootDone();
    start('normal');
    (window as unknown as { __toy?: unknown }).__toy = { engine: () => engine.current };
    return () => { engine.current?.stop(); };
  }, [start]);

  const all = plays.map((k, i) => `PLAY ${i + 1}, ${k.when}, ${k.setting === 'easy' ? 'Easy' : 'Normal'}, ${k.seconds} s, sound ${k.sound ? 'on' : 'off'}\n${k.line}`).join('\n\n');
  return (
    <div className="ft">
      <canvas ref={canvas} className="ft-canvas" />
      <ControlSwitch inputEngine={input} world={7} />
      <button type="button" className="ft-chip" aria-label="Start again, and switches" aria-expanded={open} onClick={() => setOpen(!open)}>•••</button>
      {open && (
        <div className="ft-card ft-pick" role="dialog" aria-label="Switches">
          <button type="button" onClick={() => start(now.current)}>Start again</button>
          <div className="ft-row">{(['normal', 'easy'] as const).map((s) => <button type="button" key={s} className={setting === s ? 'on wide' : 'wide'} onClick={() => start(s)}>{s === 'easy' ? 'Easy' : 'Normal'}</button>)}</div>
          <button type="button" onClick={() => { sound.toggleMute(); setMuted(sound.isMuted); }}>{muted ? 'Sound is off' : 'Sound is on'}</button>
          <button type="button" onClick={() => { CopyHandPiece.breathes = !CopyHandPiece.breathes; sound.cutBreath(); setBreathes(CopyHandPiece.breathes); }}>{breathes ? 'You hear it breathe' : 'Its breath is silent'}</button>
          <button type="button" onClick={() => { CopyHandPiece.off = !CopyHandPiece.off; setOff(CopyHandPiece.off); start(now.current); }}>{off ? 'It hops where he took off' : 'It hops where he landed'}</button>
          <button type="button" onClick={() => { keep(); setLog(true); setOpen(false); }}>Plays: {plays.length}</button>
        </div>
      )}
      {log && (
        <div className="ft-over">
          <div className="ft-card ft-log" role="dialog" aria-label="The plays written down">
            <pre>{all || 'No play yet.'}</pre>
            <div className="ft-row">
              <button type="button" className="wide" onClick={(ev) => { const b = ev.currentTarget; void navigator.clipboard?.writeText(all).then(() => { b.textContent = 'Copied'; }, () => { b.textContent = 'Hold the text to copy'; }); }}>Copy</button>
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
.ft { position: fixed; inset: 0; overflow: hidden; background: #2b2f38; user-select: none; -webkit-user-select: none; font: 600 15px/1.3 'Outfit', sans-serif; color: #26262b; }
.ft-canvas { width: 100%; height: 100%; display: block; touch-action: none; }
.ft button { font: inherit; color: inherit; min-height: 44px; min-width: 44px; border: 2px solid #8e8e97; border-radius: 10px; background: #f1f1f4; padding: 0 12px; }
.ft button.on { background: #26262b; color: #fffbe8; border-color: #26262b; }
.ft button:focus-visible { outline: 3px solid #ffd98a; outline-offset: 2px; }
.ft button.wide { flex: 1; }
.ft .ft-chip { position: absolute; z-index: 80; left: calc(env(safe-area-inset-left, 0px) + 10px); top: calc(env(safe-area-inset-top, 0px) + 10px); opacity: 0.8; }
.ft-card { background: #fff; border-radius: 14px; padding: 12px; box-shadow: 0 4px 18px rgba(0, 0, 0, 0.35); }
.ft-pick { position: absolute; z-index: 80; left: calc(env(safe-area-inset-left, 0px) + 10px); top: calc(env(safe-area-inset-top, 0px) + 62px); display: grid; gap: 8px; min-width: 230px; max-height: calc(100% - 74px); overflow: auto; }
.ft-row { display: flex; gap: 8px; align-items: center; }
.ft-over { position: absolute; inset: 0; z-index: 70; display: flex; align-items: center; justify-content: center; padding: 64px 12px 16px; background: rgba(43, 47, 56, 0.7); }
.ft-log { display: flex; flex-direction: column; gap: 10px; width: 100%; max-width: 640px; max-height: 100%; }
.ft-log pre { margin: 0; overflow: auto; flex: 1; min-height: 60px; white-space: pre-wrap; font: 13px/1.45 ui-monospace, monospace; user-select: text; -webkit-user-select: text; }
@media (orientation: landscape) { .ft-pick { grid-template-columns: 1fr 1fr; min-width: 440px; } }
`;
