import React, { useRef, useEffect } from 'react';
import { InputEngine } from '../game/inputEngine.ts';
import { TouchGestures, applyTouchSensitivity } from '../game/touchGestures.ts';
import { steerHand, subscribeControls, touchSensitivity } from '../game/controlPrefs.ts';
import { jumpHelp } from '../game/jumpHelp.ts';
import { recorder } from '../game/playRecorder.ts';
import { refinedControls } from '../game/refinedControls.ts';
import { CircleTrace } from '../game/circleTrace.ts';
import { TouchMarks, touchMarksOn, showTouches, subscribeShowTouches } from '../game/touchMarks.ts';
import { TouchFeedback } from './TouchFeedback.tsx';
import { cardTrail, touchTime } from '../game/dotCardHit.ts';

/** a finger that stays within this many CSS px of where it went down, for this long, is held still (the carving's slow way) */
const STILL_PX = 14;
const STILL_MS = 400;
/** at the carving spot, a still tap this short, or a still finger held this long, is a try at the carving (meecaPlay.ts HOLD_AFTER_TRIES) */
const TRY_TAP_MS = 350;
const TRY_HOLD_MS = 700;

/**
 * The whole screen is the controller. There are no buttons.
 *
 *  A slow slide steers from anywhere; a quick flick is a kick or a jump; a tap punches (or jumps, with nothing close: touchGestures.ts); a hold is a mega.
 *  In Meeca's stage, standing at a trunk, a finger tracing a circle carves (circleTrace.ts): only there, so it never fights the rest.
 *  The rules (and the forgiveness) live in game/touchGestures.ts.
 *
 * Both thumbs work at once, so you can run with one and jump or punch with the other.
 */


interface TouchControllerProps {
  inputEngine: InputEngine;
  /** the world being played: "Show touches" on Auto shows the marks in World 1 (touchMarks.ts) */
  world: number;
}

