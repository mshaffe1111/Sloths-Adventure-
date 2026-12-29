/** THORNBARK: S-1 anew, in paint, all three rounds and the end: python3 tools/testlink/build.py --toy thorns (direct/thornHedgeHarness.ts; W8-PITCH-2) */
import React from 'react';
import { HEDGE_TOY, thornbarkLayout } from '../game/direct/thornHedgeHarness.ts';
import { GuardianPage, type GuardPlaces } from './GuardianPage.tsx';

const PLACES: GuardPlaces = [['The hollow', HEDGE_TOY, thornbarkLayout]];
export default function App() { return <GuardianPage places={PLACES} />; }
