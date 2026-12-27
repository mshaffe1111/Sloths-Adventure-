# 7-9, what is to be painted: agreed so far

Everything in 7-9 but the sentries is gray and drawn in code (`src/game/hallArt.ts`, `browArt.ts`). ART-W6 comes to it after 7-7, the Golem's face and 7-10.

| piece | size (px of the world) | agreed |
|---|---|---|
| the top of a post, and of the narrow edge between two columns on every upper floor: one picture for both | 22 x 44 | ART-W6 and DIRECT-59, 12-24, 12:38 PM ET |
| the post under it, down into the shaft: a strip that runs on into itself and goes out into black | 22 x 200, over 900 px | the same |
| the Golem's hand, one master for 7-6, 7-9 and 7-10 | | ART-W6 makes it (the lead, 12-23); the marks on the hands stay till then |

The posts stay 22 px wide: wider ones would change where his feet stand and every counted play. The halls draw them themselves (`HallLaid.posts`, `art: 'kit'`), so the general painter leaves them alone: `npx tsx tools/engine/paintcheck.ts --fixture 7-59` passes.
Not agreed yet: the pieces, the doors' faces, the floors and walls, the dark inside, the great face and his body, the petals.
