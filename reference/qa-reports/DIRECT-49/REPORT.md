# DIRECT-49 report: 4-9 "Nothing Climbs My Cliffs", the whole level as data (DRAFT, in progress)

## FIRST: where it stands, and the exact next step
STOPPED at 4:51 PM on the crumble ring (the lead's ruling, 4:38 PM): a miss there leaves the ledge he broke still broken when he climbs
back. The engine line is fixing it (ENG-SPIRECRUMBLE, the lead's 4:53 PM). The data work that does not hang on it is done (the lead's yes at
4:53 PM): the length, the old 4-9's tests re-found by property, directLevel49.test.ts.
NEXT STEP: when the lead names ENG-SPIRECRUMBLE's head, merge it (one merge commit) and set Easy's `crumbleAfter` on the crumbling ledges
(Floor.crumbleAfter). Then re-judge the crumble ring's rescues and the faller who glides past run C's end. Then run, in this order:
- castBots 4-9 seeds 1-40, both settings;
- seedlist --check;
- realReach and pickupCheck;
- the lines trace (traces49.sh);
- paintcheck 4-9 and the lock.
After that: ENG-FALLDRAW's merge, then drawcheck and the frame pass, then the stills.

Start 4:31 PM ET (clock, pasted). Base 2c15f3031 (t-eng-49b). Branch t-direct-49.

(Everything below is CHECKED by me, by the run and log named, unless it says REPORTED.)
