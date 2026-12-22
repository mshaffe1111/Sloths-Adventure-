set -e
cd /home/user/perfwt/j6; git checkout -q -- .; git clean -fdq src; (cd ../j6n && git add -AN src && git diff) | git apply
python3 - <<'P'
O='(globalThis as any).__old'
def r(p,prs):
    s=open(p).read()
    for a,b in prs: assert a in s,a; s=s.replace(a,b)
    open(p,'w').write(s)
r('src/game/w5LightLook.ts',[("if (lit > w * h","if (%s || lit > w * h"%O)])
r('src/game/w5MoonLook.ts',[("const plain = n ===","const plain = !%s && (n ==="%O),("kx >= 0.7, quality","kx >= 0.7), quality"),
("ctx.globalAlpha = was * left * near;\n        ctx.imageSmoothingQuality = 'low';","ctx.globalAlpha = was * left * near;\n        if (!%s) ctx.imageSmoothingQuality = 'low';"%O),
("  ctx.fillStyle = 'rgba(14, 14, 38, 0.838)';","  if (%s) { const cv = art('night')!; ctx.drawImage(cv, cv.width - 2, 0, 2, cv.height, x, y, w, h); return; }\n  ctx.fillStyle = 'rgba(14, 14, 38, 0.838)';"%O),
("  const x0 = Math.min(pool.x - pool.w / 2, bloom","  if (%s) { put(ctx, 'light', pool.x, pool.y, lit * 0.62, pool.w / 256, pool.h / 256); put(ctx, 'light', bloom.x, bloom.y, lit * 0.9, bloom.w / 256); return; }\n  const x0 = Math.min(pool.x - pool.w / 2, bloom"%O)])
P
