# ENG-DOTQ: the plays table, base vs head: per play, each laid line's landing (px from its spot, or MISSING), the flicker count, the end.
# usage: python3 table.py <page dir> <laid json dir> <base label> <head label>
import json, os, re, subprocess, sys
P, J, B, H = sys.argv[1:5]
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'analyze.py')
names = sorted({re.sub(r'-(base|head)\.txt$', '', f) for f in os.listdir(P) if re.match(r'4-\d-.*-(base|head)\.txt$', f)})
print('| Play | Laid lines, base f0aef5788 (px from spot) | Laid lines, head (px from spot) | Flicker b/h | End b / h |')
print('|---|---|---|---|---|')
tot = {'fb': 0, 'fh': 0}
for n in names:
    st, setting = n[:3], ('easy' if '-easy-' in n else 'normal')
    cells = {}
    for t in ('base', 'head'):
        f = os.path.join(P, f'{n}-{t}.txt')
        if not os.path.exists(f): cells[t] = None; continue
        out = subprocess.run(['python3', A, f, os.path.join(J, f'laid-{st}.json'), setting], capture_output=True, text=True).stdout
        laid = []
        for l in out.splitlines():
            m = re.match(r'(ok  |LATE)\s+laid x(\d+)\s+-> landed x(\d+)\s+([+-]\d+) px', l)
            if m: laid.append(f"{m.group(2)}:{int(m.group(4)):+d}{'' if m.group(1).strip() == 'ok' else ' LATE'}")
            m = re.match(r'MISSING\s+laid x(\d+)', l)
            if m: laid.append(f"{m.group(1)}:MISSING")
        fl = re.search(r'# FLICKER (\d+)', out); e = re.search(r'# end (\S+) g (\S+) .* rescues (\S+) hits (\S+) lost (\S+)', out)
        cells[t] = {'laid': ', '.join(laid), 'fl': int(fl.group(1)) if fl else None, 'end': f"{e.group(1)} {e.group(2)}s r{e.group(3)} h{e.group(4)}" if e else 'NO END'}
    b, h = cells['base'], cells['head']
    if b and b['fl'] is not None: tot['fb'] += b['fl']
    if h and h['fl'] is not None: tot['fh'] += h['fl']
    print(f"| {n} | {b['laid'] if b else '-'} | {h['laid'] if h else '-'} | {b['fl'] if b else '-'} / {h['fl'] if h else '-'} | {b['end'] if b else '-'} / {h['end'] if h else '-'} |")
print(f"\nFLICKER total: base {tot['fb']}, head {tot['fh']} ({len(names)} play pairs)")
