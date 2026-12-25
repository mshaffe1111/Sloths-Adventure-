# 8-5 in its paint (ART-W6, 12-25), $0, no Hugging Face

Game commit 5833a462a80832a7ac9cbbb635cfee75bbabfba4, on ENG-W5F's daeb9adf6. The painted page is `--toy w85p` (stage 8-96, `?fixture=moth-paint`); the gray one, w85, is as it was. Picture: `in-the-level.webp` (nine sideways, six upright, from a whole play by ENG-W5F's own test thumb).

| Piece | From |
|---|---|
| the moth: body, back, wings, feelers, feet (`moth5.py`) | fur painted here; wings and feelers are the great moth's (moth orchids, the Dozer's feelers) in dusk gray. Eyes, brows and mouth stay the code's: they change with every push |
| the flower: five petals, violet and gold within, spent, shut round her, her bulge | painted here. Not World 5's moonflower: that one is 8-4's |
| the great moth | `../w8-moonmoth`, as made this afternoon |
| the jars | 8-4's own (w8/lantern.webp) |
| the night (`stars.py`) | ENG-W5F's starsky.py, from the mended w8sunset trees; a sky over it for the phone upright |

`pack.py` puts it all in moth5.webp, greatmoth.webp and moth5.json; `src/game/mothArt.ts` draws it, only where the stage is not gray.

Still open: World 8's lit mushrooms, green strands and drifting lights (ruled off, still on); the real moon at the very end is a plain disc; the "+100", the scribbles out of the flower and the beam over the first two are as in the gray; a way in, quiet place and way out when they are joined; drawcheck and a phone.

## The leaf roof, the ferns, the net and its bow, the sky (12-25, 4:30 PM ET, for ENG-W5F; `roof-net-ferns.webp`)
- `nightwood.py` makes `src/assets/w8/nightwood.webp`; `src/game/nightWood.ts` stamps it. Called in the paint branches of mothMeetPiece.ts and mothQuietPiece.ts; what moves and where it stands is unchanged.
- The big trunk ended in a straight cut on the grass: ferns stand at its foot now.
- `sky.py`: **my own mistake in `stars.py`**: a sky strip lies over the far strip's first 65 rows and must fade out there in alpha (scenery.ts SKY_OVERLAP). Mine was solid, so upright it ended in a hard line.
- The strip of bark over the grass at two cliffs: the root wall the engine paints behind a cliff's face starts 14 px over it. In most kits that is moss, in World 8 bare bark. It starts under the grass there now
  (protoArt.ts BARE_WALL), in every World 8 level.
