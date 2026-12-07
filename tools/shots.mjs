// Takes the 4 real screenshots in shots.json with Playwright Chromium.
// Serves game/ on localhost, opens each ?shot= scene, waits for the staged frame,
// and saves a JPEG (quality 82) to screenshots/. Run:  node tools/shots.mjs
// Requires playwright-core (in the HELIO-9 folder's node_modules) + the cached Chromium.
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { createReadStream, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('..', import.meta.url));
const root = resolve(here, 'game');
const shots = JSON.parse(readFileSync(join(here, 'shots.json'), 'utf8'));

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8' };

const server = createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  let pathname = decodeURIComponent(url.pathname);
  if (pathname.endsWith('/')) pathname += 'index.html';
  const file = resolve(join(root, normalize(pathname)));
  if (file !== root && !file.startsWith(root + sep)) { res.writeHead(403).end(); return; }
  try {
    const size = statSync(file).size;
    res.writeHead(200, { 'content-type': MIME[extname(file).toLowerCase()] ?? 'application/octet-stream', 'content-length': size, 'cache-control': 'no-store' });
    createReadStream(file).pipe(res);
  } catch { res.writeHead(404).end('not found'); }
});

await new Promise((resolveListen) => server.listen(0, '127.0.0.1', resolveListen));
const port = server.address().port;
console.log(`serving game/ on http://127.0.0.1:${port}`);

const browser = await chromium.launch({
  executablePath: '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome',
  args: ['--no-sandbox'],
});
for (const shot of shots) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('console', (m) => { if (m.type() === 'error') console.log(`[${shot.name}] console error:`, m.text()); });
  page.on('pageerror', (e) => console.log(`[${shot.name}] page error:`, String(e)));
  await page.goto(`http://127.0.0.1:${port}/index.html${shot.query}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);
  const state = await page.evaluate(() => window.__lantern || null);
  console.log(`[${shot.name}] state:`, JSON.stringify(state));
  const out = join(here, 'screenshots', shot.name);
  await page.screenshot({ path: out, type: 'jpeg', quality: 82 });
  const bytes = statSync(out).size;
  console.log(`[${shot.name}] ${bytes} bytes ${bytes > 262144 ? 'OVER 256KiB CAP!' : 'ok'}`);
  await page.close();
}
await browser.close();
server.close();
console.log('done');
