"""Build the test link and list what changed since the last PUBLISH.

    python3 tools/testlink/build.py "what this build adds"     build, check the file count, write the map
    python3 tools/testlink/build.py --published                after the publish succeeded: keep this build as what is live
    python3 tools/testlink/build.py --toy faces                one toy as a page of its own, in tools/testlink/dist-toy-faces (never Matt's link: no map)
    python3 tools/testlink/build.py --toy dig --first cross    the same, opening on that one of its pictures, in dist-toy-dig-cross

0. REFUSES (exit 1, nothing built) a tree that lacks main's last release, and prints HEAD, main's tip and their merge-base either way
   (D174, CI #121: the World 3 line ran three releases behind main and a preview nearly went over Matt's link without 2-6..2-9).
1. Builds the game into tools/testlink/dist with vite.testlink.config.ts (the old filesmap.json is deleted first, so a failed build
   leaves no map to publish).
2. Appends an HTML comment to index.html naming the build (so every publish differs).
3. Counts the build's files and FAILS (exit 1, no map written) above MAX_FILES (480; the artifact holds at most 511 a version, R-165.252:
   link #3 built to 523 and was refused only at publish), or with under MIN_ROOM (40) of them free, or with any file over MAX_FILE_MB
   (13; 15 for pack_audio's packs; the artifact takes 16 MB a file). The count is printed either way.
4. Writes tools/testlink/filesmap.json against tools/testlink/dist-published, the copy of the build that was LAST PUBLISHED (never the
   last local build: a build that was never published, e.g. a pre-build, made the next map miss what was live; D72): every new or
   changed file under assets/ mapped to its path, and every file that is live but not in this build mapped to null (removed).

Then publish with the Artifact tool:
    url        = https://claude.ai/artifact/EnK5hmtGubQeKhKEdgignb
    file_path  = <repo>/tools/testlink/dist/index.html
    root       = <repo>/tools/testlink
    files      = the contents of filesmap.json (keys are published paths like "assets/x.webp", values "dist/assets/x.webp" or null)
and once it is published, run `build.py --published` (it copies dist to dist-published). Never run it for a build that was not published.

On a fresh machine there is no dist-published, so the map lists every file and removes none; before that publish, list the artifact's
files (Artifact list, scope "files") and add every published path that is not in tools/testlink/dist to the map as null.
"""
import hashlib, json, os, shutil, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
# (the artifact takes at most 511 files a version; 480 leaves room for the page and a round's growth, R-165.252)
MAX_FILES = 480
# (LINK-ROOM 11-20: a build must leave at least this many files free under MAX_FILES, room for the next rounds' art, so it refuses above
# 440; link #3 found the wall only at publish (523), and release 2's head stood at 479 of 480 with the picker's six stills still to come)
MIN_ROOM = 40
# (and no file over this: the artifact takes 16 MB a file; index.js stood at 14.6 MB with the pictures inlined into it, 11-20)
MAX_FILE_MB = 13
# (the audio packs only: pack_audio fills each to at most 15 MB by design, so they are held to that)
AUDIO_PACK_MB = 15


def md5s(root: Path) -> dict:
    if not root.exists():
        return {}
    return {str(p.relative_to(root)): hashlib.md5(p.read_bytes()).hexdigest() for p in root.rglob('*') if p.is_file()}


def count_files(dist: Path) -> int:
    """every file the artifact will hold after this publish: the build's files (its index.html is the page)"""
    return sum(1 for p in dist.rglob('*') if p.is_file())


def largest_mb(dist: Path) -> float:
    """the largest file that is not an audio pack (those are held to AUDIO_PACK_MB)"""
    return max((p.stat().st_size for p in dist.rglob('*') if p.is_file() and not p.name.startswith('audio-pack-')), default=0) / 1e6


def files_map(dist: Path, published: Path) -> dict:
    """the Artifact `files` map: new or changed against the published copy -> 'dist/<path>', live but gone -> None (index.html is the page)"""
    a, b = md5s(dist), md5s(published)
    m = {k: f'dist/{k}' for k, v in a.items() if b.get(k) != v and k != 'index.html'}
    for k in b:
        if k not in a and k != 'index.html':
            m[k] = None
    return m