export const TouchController: React.FC<TouchControllerProps> = ({ inputEngine, world }) => {
  // the marks under the fingers (CT-14)
  const marks = useRef(new TouchMarks());
  const [show, setShow] = React.useState(() => showTouches());
  useEffect(() => subscribeShowTouches(() => setShow(showTouches())), []);
  // the recogniser holds all the rules (see touchGestures.ts); this component only feeds it fingers
  const gestures = useRef<TouchGestures | null>(null);
  if (!gestures.current) {
    gestures.current = new TouchGestures(
      {
        // each decision also goes to the control-test recorder (it does nothing unless the test is running)
        move: (d) => { recorder.intent('move', d); inputEngine.triggerTouchMove(d); },
        duck: (on) => { recorder.intent('duck', on ? 1 : 0); inputEngine.triggerTouchDuck(on); },
        jumpPress: (lean, slant) => { recorder.intent('jump'); inputEngine.triggerTouchUp(lean ?? 0, undefined, slant ?? 0); },
        jumpRelease: () => { recorder.intent('jumpUp'); inputEngine.releaseTouchUp(); },
        punch: (hold) => { recorder.intent('punch'); inputEngine.triggerTouchPunch(hold); },
        punchCancel: () => { recorder.intent('punchCancel'); inputEngine.triggerTouchPunchCancel(); marks.current.takeBack('punch'); },
        kick: (dir) => { recorder.intent('kick', dir ?? 0); inputEngine.triggerTouchKick(dir ?? 0); },
        mega: () => { recorder.intent('mega'); inputEngine.triggerTouchMega(); },
        branch: (way) => { recorder.intent('branch', way); inputEngine.triggerBranch(way); }, // [ENG-W9FIRE]
        pull: (home) => { recorder.intent('pull'); inputEngine.triggerPull(home); }, // [ENG-W9FIRE]
        climb: (d) => { recorder.intent('climb', d); inputEngine.triggerTouchClimb(d); },
        feedback: (kind, x, y) => {
          if (x !== undefined && y !== undefined) marks.current.add(kind, x, y, performance.now());
          const haptic = { jump: 15, duck: 0, punch: 20, kick: 25, mega: 35 }[kind];
          if (haptic) inputEngine.triggerHaptic(haptic);
        },
      },
      () => window.innerWidth,
      // jump help (game/jumpHelp.ts): the recogniser asks whether it is on, and whether he is in the air with a second jump to spare
      { branch: () => inputEngine.branchSide /* [ENG-W9FIRE] */, pulls: () => inputEngine.pulls /* [ENG-W9FIRE] */, calm: () => !inputEngine.branchHot, comes: () => inputEngine.branchComes, ducks: () => inputEngine.duckComes, steerHand, assist: () => jumpHelp() !== 'off', air: () => inputEngine.airJumpReady, megaReady: () => inputEngine.megaReady, refined: refinedControls, kickNear: () => inputEngine.kickNear, thumbs: () => inputEngine.thumbs, onVine: () => inputEngine.onVine, onSwing: () => inputEngine.onSwing, onRope: () => inputEngine.onRope, onNet: () => inputEngine.onNet, onDug: () => inputEngine.onDug, onField: () => inputEngine.onField, atVine: () => inputEngine.atVine, downs: () => inputEngine.downs, inCover: () => inputEngine.inCover, tapSlides: () => inputEngine.tapSlides },
    );
  }
  const G = gestures.current;
  // the sensitivity chosen in the menu scales the recogniser's distances (CT-28)
  useEffect(() => {
    applyTouchSensitivity(touchSensitivity());
    return subscribeControls(() => applyTouchSensitivity(touchSensitivity()));
  }, []);
  // a finger tracing a circle at a carving spot (Meeca's stage): once it is a circle it is the carving's, not the slide's
  const trace = useRef(new CircleTrace());
  // fingers down at the carving spot, where each went down and when: one held still there is the carving's slow way (meecaPlay.ts)
  const still = useRef(new Map<number, { x: number; y: number; t: number; tried?: boolean }>());

  // holds and undecided fingers need a clock even when the finger is perfectly still
  useEffect(() => {
    const id = window.setInterval(() => {
      const now = performance.now();
      if (G.active) G.tick(now);
      let held = false;
      if (inputEngine.carveSpot) {
        for (const f of still.current.values()) {
          if (now - f.t >= STILL_MS) held = true;
          // (held still a while at the trunk: a try at the carving)
          if (now - f.t >= TRY_HOLD_MS && !f.tried) {
            f.tried = true;
            inputEngine.noteCarveTry();
          }
        }
      }
      inputEngine.setStillFinger(held);
    }, 30);
    return () => window.clearInterval(id);
  }, [G]);

  // If the pad unmounts mid-touch (level cleared, pause), release everything so nothing stays held into the next stage.
  useEffect(
    () => () => {
      G.cancelAll();
    },
    [G],
  );

  // switching away mid-touch: the recogniser forgets its fingers too
  useEffect(() => {
    inputEngine.onFocusLost = () => G.cancelAll();
    // the game dropped every held input (a new stage): the recogniser forgets what its fingers said, not the fingers, so a thumb still on
    // the glass steers again on its next move (it only speaks when its direction changes; touchGestures.ts restate)
    inputEngine.onCleared = () => G.restate();
    // (off a climb's top to its one ledge: the thumb's lean from the climb is no push, touchGestures.ts bareTop)
    inputEngine.onBareTop = (bare) => G.bareTop(bare);
    // (which finger steers and where: a put-back's old thumb is told from a new push, freshThumb.ts)
    inputEngine.steerFinger = () => G.steerFinger();
    inputEngine.pressing = () => G.presses(performance.now()); inputEngine.pullHeld = () => G.pullHeld(); inputEngine.pullBegins = () => G.pullBegins(performance.now()); // [ENG-W9FIRE]
    return () => {
      inputEngine.onFocusLost = null;
      inputEngine.onCleared = null;
      inputEngine.onBareTop = null;
      inputEngine.steerFinger = null;
      inputEngine.pressing = inputEngine.pullHeld = inputEngine.pullBegins = null;
    };
  }, [G, inputEngine]);

  // safety net: when every finger is up, nothing may stay held
  useEffect(() => {
    const onEnd = (e: TouchEvent) => {
      if (e.touches.length === 0) {
        G.cancelAll();
        trace.current.clear();
      }
    };
    window.addEventListener('touchend', onEnd);
    window.addEventListener('touchcancel', onEnd);
    return () => {
      window.removeEventListener('touchend', onEnd);
      window.removeEventListener('touchcancel', onEnd);
    };
  }, [G]);

  // EVERY PIXEL OF A FINGER, FROM ITS FIRST ONE (ENG-W5D, 12-30; Matt on 9-3: "it's not reactive enough"): Chrome keeps the first 15 px of a finger to itself, in case it is a tap, unless the page takes the landing for
  // its own. Of 3,802 recorded first steps half had waited 159 ms and more for the first word of a move at all, and 23 ms for these rules. React's own listener is passive and cannot say so: this one can
  const pad = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = pad.current, takes = (e: TouchEvent) => { if (e.cancelable) e.preventDefault(); };
    el?.addEventListener('touchstart', takes, { passive: false });
    return () => el?.removeEventListener('touchstart', takes);
  }, []);

  // the moment the touch really happened (the browser's own stamp), not the moment this code got to run: a janky frame used to make a
  // quick flick look slow. Falls back to the clock if the stamp is missing or from a different clock (some old browsers use the date).
  const stamp = (e: React.TouchEvent): number => touchTime(e.timeStamp, performance.now());

  // one finger's life, as the glass tells it or a card that let it go (dotCardHit.ts setGame)
  const fingerDown = (id: number, x: number, y: number, now: number, r = 0) => {
    recorder.touch('d', id, x, y, now, r);
    G.down(id, x, y, now);
    inputEngine.glass.down(id, x, y, now); // (ENG-W6LEAF: stick.ts)
    trace.current.down(id, x, y);
    still.current.set(id, { x, y, t: now });
  };
  const fingerMove = (id: number, x: number, y: number, now: number) => {
    recorder.touch('m', id, x, y, now);
    inputEngine.glass.move(id, x, y, now); // (ENG-W6LEAF)
    const sf = still.current.get(id);
    if (sf && Math.hypot(x - sf.x, y - sf.y) > STILL_PX) still.current.delete(id);
    if (inputEngine.carveSpot) {
      const was = trace.current.circling(id);
      const rad = trace.current.move(id, x, y);
      // (the moment it becomes a circle, the slide it started as lets go: no walk, no jump, no kick when it lifts)
      if (!was && trace.current.circling(id)) G.cancelFinger(id, now);
      if (rad > 0) inputEngine.addCircle(rad);
    }
    // (a circling finger stays the carving's until it lifts, even once the trunk is cut: QA 2026-10-31, the circles still going round
    // after the last stroke steered her away from the trunk)
    if (trace.current.circling(id)) return;
    G.move(id, x, y, now);
  };
  const fingerCancel = (id: number, now: number) => {
    recorder.touch('c', id, 0, 0, now);
    inputEngine.glass.up(id); // (ENG-W6LEAF)
    G.cancelFinger(id, now);
    trace.current.up(id);
    still.current.delete(id);
  };
  const fingerUp = (id: number, x: number, y: number, now: number) => {
    recorder.touch('u', id, x, y, now);
    inputEngine.glass.up(id); // (ENG-W6LEAF)
    if (!trace.current.circling(id)) G.up(id, x, y, now);
    // (a short tap that stayed put, at the trunk: a try at the carving that carved nothing)
    const sf = still.current.get(id);
    if (sf && inputEngine.carveSpot && !trace.current.circling(id) && performance.now() - sf.t <= TRY_TAP_MS) inputEngine.noteCarveTry();
    trace.current.up(id);
    still.current.delete(id);
  };
  // a thumb that went down on a card and is no tap is one like any other (it closes over nothing that changes but these)
  useEffect(() => {
    cardTrail.setGame({
      down: (id, x, y, t) => {
        inputEngine.source = 'gesture';
        fingerDown(id, x, y, t);
      },
      move: fingerMove,
      up: fingerUp,
      cancel: fingerCancel,
    });
    return () => cardTrail.setGame(null);
  }, [G, inputEngine]); // eslint-disable-line react-hooks/exhaustive-deps

  const onStart = (e: React.TouchEvent) => {
    inputEngine.source = 'gesture';
    const now = stamp(e);
    // (a finger whose lift was never reported is let go: it must not hold the steering, CT-16)
    G.keepOnly(Array.from(e.touches, (t) => t.identifier), now);
    inputEngine.glass.keepOnly(Array.from(e.touches, (t) => t.identifier)); // (ENG-W6LEAF)
    cardTrail.keepOnly(Array.from(e.touches, (t) => t.identifier));
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      // (a finger on a box Dot's card was just in is the card's, never the game's: the card slid from under it, dotCardHit.ts R-165.201)
      if (cardTrail.claim(t.identifier, t.clientX, t.clientY, performance.now(), now)) continue;
      fingerDown(t.identifier, t.clientX, t.clientY, now, Math.max((t as unknown as { radiusX?: number }).radiusX || 0, (t as unknown as { radiusY?: number }).radiusY || 0));
    }
  };
  const onMove = (e: React.TouchEvent) => {
    const now = stamp(e);
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (cardTrail.owns(t.identifier)) cardTrail.move(t.identifier, t.clientX, t.clientY, now);
      else fingerMove(t.identifier, t.clientX, t.clientY, now);
    }
  };
  // a cancelled touch (a system gesture took it) is not a lift: it must not punch, kick or jump
  const onCancel = (e: React.TouchEvent) => {
    const now = stamp(e);
    for (let i = 0; i < e.changedTouches.length; i++) {
      const id = e.changedTouches[i].identifier;
      if (cardTrail.owns(id)) cardTrail.cancel(id, now);
      else fingerCancel(id, now);
    }
  };
  const onEnd = (e: React.TouchEvent) => {
    const now = stamp(e);
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (cardTrail.owns(t.identifier)) cardTrail.up(t.identifier, t.clientX, t.clientY, now);
      else fingerUp(t.identifier, t.clientX, t.clientY, now);
    }
  };

  return (
    <div
      ref={pad}
      onTouchStart={onStart}
      onTouchMove={onMove}
      onTouchEnd={onEnd}
      onTouchCancel={onCancel}
      className="fixed inset-0 pointer-events-auto z-30 select-none touch-none"
      style={{ touchAction: 'none', WebkitTouchCallout: 'none', WebkitUserSelect: 'none' }}
    >
      {touchMarksOn(world, show) && <TouchFeedback gestures={G} marks={marks.current} />}
    </div>
  );
};
