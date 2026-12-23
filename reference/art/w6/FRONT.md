# World 6: the front takes the hour (for ENG-LIGHT, after release B)

The skies are done (`strips/`, `sheets/skies-*.jpg`). What stands in front of them keeps one colour from noon to night. This is what it should do instead.
**The numbers are in `front.json`; `sheets/front-light-mock.jpg` shows them on the game's own screens. A mock, laid over stills by `frontmock.py`: a first setting by
eye. The game's own picture decides.**

1. **Banks, roots, front pieces, animals:** multiplied by `bank`. Never over Pokey, Dot, Flicker, petals, signs, hearts or the HUD.
2. **Clear water:** `clear`, its top and its foot. **Always the friendliest thing on the screen**: it keeps its shafts, fish and scalloped edge at every hour.
3. **Gray water:** `gray`, top and foot. Flat, ruler-straight, dull. It takes a little of the hour, never any light.
4. **The rule that may not break: nobody mistakes one for the other at a glance.** In every hour clear is lighter than gray by 25 or more, and 45 or more apart in
   all (CIELAB). `python3 reference/art/w6/frontmock.py <shots> <out>` measures it and fails under that. All ten pass; nearest are white (32 lighter, 47 apart) and
   noon (34, 48).
5. **Weather by the hour** (`weather`): fireflies float at noon today. In 6-6 there must be NONE of the world's own: the only fireflies there are the ones he can bump.
6. **World 6's green tint goes to 0** on these ten sets (`scenery.ts`, LOOKS 6 `grade`, `#3a5a2a` at 0.12). Every sheet here was shot without it.
7. **6-8** goes from `ink` at the foot to `gold` at the top, with his climb: two sets of the same trees, so one can pass into the other with no ghost.
8. **6-9's light:** where a leaf opens, the front goes from `roof` to nearly `noon` inside the shaft.

No filter and no full-screen fill for it: baked into the pieces and the water's strips as the stage loads, as World 5's light row does.
