# usage: python3 traceTable.py <trace files...>  one markdown row per traced run: base, head, kind, the parting frame
import json, re, sys
rows = []
for f in sys.argv[1:]:
    for blk in open(f).read().split('\n== '):
        lines = blk.strip().split('\n')
        if not lines or not re.match(r'^(== )?(cast|tier):', lines[0]): continue
        case = lines[0].replace('== ', '').strip()
        get = lambda k: next((l.split(k, 1)[1].strip() for l in lines if l.strip().startswith(k)), '')
        base, head = get('base:'), get('head:')
        part = [l for l in lines if 'PART ' in l]
        nxt = next((l for l in lines if 'next:' in l), '')
        never = any('never part' in l for l in lines)
        def short(s):
            m = re.search(r'(\w+) pass (\w+) time ([\d.]+) rescues (\d+) lives (\d+)', s)
            if m: return f"{m.group(1)}{'' if m.group(2).lower()=='true' else ' FAIL'} {m.group(3)} s, lives {m.group(5)}, rescues {m.group(4)}"
            m = re.search(r'finish ([\d.]+) lives (\d+) putbacks (\d+)', s)
            return f"{m.group(1)} s, lives {m.group(2)}, put-backs {m.group(3)}" if m else s[:60]
        if never or not part:
            rows.append(f"| {case} | {short(base)} | {short(head)} | {'never part' if never else 'NO REFUSED HOIST AT THE PARTING: look'} | |")
            continue
        e = json.loads(part[0].split('PART ', 1)[1])
        nb = re.search(r'base next: (.*?) \|', nxt); nh = re.search(r'head next: (.*)$', nxt)
        thumb = {0: 'none', 1: 'right', -1: 'left'}[e['thumb']]
        rows.append(f"| {case} | {short(base)} | {short(head)} | LEANED ON THE FAULT | t {e['t']}, x {round(e['x'])}: off #{e['plat']}'s {'left' if e['side']=='L' else 'right'} end, {abs(e['vx'])} px/s away, thumb {thumb}, carry {e['leftVx']}; base: {nb.group(1) if nb else '?'}; fix: {nh.group(1) if nh else '?'} |")
print('| run | base | head | kind | the frame where they part |')
print('|---|---|---|---|---|')
print('\n'.join(rows))
