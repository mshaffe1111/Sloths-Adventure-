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

## The way in (ART-W6, 12-26; the lead: "a black empty sky over a straight leaf strip, the lamp's light a hard triangle with plain white dots")
He stands IN the wood now, and the sky is what he comes out under. `inwood.py`, $0, no Hugging Face: `w8/wood-back.webp` (36 KB: World 8's own night trees out of `w8night-mid`, their white flowers put to sleep, in blue mist) and `w8/wood-in.webp`
(the crown, what hangs out of it, the hole, its rays, the lit leaves, single leaves). Drawn by `src/game/nightWood.ts` (IN, from the maker's `in.json`), called by `mothMeetPiece.ts`.
- **Over him** the crown goes on up into the dark, with boughs in it, its hem uneven; bunches and lianas hang where there is room, never where the ground is near nor in the light.
- **The thin place** is a hole with the night in it, the only stars he sees from down there: that is where to go. Its rays lie behind him, an arch of leaves over him, nothing on his face.
- **Her light** goes by over the leaves: they stand dark before it and bright between.
- **He bursts out:** painted leaves fly, all of it goes, and there are the stars. The rules, places and times are untouched; the gray level draws as before.
Stills: `the-way-in-upright.webp`, `the-way-in-sideways.webp`.
