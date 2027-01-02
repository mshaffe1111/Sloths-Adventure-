import React from 'react';
import { sound } from '../game/audio.ts';
import { VolumeBar } from './VolumeBar.tsx';

/** music and effects volume (saved on the device) */
export const Sliders: React.FC = () => {
  const [music, setMusic] = React.useState(() => sound.musicVolume);
  const [sfx, setSfx] = React.useState(() => sound.sfxVolume);
  const lastBeep = React.useRef(0);
  return (
    <>
      <VolumeBar
        id="pm-music"
        label="Music"
        value={music}
        onChange={(v) => {
          setMusic(v);
          sound.setMusicVolume(v);
        }}
      />
      <VolumeBar
        id="pm-sfx"
        label="Effects"
        value={sfx}
        onChange={(v) => {
          setSfx(v);
          sound.setSfxVolume(v);
          // a little sample so the bar is heard working
          const now = performance.now();
          if (v > 0 && now - lastBeep.current > 220) {
            lastBeep.current = now;
            sound.playJump();
          }
        }}
      />
    </>
  );
};
