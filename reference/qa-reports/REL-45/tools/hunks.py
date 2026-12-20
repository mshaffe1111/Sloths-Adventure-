import sys
for path in sys.argv[1:]:
    lines = open(path, encoding='utf-8', errors='replace').read().split('\n')
    i = 0; n = 0
    while i < len(lines):
        if lines[i].startswith('<<<<<<< '):
            n += 1
            j = i
            while not lines[j].startswith('>>>>>>> '): j += 1
            print(f'=== {path} hunk {n} lines {i+1}-{j+1}')
            for k in range(max(0, i-2), min(len(lines), j+3)):
                print(f'{k+1}: {lines[k][:220]}')
            i = j
        i += 1
    print(f'--- {path}: {n} hunks')
