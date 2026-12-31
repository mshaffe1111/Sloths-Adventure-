/**
 * The generator compiled as its files load, not at the first tap (the lead, 12-30: a rolled stage's first build within 150 ms). Half of a
 * cold first build was the browser reading and compiling the 450 functions it had not run yet, on the main thread, while the player waited.
 * A file whose first line is HINT is compiled whole as it comes in (Chrome and Android's web view, V8's explicit compile hints; a
 * browser that does not know the line reads a comment). Only the files that hold the generator: the start screen comes up as soon with it,
 * the game keeps about 10 MB more, and all files compiled ahead gained nothing over these (measured on the built game at CPU x4).
 * vite.config.ts puts it in; chunkcheck.mjs holds that it is there; buildcheck.mjs times the builds with it.
 */
export const HINT = '//# allFunctionsCalledOnLoad\n';
/** the modules a rolled stage is built by: the pipeline and its helpers, the level check, the physics, the listed worlds' kits */
const GENERATOR = /src\/game\/(gen2\/(pipeline|kept|tower|dark|chaseLay|riverLay)|levelCheck|physics|gen2\/worlds\/(w1|w2|w3)[A-Za-z0-9]*)\.ts$/;
/** words of the generator's own that a build keeps: a file with one of them holds it */
export const MARKS = ['crumbling tiles needed: ', 'stands too close'];

export function compileAhead() {
  return {
    name: 'compile-ahead', apply: 'build', enforce: 'post',
    generateBundle(_o, bundle) {
      for (const f of Object.values(bundle)) if (f.type === 'chunk' && f.moduleIds.some((m) => GENERATOR.test(m.replace(/\\/g, '/')))) f.code = HINT + f.code;
    },
  };
}
