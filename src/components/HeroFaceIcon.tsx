import React from 'react';
import { heroSpriteEnabled } from '../game/heroSprite.ts';
import { STD_ATLAS_SIZE, STD_ATLAS_URL, stdUi } from '../game/heroStandard.ts';
import { PaintedIcon } from './icons/PaintedIcon.tsx';

/**
 * One of the painted Pokey face portraits as a small icon (the lives counter). Falls back to the drawn sloth face
 * when the classic hero is selected, so the classic look stays whole.
 */
export const HeroFaceIcon: React.FC<{ size?: number; face?: string; className?: string }> = ({ size = 20, face = 'face_happy', className }) => {
  const f = stdUi(face);
  if (!heroSpriteEnabled() || !f) {
    return (
      <span className={className} style={{ display: 'inline-flex' }} aria-hidden="true">
        <PaintedIcon name="satchel" size={size * 0.9} />
      </span>
    );
  }
  const k = size / f.w;
  return (
    <span
      className={className}
      aria-hidden="true"
      style={{
        display: 'inline-block',
        width: size,
        height: size * (f.h / f.w),
        backgroundImage: `url(${STD_ATLAS_URL})`,
        backgroundRepeat: 'no-repeat',
        backgroundSize: `${STD_ATLAS_SIZE.w * k}px ${STD_ATLAS_SIZE.h * k}px`,
        backgroundPosition: `${-f.x * k}px ${-f.y * k}px`,
      }}
    />
  );
};
