import re
def rd(p): return open(p).read()
def wr(p,s): open(p,'w').write(s)
p='src/game/wayside.test.ts'; s=rd(p); s=re.sub(r"<<<<<<< [^\n]*\n.*?=======\n(.*?)>>>>>>> [^\n]*\n",lambda m:m[1],s,flags=re.S); wr(p,s)
p='src/game/zones.test.ts'; s=rd(p)
i=s.index("/**\n * WORLD 9 laid by hand (the lead's ruling, 12-28: what follows him"); j=s.index("\n",s.index("const hoardLaid ="))+1; s=s[:i]+s[j:]
def sub(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:90],s.count(a)); s=s.replace(a,b)
sub("  const hoard = s.config.worldIndex === 9 ? hoardLaid(s).filter(on).map(({ kind, x0, x1 }) => ({ kind, x0, x1 })) : [];\n",""); sub("...nights, ...hoard, ...waterLaid","...nights, ...waterLaid"); sub(", ...Object.values(HOARD_ROWS).map((q) => q.kind)","")
i=s.index("      if (!row && l.worldIndex === 9) for (const lay of DIRECT_LEVELS"); s=s[:i]+s[s.index("\n",i)+1:]
i=s.index("  behind: { kind: 'who follows him', at:"); s=s[:i]+"  // (9-8: at every knot the thread is tied to him, and there what follows him sets out; only where there is a lantern for it to light)\n  behind: { kind: 'who follows him', at: ({ row }: { row: BehindRow }) => (row.lanterns.length ? row.knots.map((q) => ({ x0: q.x - 30, x1: q.x + 30, top: q.floor, bottom: q.floor })) : []) },"+s[s.index("\n",i):]
i=s.index("test(\"World 9 laid by hand counts by its own thing"); j=s.index("\n});\n",i)+5
s=s[:i]+"""test('9-8: he comes to every knot of it; and with nothing for it to light, it is no thing of its own', () => {
  for (const d of ['normal', 'easy'] as const) {
    const s = generateStage(levels.find((l) => l.id === '9-8')!, d), reach = validateStage(s).reachableIds, w = s.behind!, own = (more: object) => handLaid({ ...s, ...more } as typeof s, reach).filter((q) => q.kind === FIRE_ROWS.behind.kind);
    assert.equal(own({}).length, w.row.knots.length, d); assert.deepEqual(own({ behind: { ...w, row: { ...w.row, lanterns: [] } } }), [], d);
  }
});
"""+s[j:]; wr(p,s)
p='src/game/touchGestures.ts'; s=rd(p)
s,n=re.subn(r"<<<<<<< [^\n]*\n(.*?)\|\|\|\|\|\|\| [^\n]*\n.*?=======\n(.*?)>>>>>>> [^\n]*\n",lambda m:m[2].replace("(q.rise >= TUNING.groundJumpPx && q.speed >= TUNING.riseSpeed)","(q.rise >= this.jumpPx() && q.speed >= this.upSpeed())"),s,flags=re.S); assert n<=1 and 'this.jumpPx() && q.speed >= this.upSpeed()' in s; wr(p,s)
