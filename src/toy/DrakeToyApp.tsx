/** THE MAGMA DRAKE, 9-10, in paint, the whole fight: python3 tools/testlink/build.py --toy w910 (direct/drakeHarness.ts; ENG-W5F) */
import React from 'react';
import { DRAKE_TOY, drakeLayout } from '../game/direct/drakeHarness.ts';
import { whenSheetsReady } from '../game/atlasLoader.ts';
import { DRAKE_HOARD_SHEET, loadHoard } from '../game/drakeHoardPaint.ts';
import { warmDrakePaint } from '../game/drakePaint.ts';
import { GuardianPage, type GuardPlaces } from './GuardianPage.tsx';

const PLACES: GuardPlaces = [['The wall', DRAKE_TOY, drakeLayout]];
export default function App() {
  // (nobody sees a gray first picture: the page opens when his pictures are in, or after 6 s)
  const [ready, setReady] = React.useState(false); React.useEffect(() => { loadHoard(); void whenSheetsReady([...warmDrakePaint(), DRAKE_HOARD_SHEET], 6000).then(() => setReady(true)); }, []);
  if (!ready) return <div style={{ position: 'fixed', inset: 0, background: '#1b1622' }} />;
  return <><GuardianPage places={PLACES} /><style>{'@media (orientation: landscape) {  .mt-line { bottom: auto; top: calc(env(safe-area-inset-top, 0px) + 10px); } .mt .mt-end { top: calc(env(safe-area-inset-top, 0px) + 14px); bottom: auto; transform: none; } }' /* (at the foot it lay on the coal) */}</style></>; }
