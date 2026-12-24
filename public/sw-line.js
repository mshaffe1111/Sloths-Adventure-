/* THE OFFLINE STORE STEPS ASIDE (DIRECT-63, 12-24; src/game/nextFiles.ts). On the first visit this worker brings the whole game, 208 MB, one file after the other, and on a slow line it took a fifth of it while a level's own
   pictures were on their way. The page says 'hold' for as long as it fetches them; the store asks for no new file meanwhile (the one under way comes in), and goes on by itself: after 'go', or 15 s after the last 'hold'.
   Only while it is being installed: once it answers for the page it holds nothing back. Loaded by the built worker before anything else (vite.config.ts, workbox.importScripts). */
(() => {
  let filling = false, until = 0;
  const real = self.fetch.bind(self);
  self.addEventListener('install', () => { filling = true; });
  self.addEventListener('activate', () => { filling = false; });
  self.addEventListener('message', (e) => {
    if (e.data === 'line:hold') until = Date.now() + 15000;
    else if (e.data === 'line:go') until = 0;
  });
  self.fetch = async (...a) => {
    while (filling && Date.now() < until) await new Promise((r) => setTimeout(r, 200));
    return real(...a);
  };
})();
