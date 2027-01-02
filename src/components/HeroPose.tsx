import React from 'react';
import { heroSpriteEnabled } from '../game/heroSprite.ts';
import { STD_ATLAS_SIZE, STD_ATLAS_URL, stdUi } from '../game/heroStandard.ts';
import { PaintedIcon } from './icons/PaintedIcon.tsx';

/** one full painted Pokey pose (jump_up, idle_a, land...) at a chosen height in px; the classic hero shows the drawn sloth face */
export const HeroPose: React.FC<{ frame: string; height: number; className?: string; label?: string; /** shrink the pose, keeping its shape, so it is never wider than this many px */ maxWidth?: number }> = ({ frame, height: wantH, className, label, maxWidth }) => {
  const f = stdUi(frame);
  const height = f && maxWidth ? Math.min(wantH, Math.floor((maxWidth * f.h) / f.w)) : wantH;
  if (!heroSpriteEnabled() || !f) {
    return (
      <span className={className} role="img" aria-label={label} style={{ display: 'inline-flex', alignItems: 'flex-end', height }}>
        <PaintedIcon name="satchel" size={height * 0.7} />
      </span>
    );
  }
  const k = height / f.h;
  return (
    <span
      className={className}
      role="img"
      aria-label={label}
      style={{
        display: 'inline-block',
        width: f.w * k,
        height,
        backgroundImage: `url(${STD_ATLAS_URL})`,
        backgroundRepeat: 'no-repeat',
        backgroundSize: `${STD_ATLAS_SIZE.w * k}px ${STD_ATLAS_SIZE.h * k}px`,
        backgroundPosition: `${-f.x * k}px ${-f.y * k}px`,
      }}
    />
  );
};
