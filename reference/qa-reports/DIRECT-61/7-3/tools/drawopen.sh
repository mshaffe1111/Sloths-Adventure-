#!/usr/bin/env bash
# The draw check on 7-3 with each carving counted OPEN (DIRECT-61; the lead, 12-23: "that is the dearest moment of the level").
# The plain check pins him in the air, so no carving ever opens there. Here each carving has two spots: the first one counts it on its wall and opens it as it ends, the second counts it open.
# Look at the pictures it leaves (spots/): the second and the fourth must show the carving open.
cd "$(dirname "$0")/../../../../.."
export PERF_SHOT_SPOTS=1 PERF_SPOT_AT=900:1700,900:1700,3322:1700,3322:1700 DRAWCHECK_SCENARIOS=7-53
export PERF_PROBE='const p=e.pieces.find(q=>q.kind==="picture");const i=e.player.x<2000?0:1;const was=p.run?p.run.phase:null;if(p.run&&globalThis.__shut!==i){globalThis.__shut=i;p.run.game.done=false;p.run=null;e.closePicture&&e.closePicture();}else if(!p.run){Object.assign(e.player,{grounded:true,vx:0,vy:0,y:p.walls[i].row.floor});p.walls[i].stood=null;for(let k=0;k<40&&!p.run;k++){Object.assign(e.player,{x:p.walls[i].row.x,y:p.walls[i].row.floor,vx:0,vy:0,grounded:true});p.step(1/30,e.pieceHost);}}return {was,now:p.run?p.run.phase:null,i}'
timeout 400 node tools/perf/drawcheck.mjs 2>&1 | grep -vE "uncut spots" | tail -14 | cut -c1-240
