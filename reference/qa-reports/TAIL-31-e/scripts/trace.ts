import '/tmp/claude-0/-home-user-Sloths-Adventure-/19ff624a-c77f-5a2f-8282-4f4d252d54af/scratchpad/tree/tools/engine/draft.ts';
import { FirstTimerRun, FT_CHILD, FT_MIDDLE, FT_EXPERT } from '/tmp/claude-0/-home-user-Sloths-Adventure-/19ff624a-c77f-5a2f-8282-4f4d252d54af/scratchpad/tree/tools/inspect/firsttimer.ts';
import { firstTimer } from '/tmp/claude-0/-home-user-Sloths-Adventure-/19ff624a-c77f-5a2f-8282-4f4d252d54af/scratchpad/tree/tools/inspect/firsttimer.ts';
import { RealPlay } from '/tmp/claude-0/-home-user-Sloths-Adventure-/19ff624a-c77f-5a2f-8282-4f4d252d54af/scratchpad/tree/src/game/realPlay.ts';
const bots: any = { child: FT_CHILD, middle: FT_MIDDLE, expert: FT_EXPERT };
const [bot, ...seeds] = process.argv.slice(2);
for (const s of seeds.map(Number)) {
  const st: any = new RealPlay('3-1', s).stage;
  const g = st.gen2; const legs = g.tower.route.legs as any[]; const sec = (y: number) => { let L: any = null; for (const l of legs) if (Math.min(l.entry.y, l.exit.y) <= y + 10) L = l; const S = L && g.sections.find((q: any) => q.uid === L.uid); return S ? `${S.uid} ${S.template}${S.mirrored ? ' (m)' : ''}` : '?'; };
  const r: any = firstTimer('3-1', s, bots[bot], { cap: 1200, dotSetting: true });
  const plats = st.platforms as any[];
  const near = (x: number, y: number) => plats.filter((q) => q.y >= y - 10 && q.y <= y + 220 && q.x <= x + 160 && q.x + q.width >= x - 160).map((q) => `${q.type ?? ''}#${q.id}[${Math.round(q.x)}-${Math.round(q.x + q.width)}@${Math.round(q.y)}${q.crumble||q.type==='crumble'?' C':''}]`).join(' ');
  const vines = (x: number, y: number) => (st.vines as any[]).filter((v) => Math.abs(v.x - x) < 220 && v.bottomY > y - 40 && v.topY < y + 260).map((v) => `v${Math.round(v.x)}[${Math.round(v.topY)}-${Math.round(v.bottomY)}]`).join(' ');
  console.log(`== ${bot} seed ${s} end ${r.end} rescues ${r.rescues} `);
  for (const k of r.stuck) console.log(`STUCK [${sec(k.y)}] ${k.x},${k.y} t${k.t} dur${k.dur} resc${k.rescued} | ${k.what} | ${near(k.x, k.y)} | ${vines(k.x, k.y)}`);
  for (const h of r.harms) if (h.kind === 'life') console.log(`LIFE [${sec(h.y)}] ${h.x},${h.y} t${h.t} ${h.cause} | ${near(h.x, h.y - 200)} | ${vines(h.x, h.y - 200)}`);
}
