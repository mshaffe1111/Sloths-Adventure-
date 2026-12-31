/** 9-9 IN ITS PAINT AS ONE PAGE (ART-W6; direct/hoardHarness.ts hoardPaintLayout): python3 tools/testlink/build.py --toy w99p. All it says and asks is the gray page's own (HoardToyApp.tsx) */
import React from 'react';
import { HOARD_PAINT_TOY, hoardPaintLayout } from '../game/direct/hoardHarness.ts';
import type { Way99 } from '../game/direct/level99.ts';
import { LINE, TOY } from './HoardToyApp.tsx';
import { ToyPage, type Toy } from './ToyPage.tsx';

const PAINTED: Toy = { ...TOY, id: HOARD_PAINT_TOY, lay: (way, setting) => hoardPaintLayout(setting, way as Way99) };
export default function App() { return <><ToyPage toy={PAINTED} /><style>{LINE}</style></>; }
