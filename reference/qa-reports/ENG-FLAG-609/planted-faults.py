# ENG-FLAG-c: R-165.609's plants. Usage: python3 planted-faults.py <a frozen worktree of the fix>. Each plant puts one fault in, runs
# src/game/gen2/softDip.test.ts, must see it fail (CAUGHT), and restores the file. Exit 0 only if every plant is caught.
import pathlib, subprocess, sys
wt = pathlib.Path(sys.argv[1]).resolve()
V = 'src/game/gen2/verdicts.ts'
P = 'src/game/gen2/pipeline.ts'
FIX = "(d.ends.kind === 'life' ? d.ends.cause : d.ends.kind === 'heart' ? 'hurt' : 'soft')"
PLANTS = [
    ("the old line back (only a put-back reads soft; a dip reads hurt)", P, 'kind: fallHazard(d) as string }));',
     "kind: d.ends.kind === 'putback' ? 'soft' : d.ends.kind === 'life' ? (d.ends as { cause: string }).cause : 'hurt' }));"),
    ("a heart (a thorn bed) read as soft", V, FIX, "(d.ends.kind === 'life' ? d.ends.cause : 'soft')"),
    ("a floor read as hurt", V, FIX, "(d.ends.kind === 'life' ? d.ends.cause : d.ends.kind === 'heart' || d.ends.kind === 'floor' ? 'hurt' : 'soft')"),
    ("a climb-out read as hurt", V, FIX, "(d.ends.kind === 'life' ? d.ends.cause : d.ends.kind === 'heart' || d.ends.kind === 'climb-out' ? 'hurt' : 'soft')"),
    # (the lead, 11-28: World 1's hurt pits and World 3's Normal thorn beds still read HURT, a plant each: the bed typed as a dip at its
    # source, dropsOf, so neither the real 1-2's hollows nor the toy's beds end in a heart)
    ("a hurt floor typed as a plain dip (dropsOf ignores pit 'hurt': World 1's hollows, World 3's beds)", P, "if (ground?.pit === 'hurt') {", "if (ground?.pit === ('never' as string)) {"),
]
caught = 0
for name, f, old, new in PLANTS:
    p = wt / f
    src = p.read_text()
    assert src.count(old) == 1, f'{name}: anchor not found once in {f}'
    p.write_text(src.replace(old, new))
    try:
        r = subprocess.run(['npx', 'tsx', '--test', 'src/game/gen2/softDip.test.ts'], cwd=wt, capture_output=True, text=True)
        fails = [l for l in r.stdout.splitlines() if l.startswith('# fail')]
        ok = r.returncode != 0
        caught += ok
        print(('CAUGHT ' if ok else 'MISSED ') + name + ' ' + (fails[0] if fails else ''))
    finally:
        p.write_text(src)
print(f'CAUGHT {caught} of {len(PLANTS)}')
sys.exit(0 if caught == len(PLANTS) else 1)
