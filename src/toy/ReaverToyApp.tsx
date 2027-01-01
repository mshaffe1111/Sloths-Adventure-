/** 6-10, HIS OWN LUNCH, played: python3 tools/testlink/build.py --toy reaver (direct/lunchHarness.ts; ENG-W6BASKET) */
import React from 'react';
import { REAVER_TOY, reaverLayout } from '../game/direct/lunchHarness.ts';
import { GuardianPage, type GuardPlaces } from './GuardianPage.tsx';

const PLACES: GuardPlaces = [['Make him spear his own lunch!', REAVER_TOY, reaverLayout]];
export default function App() { return <GuardianPage places={PLACES} />; }
