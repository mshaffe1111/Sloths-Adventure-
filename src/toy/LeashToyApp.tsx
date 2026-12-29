/** THE KNOT: 1-10 anew, gray, all three rounds: python3 tools/testlink/build.py --toy leash (direct/leashHarness.ts; ENG-W6LIGHTS) */
import React from 'react';
import { LEASH_TOY, leashLayout } from '../game/direct/leashHarness.ts';
import { GuardianPage, type GuardPlaces } from './GuardianPage.tsx';

const PLACES: GuardPlaces = [['The hollow', LEASH_TOY, leashLayout]];
export default function App() { return <GuardianPage places={PLACES} />; }
