# ENG-AIRFAST: the air test, same answers, cheaper (t-eng-airfast)

Base t-eng-spire3 590cd46b7 (code 1234a6a7a). Start 3:49 PM ET 12-20 (first `date`). Every time is pasted from
`TZ=America/New_York date`; every hash from git. CHECKED = by me, on the log named (logs/ in this folder).

## FIRST: where it stands, and the exact next step
(filled at the end)

## Where the 75 s went (the profile, before any change)
lcdump --layouts 1 (204 builds), alone (logs/profile-layouts1.txt): base 6de38171b `seconds=42`, 1234a6a7a `seconds=74` (instrumented).
1234a6a7a: 2724 validateStage calls (the generator's and the dump's), 2488 walks; 1.16M airLedge + 129k airClimb asks; wallNear true
697k times -> 131,256 floods (one a take-off a walk). Inside airFrom 21.0 s: each row's free spans 12.5 s (8.67M rows x every nearby
wall), setup 4.1 s (every wall, lid and piece of the stage filtered on every flood), the flood 4.4 s. Outside it: reachOf 3.1 s (493,611
memo misses: the memo lived one check), roomOn 2.9 s, wallNear 1.5 s. GC 15.8 s vs base 3.5 s (a pair array a row).
Found after the first round: on a tall stage the floods deepen (bottom triples each re-flood) to 8-18k px under the take-off, and
physics.ts reachAt answered every height past its 8192 px table by flying a whole simulation per 2 px height: 26,936 such flights, 3.8 s
of a layouts-1 run; 3-1 alone 2.7 s of its 4.7 s. Cold per process, so a phone pays it on the first load of a tall stage.

## What changed (all exact: the same arithmetic on the same pieces, in the same order where order could matter)
- src/game/airPath.ts: `Near` (pieces by x, 256 px cells): a flood, roomOn and wallIn look only at what lies in their strip, each then
  tested exactly as before, in the items' order. `Flood` (one object a take-off): each wall keeps the one run of rows it stands beside
  (found by halving on blockBeside's own test); rows merged from the sorted tops; spans kept flat; a row's spans made the first time the
  flood comes to it; the flood goes on only until the asked landing is proved. Exact because the reached set only grows, to the same end
  whatever the order: yes only from what the whole flood also reaches, no only after it has been everywhere.
- src/game/levelCheck.ts: the air reach memo kept across checks (keyed by every input the reach reads: double, hold, glide, arcs, the
  jump's numbers), a plain number lookup; airWorld per walk; wallIn.
- src/game/physics.ts (outside the brief's file list; told the lead 4:18 PM): `fillFar` fills every height past the reach table in one
  pass per flight, as fillReach fills the table (R-165.207); simulateReach (now unused) removed.
- src/game/reachFill.test.ts: past-the-table heights equal the frozen one-height flight (every table, both ticks); the cost test RED on
  6de38171b `asking 3,900 heights past the table flew 58054091 air frames (ceiling 21600)` EXIT 1 (logs/reachfill-red-base.txt), GREEN on
  the head (logs/reachfill-head.txt).

## The bar
(filled at the end)

## Found, not mine
## Learned
## Hours and cost
