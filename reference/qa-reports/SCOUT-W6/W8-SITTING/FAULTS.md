# World 8 in one sitting: faults as they come (SCOUT-W6, Sat 12-26, begun 4:08 PM ET)
Built game, b8005047127bcfefcdc509f79412f42bd8a34d2e, Normal, by touch. The sitting still runs; the whole read follows.

1. **8-3, the joke at the start stops after its first line** (1-the-joke-stops.jpg: 9 s, 45 s and 65 s after he tapped her card away; nobody answers). Four lines are written (src/game/wayside.ts, world 8, 3): "Flicker, go see if that branch is safe." / "You're faster." / "I'm resting." / "You're hovering." Only the first is ever seen: with a tap, without a tap, standing still over a minute, running on.
   Why (watched in the page's own queue): the reply is sent as her card ends, and dropped at once, because its speaker is Flicker and Flicker is not on this level (DotGuide.tsx voiceless, speaker.ts speakerOn). Each reply hangs on the one before, so the rest goes too.
