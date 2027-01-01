# The new player's page in pieces, for scene.json (ART-W6, for FRONT). Goes into the game only on Matt's yes.

Look it must have: ../24-the-painted-two.jpg (412x785), ../25-the-painted-two-sideways.jpg (844x390), ../26 (360x640).
pieces.json holds x (middle), y (foot), h and the file's size for each piece, UPRIGHT, in your units. Worked out from your layout.ts (t-front fff5e9269e or later), NOT tried on your page.

ground: m-up.webp (756x1404), m-side.webp (1400x700): your fields 560x1040 and 1120x560. Hill, tower, General, stone giant, dragon are IN it. people false, log false, pair null, vines false.
name tilt: up +3, side -3.

| order, back to front | to | upright | sideways | moves |
|---|---|---|---|---|
| m-two-up / m-two-side | name, mid (behind the log) | pieces.json | pieces.json | swing by 1.6, secs 3.4, px 76 py -97 / px -97 py -100. other: -peek (he opens one eye), -blink (she) |
| m-king (other: -blink) | board, mid | pieces.json | x 464, y 456, h 123 | breath |
| the name log, its letters | | | | may dip 0.3 with the swing |
| m-claws-up / m-claws-side | name, front | pieces.json | pieces.json | none: they hold still |
| m-squirrel | name, front | pieces.json | x -24, y -98, h 34.5, mirrored | breath |
| m-dot | name, front | pieces.json | x -425, y -5, h 72, mirrored | drift, up and down if you can |
| m-petal | board | page px 238,476 214,412 96,426 80,406 70,418 116,400 | page px 292,168 246,158 214,170 | drift toward the hill (left, a little up) |
| m-leaves | top edge of the SCREEN, behind the log | full width | twice, side by side | none |
| m-fern | board, front | x -49 y 786 h 259; x 485 y 805 h 226 mirrored | four, see 25 | sway 1 |

Needed for the first look: ground 18 KB, the two 45, the king 11, claws 3, leaves 18, fern 20, Dot 9, squirrel 4, name 27: about 155 KB without the name log. The peek and blink pictures can come later.

## Added after FRONT's trial (t-front fb664e4cc)
m-namelog.webp, m-name.webp: log and letters in the evening light, same size and places as yours. m-leaves-side.webp: ONE curtain for sideways, full width (844 x 91 units), no mirror, no knot.
Gap on tall phones: raise m-king by half of what the gap is over 435, 35 at the most (his neck goes on below; the board and the fern hide its end). At 667x375 by half of the extra as well.

## The group photograph (27, 28 sideways, 29 after world 1, 30 after world 5)
Not cut into pieces yet. The rule in the pictures: whoever is not met is NOT there and there are no grey shapes; only the dragon and the stone giant stand far off in the mist from the start and step forward when met.
The flower is a bud and the General stands on his hill until 10-10. The worlds of meeting in maker/group.py (WHO) are for my stills only; yours in the game are right.

## AFTER READ-1's COLD LOOK (this part wins over the table above)
New pictures under the old names, new places in pieces.json: m-two-up, m-two-side (each with -peek, -blink), m-claws-up, m-claws-side, m-king, m-king-blink. NEW: m-king-side, m-king-side-blink (lower and flatter; place in the NAME's units).
- Her hand is closed round his ankle, his foot shows below it. Sideways he hangs at about 33 degrees instead of flying: please take away the 8 degrees more and the 4% less.
- m-claws-* now hold the brown paw as well. It is cut along the log's upper edge, so it fits only exactly where pieces.json puts it; it holds still, and the log should not dip there.
- Swing round the claws: up px 64 py -97; side px -73 py -100.
- A hand's breadth of air between her claws and the king, on every phone. Dot holds the letter by its edge.
- m-squirrel sideways: page x 694, FOOT at page y 37, h 29, mirrored: on the log's top edge, left of the stub, whole.
