// Interactive play-test: opens the real game (no ?shot=), clicks through the whole
// puzzle — bookshelf, cat, window, chest, lantern — and asserts the win screen,
// with zero page errors and zero external requests. Run: node tools/playtest.mjs
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('..', import.meta.url));
const root = resolve(here, 'game');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8' };
const server = createServer((req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  let p = decodeURIComponent(url.pathname); if (p.endsWith('/')) p += 'index.html';
  const f = resolve(join(root, normalize(p)));
  if (f !== root && !f.startsWith(root + sep)) { res.writeHead(403).end(); return; }
  try { const s = statSync(f).size; res.writeHead(200, { 'content-type': MIME[extname(f).toLowerCase()] ?? 'application/octet-stream', 'content-length': s }); createReadStream(f).pipe(res); }
  catch { res.writeHead(404).end(); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const browser = await chromium.launch({
  executablePath: '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome',
  args: ['--no-sandbox'],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
const external = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('request', (req) => { if (!req.url().startsWith(`http://127.0.0.1:${port}`)) external.push(req.url()); });

const state = () => page.evaluate(() => window.__lantern);
await page.goto(`http://127.0.0.1:${port}/index.html`, { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
let s = await state();
console.log('title screen:', JSON.stringify(s));
if (s.screen !== 'title') throw new Error('expected title screen');

// Click to begin.
await page.mouse.click(640, 360);
await page.waitForTimeout(300);
s = await state();
if (s.screen !== 'play') throw new Error('expected play screen after title click');

// Chest first: locked without the key.
await page.mouse.click(255, 545);
await page.waitForTimeout(200);
s = await state();
if (s.hasKey) throw new Error('key should not be found yet');
console.log('chest locked:', JSON.stringify(s.dialogue));

// Bookshelf: find the brass key.
await page.mouse.click(575, 355);
await page.waitForTimeout(200);
s = await state();
console.log('after bookshelf:', JSON.stringify(s));
if (!s.hasKey || s.inventory.length !== 1) throw new Error('expected brass key in inventory');

// Cat: talks, and remembers the key.
await page.mouse.click(810, 530);
await page.waitForTimeout(200);
s = await state();
if (!s.metCat) throw new Error('cat should have been met');
console.log('cat says:', JSON.stringify(s.dialogue));

// Window: catch the fireflies.
await page.mouse.click(1065, 235);
await page.waitForTimeout(200);
s = await state();
console.log('after window:', JSON.stringify(s));
if (!s.hasJar || s.inventory.length !== 2) throw new Error('expected firefly jar in inventory');

// Chest with the key: opens.
await page.mouse.click(255, 545);
await page.waitForTimeout(200);
s = await state();
if (!s.chestOpen) throw new Error('chest should be open');
console.log('chest open:', JSON.stringify(s.dialogue));

// Lantern with the jar: win.
await page.mouse.click(430, 145);
await page.waitForTimeout(300);
s = await state();
console.log('after lantern:', JSON.stringify(s));
if (s.screen !== 'win' || !s.lanternLit) throw new Error('expected win screen');
if (s.steps !== 4) throw new Error(`expected 4 steps, got ${s.steps}`);

// Pause / restart from the win screen via R.
await page.keyboard.press('KeyR');
await page.waitForTimeout(300);
s = await state();
console.log('after restart:', JSON.stringify(s));
if (s.screen !== 'play' || s.steps !== 0 || s.inventory.length !== 0) throw new Error('restart did not reset');

await page.screenshot({ path: '/tmp/lantern-playtest.jpg', type: 'jpeg', quality: 82 });
console.log('page errors:', errors.length ? errors : 'none');
console.log('external requests:', external.length ? external : 'none');
if (errors.length) throw new Error('page errors found');
if (external.length) throw new Error('external requests found');
await browser.close();
server.close();
console.log('PLAYTEST PASSED');
