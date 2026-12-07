# REL-33: a CI job log's steps, each 'Run <command>' with its own result lines (PASS / FAIL / a check's summary / ##[error]).
# usage: python3 -I steps.py <job log>
import re, sys
step, keep = None, []
def flush():
    if step and not step.startswith(('actions/', 'npm install')): print(f'    $ {step[:120]}\n' + ''.join(f'      {k[:170]}\n' for k in keep[-3:]), end='')
for raw in open(sys.argv[1], encoding='utf-8', errors='replace'):
    line = re.sub(r'^\S+Z ', '', raw.rstrip('\n'))
    m = re.match(r'##\[group\]Run (.*)', line)
    if m: flush(); step, keep = m.group(1), []; continue
    if re.search(r'^(PASS|FAIL)\b|\b(PASS|FAIL)\b.*$|^\w[\w ]*check: |^roadmap: |##\[error\]|^# (tests|pass|fail|todo|skipped) ', line) and not line.startswith(('ok ', 'not ok ', ' ')): keep.append(line)
flush()
