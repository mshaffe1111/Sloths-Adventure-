import { PaintedIcon, paintedUrl } from './icons/PaintedIcon.tsx';
import React, { useEffect, useRef, useState } from 'react';

import { bossSegmentCount } from '../game/bossHits.ts';

// (the counting lives in bossHits.ts, so the bar and the "what came off" pop over a hit always agree)
export { bossSegmentCount };

interface BossHudProps {
  name: string;
  hp: number;
  maxHp: number;
  phase: number;
  /** one segment per hit, when the boss says how many hits it takes */
  hits?: number;
  /** Pokey's hearts, drawn right under the bar so one glance covers both fighters */
  heroHp: number;
  heroMaxHp: number;
  /** the world's accent colour for the bar */
  accent?: string;
  /**
   * the HUD: the bar hangs on the vine with the world's colour, Pokey's hearts stay in their corner (not drawn
   * here), and the name shrinks to fit before it is cut short
   */
  vine?: boolean;
  /** short landscape (new HUD): "N hits left" becomes N with a little fist */
  compact?: boolean;
  /** the name's row starts this far in (px): the lives' plate stands there (hudLayout.ts bossNameIn) */
  nameIn?: number;
}

/** is its text wider than it is? To the part of a px: the ellipsis cuts a name half a px too wide, and whole px (scrollWidth) say it fits ("GENERAL IRON-CLA..." at 390, ENG-W5G 12-31) */
const tooWide = (el: HTMLElement): boolean => {
  const r = document.createRange();
  r.selectNodeContents(el);
  return r.getBoundingClientRect().width > el.getBoundingClientRect().width;
};

/** the boss name shrinks (down to 12 px) until it fits on its line, before the ellipsis has to cut it */
function useFitName(name: string, on: boolean, room = 0) {
  const ref = React.useRef<HTMLSpanElement>(null);
  React.useLayoutEffect(() => {
    const el = ref.current;
    if (!on || !el) return;
    el.style.fontSize = '';
    let size = parseFloat(getComputedStyle(el).fontSize) || 18;
    el.style.letterSpacing = '';
    while (size > 12 && tooWide(el)) {
      size -= 1;
      el.style.fontSize = `${size}px`;
      // (its letters stand closer as well before they get too small to read: "Night-Wing Monarch" on a 320 px phone)
      if (size <= 14) el.style.letterSpacing = '.02em';
    }
  }, [name, on, room]);
  return ref;
}

/**
 * The boss's plate: name, a bar cut into one segment per hit with a gold notch at each phase change, and Pokey's hearts
 * under it. The segments that were just lost flash white and drain away a moment later, so a hit is felt on the bar.
 */
export const BossHud: React.FC<BossHudProps> = ({ name, hp, maxHp, phase, hits, heroHp, heroMaxHp, accent = '#fb923c', vine = false, compact = false, nameIn = 0 }) => {
  const segs = bossSegmentCount(maxHp, hits);
  const per = maxHp / segs;
  const left = Math.max(0, Math.ceil(hp / per - 1e-6));

  // the ghost: the bar's old length, held for a moment, then let go
  const [ghost, setGhost] = useState(left);
  const lastLeft = useRef(left);
  useEffect(() => {
    if (left < lastLeft.current) {
      setGhost(lastLeft.current);
      const t = window.setTimeout(() => setGhost(left), 650);
      lastLeft.current = left;
      return () => window.clearTimeout(t);
    }
    lastLeft.current = left;
    setGhost(left);
    return undefined;
  }, [left]);

  // the same for Pokey's hearts: a heart just lost shows as a flash before it empties
  const [heroGhost, setHeroGhost] = useState(heroHp);
  const lastHero = useRef(heroHp);
  useEffect(() => {
    if (heroHp < lastHero.current) {
      setHeroGhost(lastHero.current);
      const t = window.setTimeout(() => setHeroGhost(heroHp), 700);
      lastHero.current = heroHp;
      return () => window.clearTimeout(t);
    }
    lastHero.current = heroHp;
    setHeroGhost(heroHp);
    return undefined;
  }, [heroHp]);

  const lowHero = heroHp <= 1 && heroHp > 0;
  const nameRef = useFitName(name, vine, nameIn);
  const notchAt = (r: number) => `${Math.round(r * 1000) / 10}%`;

  return (
    <div className={`boss-hud${vine ? ' vine' : ''}`} style={{ ['--boss-accent' as string]: accent }} role="group" aria-label={vine ? `${name}: ${left} of ${segs} hits left.` : `${name}: ${left} of ${segs} hits left. You have ${heroHp} of ${heroMaxHp} hearts.`}>
      <div className="boss-hud-name" style={nameIn ? { paddingLeft: nameIn } : undefined}>
        <span className="boss-hud-title" ref={nameRef}>{name}</span>
        {vine && compact ? (
          <span className="boss-hud-count fist" aria-hidden="true">
            <PaintedIcon name="paw" size={17} />
            {left}
          </span>
        ) : (
          <span className="boss-hud-count" aria-hidden="true">
            {left} {left === 1 ? 'hit' : 'hits'} left
          </span>
        )}
      </div>
      <div className="boss-hud-bar" aria-hidden="true">
        <div className="boss-hud-segs">
          {Array.from({ length: segs }).map((_, i) => {
            const on = i < left;
            const fading = !on && i < ghost;
            return <span key={i} className={`boss-seg${on ? ' on' : ''}${fading ? ' ghost' : ''}`} />;
          })}
        </div>
        {/* phase changes: one gold notch each, which lights when the boss has passed it */}
        <span className={`boss-notch${phase >= 2 ? ' passed' : ''}`} style={{ left: notchAt(0.7) }} />
        <span className={`boss-notch${phase >= 3 ? ' passed' : ''}`} style={{ left: notchAt(0.35) }} />
      </div>
      {!vine && <div className={`boss-hud-hearts${lowHero ? ' danger' : ''}`} role="img" aria-label={`Your health: ${heroHp} of ${heroMaxHp} hearts`}>
        {Array.from({ length: heroMaxHp }).map((_, i) => {
          const full = i < heroHp;
          const fading = !full && i < heroGhost;
          const thorn = heroMaxHp > 5 && i === heroMaxHp - 1;
          // the painted hearts, as on the vine HUD: berry, bramble berry (the Thorn Heart), husk; a lost one flashes as it empties
          const name = full ? (thorn ? 'thornHeart' : 'heart') : 'heartEmpty';
          return <img key={i} src={paintedUrl(name)} alt="" draggable={false} className={`pic boss-heart${fading ? ' lost' : ''}`} />;
        })}
      </div>}
    </div>
  );
};
