/** 8-4's toys in paint (DIRECT-68): the page stays dark until its own sky and its flowers are in, as the start card holds a level (never another light first) */
import React from 'react';
import { HOME_TOY } from '../game/direct/homeFlowersHarness.ts';
import { HOME_ART } from '../game/homeFlowersArt.ts';
import { backdropReady } from '../game/paintedBackdrops.ts';

export function HomeSky({ children }: { children: React.ReactNode }) {
  const [up, setUp] = React.useState(false);
  React.useEffect(() => {
    let gone = false, tries = 0;
    HOME_ART.load();
    const look = () => { if (gone) return; if (HOME_ART.load() || ++tries > 80) setUp(true); else setTimeout(look, 50); };
    void backdropReady(8, HOME_TOY).then(look, look);
    return () => { gone = true; };
  }, []);
  return up ? <>{children}</> : <div style={{ position: 'fixed', inset: 0, background: '#0a0c1e' }} />;
}
