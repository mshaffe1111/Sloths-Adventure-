/** THE FOUR SLEEPS OF 8-1 AS ONE PAGE, in World 8's paint (direct/walkHarness.ts eveningToyLayout), on the sleep toy's page. No line at the start. build.py --toy evening */
import React from 'react';
import { SleepPage, type Row } from './SleepToyApp.tsx';
import { EVENING_TOY, eveningToyLayout } from '../game/direct/walkHarness.ts';

const ROW: Row = { id: EVENING_TOY, lay: eveningToyLayout, start: '', paint: true };
export default function App() { return <SleepPage row={ROW} />; }