def pack_audio(dist: Path) -> None:
    # the music samples (260-odd small mp3s) go into one pack file, served to the game's fetch() by a few lines in index.html, so the
    # artifact stays under its 511-file limit (test link only: the real game and its offline cache are untouched)
    # (2026-11-01: the music .webm files too, one pack per type: the new art pushed the build past the artifact's 511 files)
    index = {}
    for ext, mime in (('mp3', 'audio/mpeg'), ('webm', 'audio/webm')):
        files = sorted((dist / 'assets').glob(f'*.{ext}'))
        if not files:
            continue

        # (packs of at most 15 MB: the artifact takes no single file over 16 MB)
        def flush(blob, part):
            pack = f'audio-pack-{hashlib.md5(blob).hexdigest()[:8]}.{ext}'  # (a joined file of one type keeps a type the artifact accepts)
            (dist / 'assets' / pack).write_bytes(blob)
            for name, (off, ln) in part.items():
                index[name] = [pack, off, ln, mime]

        blob, part = bytearray(), {}
        for p in files:
            data = p.read_bytes()
            if blob and len(blob) + len(data) > 15_000_000:
                flush(blob, part)
                blob, part = bytearray(), {}
            part[p.name] = [len(blob), len(data)]
            blob += data
            p.unlink()
        flush(blob, part)
    if index:
        shim = ('<script>(function(){var I=' + json.dumps(index, separators=(',', ':')) + ',P={},F=window.fetch.bind(window);'
                'window.fetch=function(u,o){var s=typeof u==="string"?u:(u&&u.url)||"",n=s.split("?")[0].split("/").pop(),e=I[n];'
                'if(!e)return F(u,o);P[e[0]]=P[e[0]]||F("./assets/"+e[0]).then(function(r){return r.arrayBuffer()});'
                'return P[e[0]].then(function(b){return new Response(b.slice(e[1],e[1]+e[2]),{status:200,headers:{"content-type":e[3]}})})};})();</script>')
        html = (dist / 'index.html').read_text()
        (dist / 'index.html').write_text(html.replace('<head>', '<head>\n    ' + shim, 1))


def own_files_only(dist: Path) -> int:
    """the levels' lists (stage-files.json) name only what is a file of its own in this build: a sound now in a pack, a picture inlined, loses
    its name and is never fetched ahead (the whole 15 MB pack would come for it). How many names are left"""
    f = dist / 'stage-files.json'
    if not f.exists():
        return 0
    lists = json.loads(f.read_text())
    lists['files'] = [n if n and (dist / 'assets' / n).is_file() else '' for n in lists['files']]
    f.write_text(json.dumps(lists, separators=(',', ':')))
    return sum(bool(n) for n in lists['files'])


def room_problems(dist: Path, max_files: int = MAX_FILES, min_room: int = MIN_ROOM, max_file_mb: float = MAX_FILE_MB) -> list:
    """what keeps this build from publishing with room to spare: over the cap, under MIN_ROOM free, or a file over MAX_FILE_MB"""
    out = []
    n = count_files(dist)
    if n > max_files:
        out.append(f'{n} files, over the {max_files} limit (the artifact holds at most 511 a version)')
    elif max_files - n < min_room:
        out.append(f'{n} files leave {max_files - n} of room under the {max_files} limit; at least {min_room} must stay free for the next rounds')
    for p in sorted(dist.rglob('*')):
        cap = AUDIO_PACK_MB if p.name.startswith('audio-pack-') else max_file_mb
        if p.is_file() and p.stat().st_size > cap * 1e6:
            out.append(f'{p.relative_to(dist)} is {p.stat().st_size / 1e6:.1f} MB, over {cap} MB (the artifact takes 16 MB a file)')
    return out


def finish(here: Path, note: str, max_files: int = MAX_FILES) -> int:
    """after the vite build: name it, check the count, write the map against the published copy; 0 = ready to publish, 1 = refused"""
    dist, published = here / 'dist', here / 'dist-published'
    with open(dist / 'index.html', 'a') as f:
        f.write(f'\n<!-- test build: {note} -->\n')
    n = count_files(dist)
    bad = room_problems(dist, max_files)
    if bad:
        for b in bad:
            print(f'test link: FAIL: {b}')
        print('test link: no map written. Inline more small pictures or pack them (INLINE_KB and ART_PACK in vite.testlink.config.ts) '
              'before publishing.')
        return 1
    print(f'test link: {n} files (limit {max_files}, {max_files - n} free; largest file {largest_mb(dist):.1f} MB, limit {MAX_FILE_MB})')
    if not published.exists():
        print('test link: no dist-published (a fresh machine): the map lists every file and removes none; add every live path not in '
              'dist as null first (Artifact list, scope "files"), and run build.py --published once it is published')
    m = files_map(dist, published)
    (here / 'filesmap.json').write_text(json.dumps(m, indent=1))
    print(f'{sum(v is not None for v in m.values())} new/changed, {sum(v is None for v in m.values())} removed against the last publish '
          '-> tools/testlink/filesmap.json')
    # the published page is work-index.html (the Artifact's page): always the fresh build's index.html, so the page never points at
    # assets this publish removes (2026-10-29: a stale page loaded a blank screen on Matt's phone)
    shutil.copyfile(dist / 'index.html', here / 'work-index.html')
    print('work-index.html refreshed from dist/index.html')
    return 0


def mark_published(here: Path) -> int:
    """the publish succeeded: this build is what is live now (the next map diffs against it)"""
    dist, published = here / 'dist', here / 'dist-published'
    if not (dist / 'index.html').exists():
        print('test link: no build in dist to mark published')
        return 1
    if published.exists():
        shutil.rmtree(published)
    shutil.copytree(dist, published)
    print(f'test link: dist-published now holds this build ({count_files(published)} files)')
    return 0


def vite_build() -> None:
    subprocess.run(['npx', 'vite', 'build', '-c', 'tools/testlink/vite.testlink.config.ts'], cwd=REPO, check=True)


