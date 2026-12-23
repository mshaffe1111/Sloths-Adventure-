/** THE SLEEPWALK AS ONE PAGE (8-1's walk, gray): the sleep toy's page (SleepToyApp.tsx) on the sleepwalk's row. The toy's own build only: build.py --toy walk */
import React from 'react';
import { SleepPage } from './SleepToyApp.tsx';
import { WALK_TOY, walkToyLayout } from '../game/direct/walkHarness.ts';

const ROW = { id: WALK_TOY, lay: walkToyLayout, start: 'Walk him to the light.' };
export default function App() { return <SleepPage row={ROW} />; }
