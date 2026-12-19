# 4-9's spire wall and crown band (re-cut by the lead, Sat 12-19; no new paint, $0)

From the 12-17 paintings in ../src (spire-wall-s37, crown-band-s11; HF-SPEND.md 12-17 late afternoon), by ../cut49.py.
The 12-17 cross-fade doubled stones and vines at the join. Here nothing is blended: each join is a minimum-difference path through
an overlap of the painting's two ends (each row or column takes its pixels from one end or the other), steered off moss, vines and
ferns, so it runs through mortar and plain stone. The lead LOOKED at every join with its path drawn, and at the tiles repeated 3 x 3.

- spire-wall.webp 718 x 720: the spire's stone, seamless left-right AND top-bottom. Eight courses of 90 px: the spire strip's 2x
  (spireArt.ts TS = 2) of its 45 world px courses. Two bands of four courses, the second turned half way round, so the ferns do not
  stand in one column ring over ring. Toned to the crown band's stone (a gain per channel on the plain stone's median: it came out
  warm and light, 145,157,132, against the 4-9 paintings' grey-teal, 103,129,120). Repeat it across; scale its width a little so a
  whole number of tiles goes round C (no seam at the turn).
- crown-band.webp 1424 x 427 (keyed, alpha): the spire's broken top, seamless left-right. Its foot is cut along its lowest mortar
  line, so it ends on a whole course: lay it 22 px down over the wall's top (the wall tile starts on a mortar line). Never fade it
  into the wall (a fade shows ghost stones over stones: tried and refused).
