"""Pack the recorded effect takes for the game (polish-sfx, 2026-10-29): 270 separate mp3s took 11 s to arrive on the dev server, and a
phone pays a round trip for each. A pack is [4-byte little-endian header length][JSON header: [[name, bytes], ...]][the mp3s, back to
back]; sfxRecLoader.ts splits it and decodes each take. The world beds (bed<n>_0.mp3) stay separate: each is fetched only when its
world starts.

TWO PACKS (DIRECT-63, 12-25, the lead's yes): on a slow line the one of 1.1 MB came before a level's own floor.
  takes-his.mp3    what Pokey himself can be heard doing in a level's first ten seconds: moving, being hurt, picking up, his blows landing, a tap on a
                   button; and the two warnings (the thorns, the rock about to fall). Fetched as soon as the sound is on
  takes-rest.mp3   the rest (the guardians, the creatures' last cries, puzzles, rewards, the forest's calls, thunder), once nobody needs the line

    python3 tools/audio/sfxv1/pack.py <takes dir> <src/assets/sfxrec>      a new set, from its takes
    python3 tools/audio/sfxv1/pack.py --again <src/assets/sfxrec>          the same takes, shared out anew by HIS below (no sound is touched)
"""
import glob, json, os, re, shutil, struct, sys

HIS = re.compile(r'^(jump|doubleJump|swish|megaPunch|landing|step[A-Z]\w*|climb|vine|leaf|glide|splash|hurt|respawn|bounce|flower|fruit|heart|critter|hit_\w+|thorns|rockWarn|ui[A-Z]\w*|pause(In|Out))_\d+\.mp3$')
PACKS = ('takes-his.mp3', 'takes-rest.mp3')


def read(path):
    b = open(path, 'rb').read()
    at = 4 + struct.unpack('<I', b[:4])[0]
    out = []
    for name, size in json.loads(b[4:at]):
        out.append((name, b[at:at + size]))
        at += size
    return out


def write(dst, items):
    for pack, his in zip(PACKS, (True, False)):
        part = [i for i in items if bool(HIS.match(i[0])) == his]
        head = json.dumps([[n, len(b)] for n, b in part]).encode()
        with open(os.path.join(dst, pack), 'wb') as out:
            out.write(struct.pack('<I', len(head)) + head + b''.join(b for _, b in part))
        print(pack, len(part), 'takes,', os.path.getsize(os.path.join(dst, pack)), 'bytes')


if sys.argv[1] == '--again':
    dst = sys.argv[2]
    old = glob.glob(os.path.join(dst, 'takes*.mp3'))
    items = sorted(i for f in old for i in read(f))
    for f in old:
        os.remove(f)
    write(dst, items)
else:
    src, dst = sys.argv[1], sys.argv[2]
    os.makedirs(dst, exist_ok=True)
    for f in glob.glob(os.path.join(dst, '*.mp3')):
        os.remove(f)
    takes = sorted(f for f in glob.glob(os.path.join(src, '*.mp3')) if not re.match(r'bed\d+_', os.path.basename(f)))
    write(dst, [(os.path.basename(f), open(f, 'rb').read()) for f in takes])
    for f in glob.glob(os.path.join(src, 'bed*_0.mp3')):
        shutil.copy(f, dst)
    print('beds', len(glob.glob(os.path.join(dst, 'bed*'))))
