/** HE'S A CAT: 3-10 anew, painted, all three rounds: python3 tools/testlink/build.py --toy cat (direct/catHarness.ts; ENG-W6HERD) */
import React from 'react';
import { CAT_TOY, catLayout } from '../game/direct/catHarness.ts';
import { GuardianPage, type GuardPlaces } from './GuardianPage.tsx';

const PLACES: GuardPlaces = [['The hall', CAT_TOY, catLayout]];
export default function App() { return <GuardianPage places={PLACES} />; }
