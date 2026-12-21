# build-report.py <time> <state> <next> <tests> <hours> <item3note>: the REPORT from its three templates
import sys, subprocess
S='/tmp/claude-0/s/245656564734/scratchpad'; L='/home/user/Sloths-Adventure-/reference/qa-reports/ENG-MIDPLAY-B'
t, state, nxt, tests, hours, note = sys.argv[1:7]
item2 = '\n'.join(l for l in open(L+'/logs/item2-all.txt') if l.startswith('| ')).replace('\n\n','\n')
item3 = subprocess.run([S+'/item3tbl.sh'], capture_output=True, text=True).stdout.rstrip()
design = open(S+'/design.md').read()
out = open(S+'/report-head.md').read() + open(S+'/report-mid.md').read() + design + open(S+'/report-tail.md').read()
for k, v in {'@@TIME@@': t, '@@STATE@@': state, '@@NEXT@@': nxt, '@@TESTS@@': tests, '@@HOURS@@': hours, '@@ITEM2@@': item2, '@@ITEM3@@': item3, '@@ITEM3NOTE@@': note}.items():
    out = out.replace(k, v)
open(L+'/REPORT.md', 'w').write(out)
print(len(out.split('\n')), 'lines')
