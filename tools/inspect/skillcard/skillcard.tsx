// The NEW SKILL! card alone, for its stills (ENG-W4 1c): the real component and the game's own style sheet on a bare page, served by the dev
// server (tools/inspect/skillcard/shoot.cjs). ?skill=glide|shimmy. Not the game: the card as the game mounts it, without the stage behind.
import '../../../src/index.css';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { SkillLearned } from '../../../src/components/SkillLearned.tsx';
import { SKILLS } from '../../../src/game/skills.ts';
const id = new URLSearchParams(location.search).get('skill') ?? 'glide';
const skill = (SKILLS as any)[id] ?? (Array.isArray(SKILLS) ? (SKILLS as any).find((s: any) => s.id === id) : null);
createRoot(document.getElementById('root')!).render(<SkillLearned skill={skill} onContinue={() => {}} />);
