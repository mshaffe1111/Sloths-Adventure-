import React from 'react';
import { PaintedIcon, paint, type AnyIcon } from './icons/PaintedIcon.tsx';

/** one picture tile: a painted icon in a coloured medallion, a name on one line, a short line under it */
export const MenuTile: React.FC<{ icon: AnyIcon; name: string; line: React.ReactNode; onClick: () => void; title?: string; className?: string; badge?: React.ReactNode }> = ({
  icon,
  name,
  line,
  onClick,
  title,
  className,
  badge,
}) => (
  <button type="button" className={`pm-tile${className ? ` ${className}` : ''}`} onClick={onClick} title={title}>
    <span className="pm-tile-ic">
      <PaintedIcon name={paint(icon)} size="100%" />
    </span>
    <span className="pm-tile-t">
      <b>{name}</b>
      <small aria-live={className?.includes('pm-hint') ? 'polite' : undefined}>{line}</small>
    </span>
    {badge}
  </button>
);

/** the sound row of the settings: the mute board and the two volume bars */
export const SoundSetting: React.FC<{ isMuted: boolean; onToggleMute: () => void; keyTitle?: string; sliders: React.ReactNode }> = ({ isMuted, onToggleMute, keyTitle, sliders }) => (
  <div className="pm-sound">
    <div className="pm-sound-h">
      <span className="flex items-center gap-2">
        <span className="pm-set-ic" aria-hidden="true">
          <PaintedIcon name={isMuted ? 'mute' : 'sound'} size={26} />
        </span>
        Sound
      </span>
      <button type="button" className="pm-mute" aria-pressed={isMuted} onClick={onToggleMute} title={keyTitle}>
        {isMuted ? 'Muted: tap to unmute' : 'Mute all'}
      </button>
    </div>
    {sliders}
  </div>
);
