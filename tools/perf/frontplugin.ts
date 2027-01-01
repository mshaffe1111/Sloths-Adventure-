/**
 * The front page's place in the build (src/front/front.ts): its script and style sheet are written into index.html itself, its pictures'
 * built names with them, and the game's own tags are put aside in <template id="game">, where no browser asks for them: front.ts hangs
 * them on the page once the page stands. `off`: a toy's own page, which has none of it. `packs`: the test
 * link, which may hold 440 files: the pictures travel in three packs instead of a file each.
 */
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import type { Plugin } from 'vite';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), A = 'src/assets/';
/** a picture's name on the page -> its file under src/assets */
export function frontPics(): Record<string, string> {
  const out: Record<string, string> = { sign: 'ui/sign-big.webp', leaf: 'ui/leaf-token.webp', satchel: 'ui/satchel.webp' };
  for (const n of ['map', 'story', 'howto', 'sound', 'gear', 'play', 'star']) out[n] = `icons/${n}.webp`;
  for (const f of readdirSync(path.join(root, A, 'front'))) if (f.endsWith('.webp')) out[f.slice(0, -5)] = `front/${f}`;
  // (the finished game's own set, with the low sun on them; whoever is gone by then, and the two whose light is laid on, are not in it)
  for (const f of readdirSync(path.join(root, A, 'front/sunrise'))) if (f.endsWith('.webp') && !/^(pokey|meeca|general|bud|snail)\./.test(f)) out[`sunrise/${f.slice(0, -5)}`] = `front/sunrise/${f}`;
  return out;
}
const FONTS = { cherry: 'fonts/cherry-bomb-one-latin-400-normal.woff2', outfit: 'fonts/outfit-latin-700-normal.woff2' };
const day = (iso: string) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'America/New_York' }); };

export function frontPage(o: { version: string; buildTime: string; store?: boolean; off?: boolean; packs?: boolean }): Plugin {
  let base = '/', serve = false;
  const refs = new Map<string, string>(), names = new Map<string, string>();
  const files = [...(o.packs ? [] : Object.values(frontPics())), ...Object.values(FONTS)];
  /** the pack a picture travels in */
  const packOf = (k: string) => (/^w\d/.test(k) ? 'worlds' : k.startsWith('sunrise/') ? 'sunrise' : 'kit');
  const script = async (url: (f: string) => string) => {
    const { build } = await import('esbuild'), pics = Object.fromEntries(Object.entries(frontPics()).map(([k, f]) => [k, o.packs && !serve ? `pack:${base}front-${packOf(k)}.json` : url(f)]));
    const r = await build({ entryPoints: [path.join(root, 'src/front/front.ts')], bundle: true, write: false, minify: !serve, format: 'iife', target: 'es2020', legalComments: 'none', define: { __FRONT_PICS__: JSON.stringify(pics), __FRONT_VERSION__: JSON.stringify(o.version), __FRONT_DAY__: JSON.stringify(day(o.buildTime)), __FRONT_STORE__: String(!!o.store) } });
    return r.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
  };
  return {
    name: 'front-page', enforce: 'post',
    configResolved(c) { base = c.base; serve = c.command === 'serve'; },
    buildStart() { if (!serve && !o.off) for (const f of files) refs.set(f, this.emitFile({ type: 'asset', name: path.basename(f), originalFileName: A + f, source: readFileSync(path.join(root, A, f)) })); },
    renderStart() {
      names.clear(); if (!o.packs || serve || o.off) return;
      const P: Record<string, Record<string, string>> = {}; for (const [k, f] of Object.entries(frontPics())) (P[packOf(k)] ??= {})[k] = `data:image/webp;base64,${readFileSync(path.join(root, A, f)).toString('base64')}`;
      for (const [k, v] of Object.entries(P)) this.emitFile({ type: 'asset', fileName: `front-${k}.json`, source: JSON.stringify(v) });
    },
    generateBundle: { order: 'pre', handler() { for (const [f, r] of refs) names.set(f, this.getFileName(r)); } },
    transformIndexHtml: { order: 'post', async handler(html, ctx) {
      if (o.off) return html.replace(/\s*<!--front-->[\s\S]*?<!--\/front-->/g, '').replace('</head>', '  <style>html, body { margin: 0; height: 100%; background: #0b1a13; }</style>\n  </head>');
      const url = (f: string) => (serve ? `/${A}${f}` : base + names.get(f)), css = readFileSync(path.join(root, 'src/front/front.css'), 'utf8').replace(/%(\w+)%/g, (_, k: keyof typeof FONTS) => url(FONTS[k])).replace(/\s*\n\s*/g, ' ');
      let page = html.replace('<!--front.css-->', () => `<style>${css}</style>`), aside = '';
      if (!serve) {
        const kb = (h: string) => { const f = ctx.bundle?.[h.replace(base, '')]; return f ? Math.max(1, Math.round(gzipSync(f.type === 'chunk' ? f.code : Buffer.from(f.source as Uint8Array)).length / 1024)) : 1; };
        page = page.replace(/[ \t]*(?:<script type="module"[^>]*src="[^"]*"[^>]*><\/script>|<link rel="(?:modulepreload|stylesheet)"[^>]*>)\n?/g, (t) => { const h = /(?:src|href)="([^"]+)"/.exec(t)![1]; aside += t.trim().replace(/^<(\w+)/, `<$1 data-kb="${kb(h)}"`) + '\n'; return ''; });
      }
      const js = await script(url);
      return page.replace('<!--game-->', () => (aside ? `<template id="game">\n${aside}</template>` : '')).replace('/*front.js*/', () => js);
    } },
  };
}
