import React from 'react';
import { PaintedIcon, paint, type AnyIcon } from '../icons/PaintedIcon.tsx';
import { MenuPage } from './MenuPage.tsx';
import { useBack } from './useBack.ts';
import './nav.css';

/**
 * The shared way out of every screen and pop-up (menus-nav, the rule Matt approved 2026-10-31):
 *  1. every screen has a Back button in the same top-left spot, and Android's Back does the same thing (BackButton);
 *  2. every pop-up closes the same three ways: the X at its top-right, a tap outside it, and Android's Back (Popup);
 *  3. leaving a stage asks "are you sure?" when progress would be lost (ConfirmDialog).
 * Each one puts its handler on the back stack (backStack.ts) while it is shown, so the phone's Back always does what the newest
 * thing on screen would do. Use these, never a hand-made X or a back chip, so every screen exits the same way.
 */

export { useBack };

/**
 * A screen's Back: the round painted token with an arrow, and the place it goes on a wooden tag beside it ("Start Screen",
 * "World Map"), always at the top-left, clear of the notch. Android's Back does the same.
 */
export const BackButton: React.FC<{ to: string; onBack: () => void; className?: string; icon?: AnyIcon }> = ({ to, onBack, className, icon }) => {
  useBack(onBack);
  return (
    <button type="button" className={`nv-back${className ? ` ${className}` : ''}`} onClick={onBack} aria-label={`Back to ${to}`}>
      <span className="nv-back-tok" aria-hidden="true">
        <PaintedIcon name={icon ? paint(icon) : 'back'} size={26} />
      </span>
      <span className="nv-back-tag">{to}</span>
    </button>
  );
};

/**
 * A pop-up: the same frame as every menu (MenuPage.tsx), only as high as what is in it, or the whole height for a list (`wide`). It closes the three same ways: the X, a tap beside
 * the card, and Android's Back. It always hangs on <body>: inside another card (Settings) that card's filter made itself the screen for it, so "Start a new game?" was squeezed into
 * the Settings card, its title cut and its second answer hidden (1-1-2027).
 */
export const Popup: React.FC<{
  title: React.ReactNode;
  /** what a screen reader calls it */
  label: string;
  onClose: () => void;
  children: React.ReactNode;
  /** a small line over the card's content */
  kicker?: React.ReactNode;
  /** buttons at the foot of the card */
  footer?: React.ReactNode;
  /** a list or a grid: the whole height */
  wide?: boolean;
  className?: string;
  /** above another pop-up (a confirm over Settings) */
  top?: boolean;
}> = ({ title, label, onClose, children, kicker, footer, wide, className, top }) => (
  <MenuPage title={title} label={label} onClose={onClose} top={kicker && <div className="mf-kicker">{kicker}</div>} foot={footer} small={!wide} className={className} over={top}>
    {children}
  </MenuPage>
);

/**
 * "Are you sure?" The safe answer (stay) is the big green board and has the focus; the answer that loses something is the smaller
 * wooden one under it. The X, a tap outside and Back all mean the safe answer.
 */
export const ConfirmDialog: React.FC<{
  title: string;
  body: React.ReactNode;
  /** the safe answer: "Keep playing" */
  stay: string;
  /** the answer that loses something: "Yes, leave" */
  go: string;
  onStay: () => void;
  onGo: () => void;
}> = ({ title, body, stay, go, onStay, onGo }) => (
  <Popup title={title} label={title} onClose={onStay} top className="nv-confirm">
    <p className="nv-confirm-p">{body}</p>
    <button type="button" className="pm-go nv-confirm-stay" autoFocus onClick={onStay}>
      <PaintedIcon name="play" size={22} />
      {stay}
    </button>
    <button type="button" className="st-btn nv-confirm-go" onClick={onGo}>
      {go}
    </button>
  </Popup>
);

/**
 * A big round leaf button with its name under it: the title's own leaf tokens (World Map, Story, How to Play), for the bottom row of
 * the map and any screen that needs a few labelled ways on.
 */
export const LeafButton: React.FC<{ icon: AnyIcon; name: string; onClick: () => void; badge?: React.ReactNode; className?: string }> = ({ icon, name, onClick, badge, className }) => (
  <button type="button" onClick={onClick} className={`ttl-leaf nv-leaf${className ? ` ${className}` : ''}`}>
    <span className="ttl-leaf-ic">
      <PaintedIcon name={paint(icon)} size="118%" className="ttl-obj" />
      {badge}
    </span>
    {name}
  </button>
);

/** the round painted token for a screen's top-right corner (Settings, sound): the title's own */
export const CornerToken: React.FC<{ icon: AnyIcon; label: string; onClick: () => void; pressed?: boolean }> = ({ icon, label, onClick, pressed }) => (
  <button type="button" className="ttl-token bare" onClick={onClick} aria-label={label} title={label} aria-pressed={pressed}>
    <PaintedIcon name={paint(icon)} size="100%" />
  </button>
);
