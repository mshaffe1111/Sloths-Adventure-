#!/bin/bash
# finalize.sh: the report from its template, with the castBots table, the time and the hours filled in
S=/tmp/claude-0/s/060182239571/scratchpad; R=/home/user/Sloths-Adventure-/reference/qa-reports/ENG-MIDPLAY/REPORT.md
python3 $S/tools/casttable.py > $S/casttable.md
NOW=$(TZ=America/New_York date '+%-I:%M %p')
MIN=$(( ( $(date +%s) - $(TZ=America/New_York date -d 'today 18:59' +%s) ) / 60 ))
python3 - "$NOW" "$MIN" <<'PY'
import sys, re
S='/tmp/claude-0/s/060182239571/scratchpad'; R='/home/user/Sloths-Adventure-/reference/qa-reports/ENG-MIDPLAY/REPORT.md'
now, mins = sys.argv[1], int(sys.argv[2])
s=open(f'{S}/REPORT.template.md').read(); t=open(f'{S}/casttable.md').read()
done=len(re.findall(r'^\| \d+-\d+ \|', t, re.M)) - sum(1 for x in ('4-5','4-9') if f'| {x} |' in t)
s=s.replace('CAST_TABLE', t.strip()).replace('TIME_PLACEHOLDER', now + ' ET').replace('CAST_COUNT', str(done))
s=s.replace('END_PLACEHOLDER', now + ' ET').replace('HOURS_PLACEHOLDER', f'{mins/60:.1f}')
open(R,'w').write(s)
PY
echo "placeholders left: $(grep -c PLACEHOLDER $R)"