def build_toy(toy: str, here: Path = HERE, first: str = '') -> int:
    """one toy as a page of its own: never the test link, so no map is written and nothing of the link's is touched"""
    dist = here / f'dist-toy-{toy}{first and "-" + first}'
    if dist.exists():
        shutil.rmtree(dist)
    subprocess.run(['npx', 'vite', 'build', '-c', 'tools/testlink/vite.testlink.config.ts'], cwd=REPO, check=True, env={**os.environ, 'TOY': toy, 'TOY_FIRST': first})
    pack_audio(dist)
    bad = room_problems(dist)
    for b in bad:
        print(f'toy {toy}: FAIL: {b}')
    # (the built page itself, opened and walked through both ways up: no picture it asks for may be missing without a word, toyblank.mjs)
    if subprocess.run(['node', 'tools/testlink/toyblank.mjs', str(dist), toy], cwd=REPO).returncode:
        bad = [*bad, 'pictures']
    size = sum(p.stat().st_size for p in dist.rglob('*') if p.is_file()) / 1e6
    # (a picture the toy draws and the list leaves out is one empty pixel, and nothing says so: 8-6's leaf, 12-24. The page is opened and looked at)
    if subprocess.run(['node', 'tools/testlink/blanks.mjs', str(dist), toy], cwd=REPO).returncode:
        bad = [*bad, 'pictures drawn']
    print(f'toy {toy}: {count_files(dist)} files, {size:.0f} MB, largest {largest_mb(dist):.1f} MB -> {dist}/index.html (built only: not put anywhere)')
    # (the last word is the verdict: a FAIL further up was read past twice, 12-27 and 12-28)
    print(f'toy {toy}: RED, not to be handed on: see each FAIL above' if bad else f'toy {toy}: GREEN')
    return 1 if bad else 0


def main_guard(repo: Path = REPO, main_ref: str = 'origin/main', head: str = 'HEAD', fetch: bool = True) -> list:
    """D174 (CI #121, R-165.660): a test link is built only from a tree that holds main's last release. main takes nothing but release
    merges, so its tip IS the last release. The World 3 line was cut from release 0.10.2 and ran three releases behind; a 3-1 preview
    nearly went over Matt's release-6 link without 2-6..2-9. Prints HEAD, main's last release and their merge-base, always; returns
    the problems (empty: HEAD holds it). `fetch`: bring origin main up to date first (a stale local origin/main is no judge); a failed
    fetch is said, and the local ref, named by hash, is judged"""
    def git(*a: str) -> subprocess.CompletedProcess:
        return subprocess.run(['git', '-C', str(repo), *a], capture_output=True, text=True)
    if fetch:
        f = git('fetch', '-q', 'origin', 'main')
        if f.returncode != 0:
            print(f'test link: WARNING: could not fetch origin main ({f.stderr.strip()[:160]}); judged against the local {main_ref}')
    rel = git('rev-parse', '--verify', '-q', f'{main_ref}^{{commit}}').stdout.strip()
    if not rel:
        return [f'no {main_ref} in {repo} to judge against: git fetch origin main']
    tip = git('rev-parse', '--verify', '-q', f'{head}^{{commit}}').stdout.strip()
    base = git('merge-base', tip, rel).stdout.strip() if tip else ''
    subject = git('log', '-1', '--format=%s', rel).stdout.strip()
    print(f"test link: HEAD {tip[:9] or head}; main's last release {rel[:9]} ({subject[:80]}); merge-base {base[:9] or 'none'}")
    if base != rel:
        behind = git('rev-list', '--count', f'{tip}..{rel}').stdout.strip() if tip else '?'
        return [f"HEAD lacks main's last release {rel[:9]}: {behind} commits of main are not in it (merge-base {base[:9] or 'none'}). "
                'Merge origin/main by hash first (D174: a test link is built only from a branch that holds main)']
    return []


def main(argv: list, here: Path = HERE, build=vite_build, guard=main_guard) -> int:
    """(`here`, `build` and `guard` are the test's: tools/testlink/build.test.ts runs the whole flow on a folder of its own, with no vite
    and a git repo of its own)"""
    if '--published' in argv:
        return mark_published(here)
    if '--toy' in argv:
        stale = guard()
        for s in stale:
            print(f'toy: FAIL: {s}')
        return 1 if stale else build_toy(argv[argv.index('--toy') + 1], here, argv[argv.index('--first') + 1] if '--first' in argv else '')
    args = [a for a in argv[1:] if not a.startswith('--')]
    note = args[0] if args else 'test build'
    # (no map from an earlier build is left to publish if this one fails)
    (here / 'filesmap.json').unlink(missing_ok=True)
    dist = here / 'dist'
    if dist.exists():
        shutil.rmtree(dist)
    # (D174: nothing is built from a tree that lacks main's last release: no dist, no map, no page to publish)
    stale = guard()
    if stale:
        for s in stale:
            print(f'test link: FAIL: {s}')
        print('test link: nothing built.')
        return 1
    build()
    pack_audio(dist)
    print(f'test link: {own_files_only(dist)} files of the levels can be fetched ahead')
    return finish(here, note)


if __name__ == '__main__':
    sys.exit(main(sys.argv))
