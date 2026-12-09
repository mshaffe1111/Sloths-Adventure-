# REL-33 step 5f: each seed list's time on a CI runner, per seedlists job, from its log's '== <id>' lines (release.md 4b), against the
# job's timeout. usage: python3 -I seedtimes.py <limit minutes> <jobs.tsv: id, name, started, completed, conclusion> <dir of <id>.log>
import sys, re, datetime as dt
limit = float(sys.argv[1]); rows = [l.rstrip('\n').split('\t') for l in open(sys.argv[2]) if l.strip()]
ts = lambda s: dt.datetime.fromisoformat(s.replace('Z', '+00:00')[:26] + '+00:00' if '.' in s else s.replace('Z', '+00:00'))
def parse(s):
    m = re.match(r'(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d)(\.\d+)?Z', s)
    return dt.datetime.fromisoformat(m.group(1)) + dt.timedelta(seconds=float('0' + (m.group(2) or '')))
near = []
for jid, name, start, end, concl in sorted(rows, key=lambda r: r[1]):
    lines = open(f'{sys.argv[3]}/{jid}.log', encoding='utf-8', errors='replace').read().splitlines()
    marks = [(parse(l), l.split(' == ', 1)[1].strip()) for l in lines if re.match(r'^\S+Z == ', l)]
    done = [parse(l) for l in lines if re.match(r'^\S+Z seedlist .*: (PASS|FAIL)', l)]
    job = (parse(end) - parse(start)).total_seconds() / 60
    parts = []
    for i, (t, idd) in enumerate(marks):
        t2 = marks[i + 1][0] if i + 1 < len(marks) else (done[-1] if done else parse(end))
        parts.append(f'{idd} {(t2 - t).total_seconds() / 60:.1f}')
    flag = ' WITHIN 20% OF THE LIMIT' if job > 0.8 * limit else ''
    if flag: near.append(name)
    print(f'{name}: {concl}, job {job:.1f} min of {limit:.0f} ({100 * job / limit:.0f}%){flag}; lists: {", ".join(parts)}')
print(f'jobs within 20% of the {limit:.0f}-min limit: {", ".join(near) or "none"}')
