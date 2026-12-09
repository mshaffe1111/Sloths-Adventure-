# LEAD-1209: the lead's plays on the real page

## pagebot.mjs: how the lead plays a level to the exit (from 12-09)
- The castBots first-timer bot (tools/inspect/firsttimer.ts FirstTimerRun) decides each frame against the PAGE's own engine (vite dev).
  It gets no help: the page's start grace, Dot's cards, lives, respawns, camera and lessons are all real.
- Input goes through the game's touch path (RealPlay's real input: triggerTouchMove/Up/Climb on engine.input). Key state does not
  work here: the page re-reads it, and every jump fell short.
- A bot "rescue" (put past) counts as a fail. Dot's cards that wait are tapped after 2 s on screen. Stills come every 15 s.
- Usage: `node pagebot.mjs <stage> <kid|adult|child|middle|expert> <normal|easy> <upright|sideways> <outdir> <port> [layout] [seed]`,
  with vite dev serving the branch: `npx vite --port=<port> --strictPort --host=127.0.0.1`.
- Two of my early tries were wrong; neither was a game fault:
  - a tape replayed by clock diverged at once (the headless run has no start grace and no life-loss respawn);
  - a callback wrapper dropped the HUD's arguments and crashed the screen.

## 3-4 "The Humming Glowworms", t-direct-34 at 34833a217 (code 6cac4fcd), played 5:55 PM (CHECKED: I ran it and read the stills)
- adult, Normal, upright 390x844: SHRINE at game 146.0 s. Lives lost 0, hits 0, rescues 0, page errors 0, console errors 0.
  Pokey's closing line was on screen: "They were humming it the whole time."
- middle, Easy, sideways 844x390: SHRINE at game 168.6 s. Lives lost 0, hits 0, rescues 0, page errors 0, console errors 0.
- Seen in the stills: the grotto stretch reads very dark upright, with Pokey small in it. DIRECT-34 had already named it rough; it
  goes to the engine follow-ups (lit water surface, grotto light).
