#!/bin/sh
# Items 1 and 2 of LIST.md onto a base, in a full checkout, for the release AFTER 0.10.30: sh reference/qa-reports/ENG-W6LEAF/dead-kits/items-1-2.sh
# (the art lists under src/game/art/inventory are written anew from the catalog, so they carry no conflict)
set -e
D=$(cd "$(dirname "$0")" && pwd); cd "$(git rev-parse --show-toplevel)"
git rm -q --sparse src/assets/props/w8-water.webp src/assets/w6to10/gemini/w6a-puzzle.json src/assets/w6to10/gemini/w6a-puzzle.webp src/assets/w6to10/gemini/w7a-puzzle-take2.json src/assets/w6to10/gemini/w7a-puzzle-take2.webp \
  src/assets/w6to10/props-made/w7-plates.json src/assets/w6to10/props-made/w7-plates.webp src/assets/w7/chairs-ring.webp src/assets/w7/vine-anchors.json src/assets/w7/vine-anchors.webp src/game/w7ChairsArt.ts src/game/w7PuzzleArt.ts
git apply --3way --index "$D/items-1-2.patch"
python3 tools/art/catalog_master.py --emit
git add src/game/art/inventory
