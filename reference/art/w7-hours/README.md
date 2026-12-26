# World 7's hours: the sheet (HOURS.jpg)

Ten levels, both ways up, gray drawing switched off (ART-W6's gray-off patch, scratch only). Not built in yet: no level asks for the new sets until the lead has said yes.

- Made by `tools/art/w7/hours.py` from the four painted sets we own (w7, w7dawn, w7court, w7dusk): a colour ramp by lightness for each hour, strips mirrored and recombined. No Hugging Face.
- New sets: w7long (7-3), w7rain (7-4), w7noon (7-5), w7dust (7-6), w7sunset (7-8), w7blue (7-9). Ground, wood, edge and water colours for each are in `src/game/skyHours.ts`.
- The rain is drawn behind the playfield (`scenery.ts` rainDrops), 64 small images a frame, 32 on the light setting.
- Shown as they are not today: 7-8 (scratch only: its own flat sky, its sun, the limits that hide the backdrop behind a tower, and a World 1 post drawn behind the tower are all switched off for the still).
- Still gray, painted by others or later: 7-8's tower, 7-9's halls, 7-10's room, 7-6's blocks and boards, 7-5's doors, pits and plates.
