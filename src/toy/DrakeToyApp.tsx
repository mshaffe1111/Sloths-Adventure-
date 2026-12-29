/** THE MAGMA DRAKE, 9-10, gray: round one and doing nothing: python3 tools/testlink/build.py --toy w910 (direct/drakeHarness.ts; ENG-W5F) */
import React from 'react';
import { DRAKE_TOY, drakeLayout } from '../game/direct/drakeHarness.ts';
import { GuardianPage, type GuardPlaces } from './GuardianPage.tsx';

const PLACES: GuardPlaces = [['The wall', DRAKE_TOY, drakeLayout]];
export default function App() { return <><GuardianPage places={PLACES} /><style>{'@media (orientation: landscape) {  .mt-line { bottom: auto; top: calc(env(safe-area-inset-top, 0px) + 10px); } .mt .mt-end { top: calc(env(safe-area-inset-top, 0px) + 14px); bottom: auto; transform: none; } }' /* (at the foot it lay on the coal) */}</style></>; }
