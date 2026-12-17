import json, re, sys
# every LAID line of the level (Normal): shown on the card or not, where, and how far past its spot (a line's "+N" badge is not a new card)
log, laid = sys.argv[1], json.load(open(sys.argv[2]))['normal']
said = [l.strip() for l in open(log) if l.strip().startswith('SAID') and 'WAITING' not in l]
for L in laid:
    pat = (L['text'] or '')[:28]
    hits = [s for s in said if pat and pat in s]
    if not hits: print(f'# LAID x{L["x"]} "{(L["text"] or "")[:60]}": SHOWN: NO'); continue
    m = re.match(r'SAID ([0-9.]+)s x(-?\d+)', hits[0]); t, x = m.group(1), int(m.group(2))
    print(f'# LAID x{L["x"]} "{L["text"][:60]}": SHOWN at {t} s x{x} ({x - L["x"]:+d} px from its spot)')
w = [l for l in open(log) if 'WAITING' in l]
print('# WAITING at the end:', w[-1].split('WAITING', 1)[1].strip() if w else '[]')
