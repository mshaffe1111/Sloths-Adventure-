/** WHO'S HIGHER?: 4-10 anew, gray, all three rounds: python3 tools/testlink/build.py --toy eagle (direct/eagleHarness.ts; ENG-W5G) */
import React from 'react';
import { EAGLE_TOY, eagleLayout } from '../game/direct/eagleHarness.ts';
import { GuardianPage, type GuardPlaces } from './GuardianPage.tsx';

const PLACES: GuardPlaces = [['Her cliff', EAGLE_TOY, eagleLayout]];
export default function App() { return <GuardianPage places={PLACES} />; }
