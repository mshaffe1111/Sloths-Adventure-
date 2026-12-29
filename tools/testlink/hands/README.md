# Hands for handplay.mjs (W8-PITCH-1, 12-24)
Rough scripts that played World 8's gray toys through `../handplay.mjs`. They read where things stand from the page, so they are eyes and thumbs, not proof that a child can.
`me.mjs` the thumbs (two of them: one steers, one flicks; one finger alone fails today: a quick flick up that starts on the middle or right half goes deaf to sideways, a fault of the live touch code that READ-1 found, to be cured after World 7) · `run.mjs` leaf to leaf (8-1) · `moth.mjs` 8-5 · `troop.mjs` (two thumbs), `one.mjs` (one thumb), `babies2.mjs` 8-3 · `herd2.mjs` with `hb.mjs` 8-7 whole (`herd.mjs`: its first look) · `v.mjs` on to a vine · `push.mjs` off it: a held push hops him off, so does a slanted flick (`leave.mjs`); a straight one climbs · `tree.mjs`, `rock.mjs` (the cradle) 8-8.
Start handplay.mjs on a port first; each script's arguments stand in its first lines. Some have a port or a level's place written in.
A trap: `run.mjs` walks to the edge of anything wider than 130 px before it leaps, so on a wide leaf the look is longer than the number given (it cost 8-1 a false "too tight").

`moth5.mjs <port> <name> <secs> <late ms> <jitter ms> [film|trace]`: the whole of 8-5 (the moth), or its last gap: takes her, throws her when a bud glows,
meets her again, lands. `HOLD=1` keeps the thumb to the right while she drops; without it the hand leans back over her. `FIRST=1` stops at the first fall.
`moth7.mjs` is moth5 for the build of 12-25 on (flicks lifted, presses again when he is held); `LEAN=-1` / `LEAN=0` after the second push: thumb hard left / off the glass. Choose "The last gap, and the moon" in the menu first.
`moon.mjs <port> <name> <lip x> one|two`: from the last bank, jumps at the lip into the moon and times it to the end.

8-3 with the pale one: `chain.mjs <port> <name> <react ms> <secs> <a picture every s, 0 none>` answers whoever truly asks (the piece's own log), so it is never fooled by itself;
`BAIT=n` grabs the pale one n times, `RIGHT=1` flicks at every right end and never looks, `TILL=x` stops once he stands past x. `slow.mjs` her theft, a picture every 67 ms; `still.mjs` thumbs off.

8-4 (home by the flowers), folder `w84`: `f84.mjs <port> <name> '<js>'` runs the js with these to hand: `out(take)` the road out, `rideW([ms after each landing], secs, pictures)` the way home from head to head
(`DIR` 1 right, -1 left), `fwd(x)`, `back()`, `falls(edge)`, `say(words)`. `whole.js` is both roads unbroken with the times. No semicolons inside a `read`: handplay splits moves on them.

8-8 whole: `tree3.mjs <port> <name> <secs> yes` (it goes on where he stands, so a long tree can be played in sittings; `T0=<page second it began>` keeps one clock, `FILM=1` a picture a second, `STOPN=n` stops at n in bed).
It sees a pair lying side by side as one, gets behind it and rolls it; `OLD=1` leaves that out. `harpy.mjs` bumps her slowly, `watch.mjs` only looks at her.
`w84/greedy.js` takes every flower on the long road out, to the tree; `w84/short.js` the short road and home (set LAND and TAKE before it).
`w84/dark.js` the way home in the dark, `w84dark` (before it: `let SECS=60,EVERY=0.45,MISSAT,MISSN=0,WAIT=300;`, MISSAT=n lets the n-th beat go). `TAP=1` makes every flick a tap.

8-7 "The slow one": `slowone.mjs PORT name 2 1 690 300 up 2 8` waits till the small one is on him past x 690, then flicks up 300 ms later.

8-9: `wood.mjs` plays a list of steps, e.g. `'x700;call;w1500;hop:1262:805:1;hang:4450:5000'` (run to, call, wait, one hop, hang on the flower leaning). It prints who is called, taken, set down and brought home. `flower.mjs PORT name X` tries every way to hold on to the flower at X and to let go.

8-10, folder `w810`. Its page needs `#two` for round two: serve the built folder (`python3 -m http.server`) and give handplay.mjs the address with `#two`.
- `dream2.mjs` round two (build 2d31263e8 on): `near` / `far` flower, `LOW=1` takes the low road under her, `STAY=14` stands still by her, `NOHIDE=1` does not hide when she comes. `three.mjs` round three: hangs at ring 0-2 (build 565269efd on; it climbs to ring 1) and waits, `ONE=1` stops after one page (late `-1`), or hops as she lands (late in ms); `HOLD=1` keeps a thumb on, `HOLD=1 DARE=0.6` lifts it that many s before she lands. Both play `#all`, after `bat3.mjs` has won round one. `petal.mjs` hangs on the flower over him, thumb on (1) or lifted (0), and lets go after MS.
`bat3.mjs <port> <name> <secs> <near px> <listen ms> <film s>` round one: thumb on till she is so near, off, listens, runs, jumps. `two.mjs <port> <name> <secs> <film s>` round two through the flowers.
`look2.mjs` thumb on/off by a plan, with the log; `leap.mjs` a jump and when he lets go.
`plain88.mjs <built folder>`: 8-8 in an ordinary browser, clock running, everybody put to bed: is Dot drawn at the end? (A picture not on the toy page's keep list is a clear pixel.)

9-10, folder `w910`: `dr.mjs <port> <mode> [react s] [secs]` plays round one of the first toy (c73986db1): `ordinary`, `quick`, `curious` (stands still till the eyes are up), `eager` (a tap a second), `still`. It prints each stone, each word and when the eyes are up.
`w910/dr2.mjs <port> <mode> <tap when so near, px, or late s> [secs]`: round two (03459a995), chosen in the page's menu first. `near`, `child`, `slow` (a child 0.1 s late) watch the coal and hop to the stone with the light; `pro`, `eager`, `mash`, `stay`, `blind`, `still`.

5-10, folder `tea`: `tea.mjs <port> <react s> <first|soonest> <pull|walk> [secs] [round to stop after]` catches her cups in rounds one and two (404e758b7): which of two he goes for, and how he gets one table lower. It prints every cup, every word, how long he only stood.
`w910/dr3.mjs <port> <mode> [late s] [secs] [picture every s]`: round three (3c8932069), chosen in the menu first. `good` plays it as it is meant; `tapper`, `hopper`, `runner` do one thing only; `still` nothing.
