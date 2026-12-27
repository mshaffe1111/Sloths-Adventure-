/**
 * THE GOLEM'S FIGHT AS ONE PAGE (7-10; direct/golemRingHarness.ts; DIRECT-65): the room, Pokey, his hearts, and the giant; no menu, no Dot, no save. In place of App.tsx in the toy's own build
 * only (python3 tools/testlink/build.py --toy golemfight; vite.testlink.config.ts); never in the game. A chip, top left, holds start again and the setting.
 */
import React from 'react';
import { GameEngine } from '../game/engine.ts';
import { InputEngine } from '../game/inputEngine.ts';
import { ControlSwitch } from '../components/ControlSwitch.tsx';
import { startLoaded } from '../components/screenFlow.ts';
import { bootDone } from '../game/boot.ts';
import { setDifficulty } from '../game/difficulty.ts';
import { DIRECT_LEVELS } from '../game/direct/registry.ts';
import { GOLEM_RING_TOY, golemRingLayout } from '../game/direct/golemRingHarness.ts';
import { threadFixtureLevel } from '../game/threadFixtureStage.ts';
import { heartRow } from '../game/heartRow.ts';
import { sound } from '../game/audio.ts';

type Setting = 'normal' | 'easy';
DIRECT_LEVELS[GOLEM_RING_TOY] = { id: GOLEM_RING_TOY, layouts: [{ normal: golemRingLayout('normal'), easy: golemRingLayout('easy') }] };

export default function App() {
  const canvas = React.useRef<HTMLCanvasElement>(null);
  const [input] = React.useState(() => new InputEngine());
  const engine = React.useRef<GameEngine | null>(null);
  const now = React.useRef<Setting>('normal');
  const [setting, setSetting] = React.useState<Setting>('normal');
  const [open, setOpen] = React.useState(false);
  const [hp, setHp] = React.useState(5);
  const away = React.useSyncExternalStore(heartRow.listen, () => heartRow.away);
  const start = React.useCallback((s: Setting) => {
    if (!canvas.current) return;
    engine.current?.stop();
    sound.cutBreath();
    now.current = s;
    setSetting(s); setOpen(false); setDifficulty(s); setHp(5);
    input.clearAll();
    const none = () => {};
    const e = new GameEngine(canvas.current, { ...threadFixtureLevel(GOLEM_RING_TOY), unlocked: true }, input, { onProgressUpdate: (_a: number, _b: number, _c: number, h: number) => setHp(h), onDefeat: () => start(now.current), onGuide: none, onFatal: none, onVictory: () => setOpen(true) } as unknown as ConstructorParameters<typeof GameEngine>[3]);
    engine.current = e;
    startLoaded(e, false);
    sound.storyMusic('silence');
  }, [input]);
  React.useEffect(() => {
    bootDone();
    start('normal');
    (window as unknown as { __toy?: unknown }).__toy = { engine: () => engine.current };
    return () => { engine.current?.stop(); };
  }, [start]);
  return (
    <div className="gf">
      <canvas ref={canvas} className="gf-canvas" />
      <ControlSwitch inputEngine={input} world={7} />
      <div className="gf-hearts" style={{ opacity: away ? 0 : 1 }} aria-label={away ? undefined : `${hp} hearts`}>{[0, 1, 2, 3, 4].map((i) => <span key={i} className={i < hp ? 'on' : ''}>♥</span>)}</div>
      <button type="button" className="gf-chip" aria-label="Start again, and the setting" aria-expanded={open} onClick={() => setOpen(!open)}>•••</button>
      {open && (
        <div className="gf-card" role="dialog" aria-label="Switches">
          <button type="button" onClick={() => start(now.current)}>Start again</button>
          {(['normal', 'easy'] as const).map((s) => <button type="button" key={s} className={setting === s ? 'on' : ''} onClick={() => start(s)}>{s === 'easy' ? 'Easy' : 'Normal'}</button>)}
        </div>
      )}
      <style>{CSS}</style>
    </div>
  );
}
const CSS = `
.gf { position: fixed; inset: 0; overflow: hidden; background: #2b2f38; user-select: none; -webkit-user-select: none; font: 600 15px/1.3 'Outfit', sans-serif; color: #26262b; }
.gf-canvas { width: 100%; height: 100%; display: block; touch-action: none; }
.gf button { font: inherit; color: inherit; min-height: 44px; min-width: 44px; border: 2px solid #8e8e97; border-radius: 10px; background: #f1f1f4; padding: 0 12px; }
.gf button.on { background: #26262b; color: #fffbe8; border-color: #26262b; }
.gf .gf-chip { position: absolute; z-index: 80; left: max(8px, env(safe-area-inset-left)); top: max(8px, env(safe-area-inset-top)); opacity: .8; }
.gf-hearts { position: absolute; z-index: 70; right: max(12px, env(safe-area-inset-right)); top: max(14px, env(safe-area-inset-top)); font-size: 26px; line-height: 1; color: #4b525e; transition: opacity .7s; pointer-events: none; }
.gf-hearts .on { color: #e2574c; }
.gf-card { position: absolute; z-index: 80; left: 8px; top: 60px; display: flex; flex-direction: column; gap: 8px; padding: 10px; background: #fffbe8; border-radius: 12px; }
`;
