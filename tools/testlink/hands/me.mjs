// my hand over handplay: do(moves), S state, near(): what stands on the screen, hop(x,y), walk(x), pic
export const mk = (port) => {
  const h = {}; let last = {};
  h.do = async (m) => { const t = await (await fetch(`http://127.0.0.1:${port}`, { method: 'POST', body: m })).text(); const i = t.indexOf('{'), j = t.indexOf('}'); last = JSON.parse(t.slice(i, j + 1)); last.t = parseFloat(t); const news = t.split('\n').slice(1).filter(Boolean); for (const n of news) if (/HURT|END|ERROR|STOPPED/.test(n)) console.log(last.t.toFixed(1), n.trim()); last.news = news; return last; };
  h.read = async (js) => { const s = await h.do(`read ${js}`); const n = s.news.find((q) => q.includes(' = ')); return JSON.parse(n.slice(n.lastIndexOf(' = ') + 3)); };
  h.near = (r = 500, up = 700) => h.read(`e.platforms.filter(q=>!q.broken&&q.x<p.x+${r}&&q.x+q.width>p.x-${r}&&Math.abs(q.y-p.y)<${up}).map(q=>[q.id,Math.round(q.x),Math.round(q.x+q.width),Math.round(q.y),q.type].join("|"))`);
  h.pic = (n) => h.do(`shot ${n}`);
  h.walk = async (x, near = 12, ms = 5000) => { let s = await h.do('wait 1'); if (Math.abs(x - s.x) < near) return s; const d = x > s.x ? 1 : -1; await h.do(`down a .5 .75; move a ${40 * d} 0 34`); for (let t = 0; t < ms && (x - s.x) * d > near; t += 34) s = await h.do('wait 34'); return h.do('up a; wait 60'); };
  // one thumb: a push to the side and a flick up, a second flick where it is far or high, then it leans him to x and lifts as he lands
  // two thumbs: a steers (left of the screen), b flicks up to hop, and again in the air
  h.hop = async (x, y, twice, float = false) => {
    let s = await h.do('wait 1'); const dist = Math.abs(x - s.x), rise = s.y - y, t2 = twice ?? (dist > 175 || rise > 92); let off = 0, up = 1, fold = false;
    const want = () => { const e = x - s.x - s.vx * 0.1; return Math.abs(e) < 9 ? 0 : Math.sign(e) * 36; };
    const run = async (w) => { if (w === off) return; if (off && !w) await h.do('up a'); else if (off) await h.do(`up a; down a .22 .75; move a ${w} 0 17`); else await h.do(`down a .22 .75; move a ${w} 0 17`); off = w; };
    const air = rise > 60 && dist < 90; if (!air) await run(want());
    await h.do('down b .78 .75; move b 0 -56 34');
    for (let k = 0; k < 60; k++) {
      s = await h.do('wait 34'); if (s.ground && k > 7) break;
      if (up === 1 && t2 && !s.ground && s.vy > -300) { await h.do('up b; down b .78 .75; move b 0 -56 34'); up = 2; }
      if (!fold && !float && (up === 2 || !t2) && !s.ground && s.vy > -40) { await h.do('up b'); fold = true; }
      if (!s.ground) await run(want());
    }
    if (off) await h.do('up a'); if (!fold) await h.do('up b'); return h.do('wait 17');
  };
  return h;
};
