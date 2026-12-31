# How 0.10.33 was asked (REL-52, 12-31)

- **`kept.mts.txt`**: is a kept start (src/game/gen2/kept.ts) the slow way's level, three times running, and does it leave its record alone? CI asks each listed seed once, on a copy of its record; this asks the record itself, started again and again, as a player does. On `41abfe22f9`: 18 lists, 6 layouts each, both settings, 648 short starts: PASS.
- **`newtimes.py`**: the times of the test files (tools/engine/test.seconds.json) from a green run's twelve logs. GitHub's machines differ by almost two times, so each part's times are first divided by the speed of the machine it got, then averaged with the list's own.
- 3-1 is the one level that writes into its record while it is laid (gen2/dark.ts `forget`): it empties what is empty already. Harmless, and red if a record is locked against writing.
