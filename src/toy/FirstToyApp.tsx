/** THE FIRST SLEEP AND THE FIRST LETTING GO AS ONE PAGE (8-1's beats 1 to 3, gray), on the sleep toy's page. No line at the start: it is to happen to him. build.py --toy first */
import React from 'react';
import { SleepPage } from './SleepToyApp.tsx';
import { FIRST_TOY, firstToyLayout } from '../game/direct/walkHarness.ts';

const ROW = { id: FIRST_TOY, lay: firstToyLayout, start: '' };
export default function App() { return <SleepPage row={ROW} />; }
