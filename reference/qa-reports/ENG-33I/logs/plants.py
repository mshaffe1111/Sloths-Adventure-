import subprocess, os, re, sys, datetime
SP='/tmp/claude-0/s/823348404528/scratchpad'; W=SP+'/plants'; L=SP+'/logs/i-plants-cb9795b77.txt'
os.chdir(W)
NOSE='src/game/gaitNose.test.ts'; BOTS='tools/inspect/gaitBots.test.ts'
plants=[
 ('1 the piece: a falling foot does not count in a nose closing (as in the old one)','src/game/pieces/gaitPiece.ts',"(!r.def.closing || r.def.closing.nose) && Math.abs","!r.def.closing && Math.abs",[NOSE],None),
 ('2 the script: the hold never listens (a move only starts the count again)','src/game/gait.ts',"        else if (s.held < set.grace - EPS) {\n          if (s.held > 0) out.push({ kind: 'stir' });","        else if (s.held < Infinity) {\n          if (s.held > 0) out.push({ kind: 'stir' });",[NOSE],None),
 ('3 the drawer: its head never comes down over the mark','src/game/gaitDraw.ts',"  if (def.closing?.nose) {\n    const over","  if (def.closing?.nose && false) {\n    const over",[NOSE],None),
 ('4 the script: the mark one stride further on (on a print)','src/game/gait.ts',"def.x + def.dir * (def.far + def.stride);","def.x + def.dir * (def.far + 2 * def.stride);",[NOSE],None),
 ('5 the piece: the view is not asked to hold its head over the mark','src/game/pieces/gaitPiece.ts',"          if (nose) {","          if (nose && false) {",[NOSE],None),
 ('6 the checks: an even number of strides is not refused','src/game/gait.ts',"if (Math.abs(n % 2) !== 1) say(`closing, nose: it stands","if (false) say(`closing, nose: it stands",[NOSE],None),
 ('7 the piece: its line of prints is not on the floor before it comes','src/game/pieces/gaitPiece.ts',"used: head.fromDark && !def.closing?.nose ? []","used: head.fromDark ? []",[NOSE],None),
 ('8 the script: after a stamp in its stand it goes into a stop, not back to its stand','src/game/gait.ts',"if (closingOn(def, set, s)) { s.phase = 'stand'; s.t = 0; s.held = 0; } else beginStop","if (false) { s.phase = 'stand'; s.t = 0; s.held = 0; } else beginStop",[NOSE],None),
 ('9 the bot: it does not read a nose closing\'s walk off past its wall','tools/inspect/firsttimer.ts',"(ph === 'home' || (ph === 'off' && !!r.def.closing?.nose)) &&","(ph === 'home') &&",[BOTS],'NOSE TO NOSE'),
 ('10 the bot: no foot dodge in a nose closing','tools/inspect/firsttimer.ts',"(!r.def.closing || !!r.def.closing.nose) && onFloor","!r.def.closing && onFloor",[BOTS],'NOSE TO NOSE'),
 ('11 the bot: it leaves the mark as soon as the sniff is over (does not wait for its hindmost foot)','tools/inspect/firsttimer.ts',"else if ((rearmost(r) - p.x) * r.def.dir > FOOT_HALF * r.tall + HERO_CORE + 52) this.noseLeft.add(r);","else this.noseLeft.add(r);",[BOTS],'NOSE TO NOSE'),
 ('12 the script: a jump at the mark is not heard','src/game/gait.ts',"const over = !h.grounded && Math.abs(h.x - noseMark(def)) <= noseRoom(def);","const over = false;",[NOSE],None),
]
with open(L,'w') as f: f.write(f"plants, once each, clean worktree of cb9795b77, each put back (git checkout); started {subprocess.run('TZ=America/New_York date',shell=True,capture_output=True,text=True).stdout}")
for name,file,a,b,tests,pat in plants:
    s=open(file).read()
    if s.count(a)!=1:
        open(L,'a').write(f"PLANT {name}: NOT PLANTED (text found {s.count(a)} times)\n"); continue
    open(file,'w').write(s.replace(a,b))
    cmd=['npx','tsx','--test']+(['--test-name-pattern',pat] if pat else [])+tests
    r=subprocess.run(cmd,capture_output=True,text=True)
    out=r.stdout+r.stderr
    counts=' '.join(re.findall(r'^# (?:tests|pass|fail) \d+',out,re.M))
    fails=[l[:150] for l in out.split('\n') if l.startswith('not ok')]
    subprocess.run(['git','checkout','--',file])
    open(L,'a').write(f"PLANT {name}: {'RED' if r.returncode else 'GREEN (NOT CAUGHT)'} exit {r.returncode}; {counts}\n"+''.join('    '+x+'\n' for x in fails[:6]))
st=subprocess.run(['git','status','--short'],capture_output=True,text=True).stdout
open(L,'a').write(f"put back: git status --short is {'clean' if not st.strip() else st}\nEXIT 0 {subprocess.run('TZ=America/New_York date',shell=True,capture_output=True,text=True).stdout}")
