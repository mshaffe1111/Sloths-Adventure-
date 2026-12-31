/**
 * PICTURES ON THEIR WAY OUT (the lead, 12-30; ENG-W6LEAF): nothing draws or loads them any more, they are only still on the server for a page of an older version that was open while the new one came. Such a page
 * renews itself at the title or on the map, but from one level straight to the next it goes on as it is, and a picture it cannot get keeps it on the title card for 20 s longer (measured on 0.10.31, 7-1 and 8-3).
 * Their addresses stay the same as long as the files do. Each goes in the release after the one it was last asked for in: tools/perf/filelist.nolevel.json `going` says which. Imported by main.tsx for the build alone
 */
export const WAY_OUT: readonly string[] = [
  new URL('../assets/w7/vine-anchors.webp', import.meta.url).href,
  new URL('../assets/w6to10/gemini/w7a-puzzle-take2.webp', import.meta.url).href,
  new URL('../assets/w6to10/props-made/w7-plates.webp', import.meta.url).href,
  new URL('../assets/props/w8-water.webp', import.meta.url).href,
];
