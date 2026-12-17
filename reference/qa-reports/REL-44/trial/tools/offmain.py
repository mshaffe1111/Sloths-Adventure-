# offmain.py <line-label> <line-head-full> <timestamp-ET>
# During a squash (index staged vs HEAD = main): drop from index + worktree every ADDED report picture under reference/qa-reports/
# and every ADDED file over 1 MiB outside public/; write <report folder>/STILLS-OFF-MAIN.md naming each (REL-41/42's way).
import subprocess, re, os, sys, collections
label, head, when = sys.argv[1], sys.argv[2], sys.argv[3]
run = lambda *a: subprocess.run(a, capture_output=True, text=True, check=True).stdout
added = run('git', 'diff', '--cached', '--name-only', '--diff-filter=A', '-z', 'HEAD').split('\0')
added = [p for p in added if p]
img = re.compile(r'\.(png|jpe?g|webp|gif|mp4|webm)$', re.I)
drop = []
for p in added:
    sha = run('git', 'ls-files', '-s', '--', p).split()[1]
    size = int(run('git', 'cat-file', '-s', sha))
    pic = p.startswith('reference/qa-reports/') and img.search(p)
    big = size > 1048576 and not p.startswith('public/')
    if pic or big: drop.append((p, size, 'picture' if pic else 'over 1 MiB'))
groups = collections.defaultdict(list)
for p, s, why in drop:
    parts = p.split('/')
    folder = '/'.join(parts[:3]) if p.startswith('reference/qa-reports/') else os.path.dirname(p)
    groups[folder].append((p, s, why))
for i in range(0, len(drop), 200):
    subprocess.run(['git', 'rm', '-q', '--cached', '--'] + [p for p, _, _ in drop[i:i+200]], check=True)
for p, _, _ in drop:
    os.remove(p)
for folder, items in sorted(groups.items()):
    f = os.path.join(folder, 'STILLS-OFF-MAIN.md')
    pics = sum(1 for _, _, w in items if w == 'picture'); bigs = len(items) - pics
    head_txt = (f"# Files kept off main (REL-44, {when} ET)\n\n"
        f"These report files were left out when {label} (`{head}`) was squashed into the 0.10.14 release (the release brief: no\n"
        f"level-branch history and no report pictures reach main; and no file over 1 MiB added outside public/). They stay, unchanged,\n"
        f"in the history of that branch: `git show {head}:<path>`.\n\n"
        f"{pics} pictures, {bigs} files over 1 MiB, {sum(s for _, s, _ in items)} B in all:\n\n")
    body = ''.join(f"- `{p[len(folder)+1:]}` ({s} B{', over 1 MiB' if w != 'picture' else ''})\n" for p, s, w in sorted(items))
    mode = 'a' if os.path.exists(f) else 'w'
    with open(f, mode) as h: h.write(('\n' if mode == 'a' else '') + head_txt + body)
    subprocess.run(['git', 'add', '--', f], check=True)
print(f'left out {len(drop)} files ({sum(s for _, s, _ in drop)} B) in {len(groups)} folders:')
for folder, items in sorted(groups.items()): print(f'  {folder}: {len(items)}')
