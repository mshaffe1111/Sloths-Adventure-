/** 5-10 IN GRAY, played: her three tables, one cup and then two: python3 tools/testlink/build.py --toy tea (direct/teaHarness.ts; ENG-W89) */
import React from 'react';
import { TEA_TOY, teaLayout } from '../game/direct/teaHarness.ts';
import { GuardianPage, type GuardPlaces } from './GuardianPage.tsx';

const PLACES: GuardPlaces = [['Catch her cups!', TEA_TOY, teaLayout]];
export default function App() { return <GuardianPage places={PLACES} />; }
