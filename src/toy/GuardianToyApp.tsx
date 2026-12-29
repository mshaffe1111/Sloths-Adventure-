/** THE GUARDIANS' BASE, played: the gray watchman, in one room with his hearts or on a way with none: python3 tools/testlink/build.py --toy guardian (direct/guardianHarness.ts; ENG-W6HERD) */
import React from 'react';
import { GUARDIAN_TOY, GUARDIAN_WAY, guardianLayout, guardianWayLayout } from '../game/direct/guardianHarness.ts';
import { GuardianPage, type GuardPlaces } from './GuardianPage.tsx';

const PLACES: GuardPlaces = [['One room, hearts', GUARDIAN_TOY, guardianLayout], ['Three posts, no hearts', GUARDIAN_WAY, guardianWayLayout]];
export default function App() { return <GuardianPage places={PLACES} />; }
