// Tests dans un vrai navigateur (Chrome installé sur la machine) sur le contenu de dist/.
// npm run build && npm run test:browser
import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join } from 'node:path';
import { chromium } from 'playwright-core';

const DIST = process.env.DIST ?? 'dist';
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.xml': 'text/xml', '.txt': 'text/plain' };
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(req.url.split('?')[0]);
  try {
    const file = join(DIST, path.endsWith('/') ? `${path}index.html` : path);
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' }).end(body);
  } catch { res.writeHead(404, { 'Content-Type': types['.html'] }).end(await readFile(join(DIST, '404.html'))); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const B = `http://127.0.0.1:${server.address().port}`;
const urls = (await readdir(DIST, { recursive: true })).filter((f) => f.endsWith('index.html')).map((f) => `/${f.slice(0, -10)}`).concat('/nexiste-pas/');
const browser = await chromium.launch({ channel: 'chrome' });
const axe = await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

let checks = 0;
const failures = [];
const check = (name, ok, detail = '') => { checks++; if (!ok) failures.push(`${name} ${detail}`); };
const pool = async (jobs, n, fn) => { const q = [...jobs]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()); })); };
/** Largeur réelle du document : ce que l'on peut faire défiler latéralement. */
const overflow = (p) => p.evaluate(() => { scrollTo(9999, 0); const x = scrollX; scrollTo(0, 0); return Math.max(x, document.documentElement.scrollWidth - document.documentElement.clientWidth); });

// 1. Débordement : toutes les pages, sept largeurs, trois modes.
const widths = [320, 360, 390, 768, 1024, 1440, 1920];
await pool([{}, { reducedMotion: 'reduce' }, { javaScriptEnabled: false }], 3, async (mode) => {
  const ctx = await browser.newContext(mode);
  await pool(urls, 2, async (u) => {
    const p = await ctx.newPage();
    for (const width of widths) {
      await p.setViewportSize({ width, height: 850 });
      if (width === widths[0]) await p.goto(B + u, { waitUntil: 'load' });
      const x = await overflow(p);
      check('débordement', x <= 0, `${u} ${width}px ${JSON.stringify(mode)} : ${x}px`);
    }
    await p.close();
  });
  await ctx.close();
});

// 2. Accessibilité (axe, WCAG 2.2 AA) et erreurs de console.
await pool(urls.flatMap((u) => [390, 1440].map((w) => [u, w])), 4, async ([u, width]) => {
  const p = await browser.newPage({ viewport: { width, height: 850 }, reducedMotion: 'reduce' });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => m.type() === 'error' && !(u === '/nexiste-pas/') && errors.push(m.text()));
  await p.goto(B + u, { waitUntil: 'load' });
  await p.evaluate(axe);
  const v = await p.evaluate(async () => (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] })).violations.map((x) => `${x.id} ×${x.nodes.length} ${x.nodes[0].html.slice(0, 120)}`));
  check('axe', !v.length, `${u} ${width} : ${v.join(' | ')}`);
  check('console', !errors.length, `${u} : ${errors.join(' | ')}`);
  await p.close();
});

// 3. Module de réservation.
const day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const ids = { lys: ['1578844802', '1634193365332746147'], gueyze: ['1578844804', '1648696592475284530'], padere: ['1578844803', '1634250508044972663'], baron: ['1578844805', '1707472276142484455'] };
const [from, to] = [day(20), day(23)];
const link = (p, platform) => p.locator(`main form a[data-platform=${platform}]`).first().getAttribute('href').then((h) => new URL(h));
const fill = async (p, a, d, g) => { await p.fill('main [name=arrival]', a); await p.fill('main [name=departure]', d); if (g) await p.selectOption('main [name=guests]', g); };
const verify = async (p, label, slug, stay) => {
  const [bk, ab] = [await link(p, 'booking'), await link(p, 'airbnb')];
  check(`${label} Booking chambre`, bk.hash === (slug ? `#room_${ids[slug][0]}` : ''), bk.href);
  check(`${label} Airbnb chambre`, slug ? ab.pathname === `/rooms/${ids[slug][1]}/room-details` && ab.searchParams.get('room_id') === ids[slug][1] : /^\/rooms\/\d+$/.test(ab.pathname), ab.href);
  const got = [bk, ab].map((u, i) => (i ? ['check_in', 'check_out', 'adults'] : ['checkin', 'checkout', 'group_adults']).map((k) => u.searchParams.get(k)).join());
  check(`${label} dates`, got.every((g) => g === (stay ?? [null, null, null]).join()), got.join(' / '));
};
await pool([['fr', '/chambres/', '/reserver/'], ['en', '/en/rooms/', '/en/book/']], 2, async ([lang, roomsUrl, bookUrl]) => {
  const p = await browser.newPage({ viewport: { width: 1280, height: 850 } });
  for (const slug of Object.keys(ids)) {
    await p.goto(`${B}${roomsUrl}${slug}/`);
    await verify(p, `${lang} ${slug} sans dates`, slug);
    await fill(p, from, to, '1');
    await verify(p, `${lang} ${slug} avec dates`, slug, [from, to, '1']);
  }
  await p.goto(B + bookUrl);
  await fill(p, from, to, '2');
  await verify(p, `${lang} réserver`, null, [from, to, '2']);
  check(`${lang} nuits`, /3 (nuits|nights)/.test(await p.locator('main .status').innerText()), await p.locator('main .status').innerText());
  for (const slug of ['gueyze', 'baron']) { await p.selectOption('main [name=room]', slug); await verify(p, `${lang} réserver ${slug}`, slug, [from, to, '2']); }
  await p.selectOption('main [name=room]', '');
  await verify(p, `${lang} retour à toutes`, null, [from, to, '2']);
  await p.selectOption('main [name=guests]', '4');
  check(`${lang} conseil groupe`, await p.locator('main .group').isVisible());
  await p.fill('main [name=departure]', from);
  await verify(p, `${lang} départ = arrivée`, null);
  check(`${lang} message d’ordre`, (await p.locator('main .status').innerText()).length > 10);
  await p.fill('main [name=departure]', '');
  await verify(p, `${lang} départ vide`, null);
  await fill(p, day(-3), day(2));
  await verify(p, `${lang} date passée`, null);
  await p.close();
});

// 4. Navigation, menus, galerie, langue, barre mobile.
{
  const p = await browser.newPage({ viewport: { width: 1280, height: 850 } });
  await p.goto(`${B}/chambres/lys/`);
  await p.keyboard.press('Tab');
  check('lien d’évitement', await p.evaluate(() => document.activeElement.className.includes('skip')));
  await p.focus('[data-photo="1"]'); await p.keyboard.press('Enter');
  const caption = p.locator('dialog figcaption');
  check('galerie au clavier', (await caption.innerText()).includes('2/5'));
  await p.keyboard.press('ArrowRight'); check('photo suivante', (await caption.innerText()).includes('3/5'));
  await p.keyboard.press('Escape');
  check('galerie fermée, focus rendu', await p.evaluate(() => !document.querySelector('dialog').open && !!document.activeElement.dataset.photo));
  for (const [a, z] of [['/chambres/lys/', '/en/rooms/lys/'], ['/carnet/', '/en/guide/'], ['/en/guide/albret/', '/carnet/albret/'], ['/bienvenue/', '/en/welcome/'], ['/reserver/', '/en/book/']]) {
    await p.goto(B + a); await p.click('.lang'); await p.waitForURL(B + z, { timeout: 5000 }).catch(() => {});
    check('changement de langue', p.url() === B + z, `${a} → ${p.url()}`);
  }
  await p.goto(`${B}/`); await p.click('header nav a[href="/carnet/"]'); check('menu Carnet', p.url() === `${B}/carnet/`);
  await p.click('nav a[href="#river"]'); await p.waitForTimeout(400);
  const top = await p.locator('#river h2').evaluate((e) => e.getBoundingClientRect().top);
  const nav = await p.locator('main nav:has(a[href="#river"])').evaluate((e) => e.getBoundingClientRect().bottom);
  check('ancre du Carnet sous le menu', top >= nav && top < 700, `${top} / ${nav}`);
  await p.close();

  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await m.goto(`${B}/`);
  const bar = () => m.locator('.bar').evaluate((e) => getComputedStyle(e).visibility === 'visible');
  await m.waitForTimeout(400); check('barre masquée près des boutons', !(await bar()));
  await m.locator('.map').first().evaluate((e) => e.scrollIntoView({ block: 'start' })); await m.waitForTimeout(500); check('barre visible au défilement', await bar());
  check('photo dans le premier écran mobile', await m.evaluate(() => { scrollTo(0, 0); return document.querySelector('.hero img').getBoundingClientRect().top < 320; }));
  await m.locator('summary').first().tap(); check('menu mobile ouvert', await m.locator('details.mobile').evaluate((d) => d.open));
  await m.keyboard.press('Escape'); check('menu mobile fermé', !(await m.locator('details.mobile').evaluate((d) => d.open)));
  await m.goto(`${B}/chambres/baron/`);
  check('barre d’une chambre → sa réservation', (await m.locator('.bar').getAttribute('href')) === '#dates');
  await m.close();
}

// 5. Sans JavaScript ; cookies et requêtes vers des tiers.
{
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const p = await ctx.newPage();
  await p.goto(`${B}/chambres/gueyze/`);
  await verify(p, 'sans JS', 'gueyze');
  check('champs masqués sans JS', !(await p.locator('main .fields').isVisible()));
  await ctx.close();
  const c = await browser.newContext(); const q = await c.newPage(); const out = new Set();
  q.on('request', (r) => { if (!r.url().startsWith(B) && !r.url().startsWith('data:')) out.add(r.url()); });
  for (const u of ['/', '/chambres/lys/', '/carnet/', '/reserver/']) await q.goto(B + u, { waitUntil: 'networkidle' });
  check('aucune requête tierce', out.size === 0, [...out].join(' '));
  check('aucun cookie', (await c.cookies()).length === 0);
  await c.close();
}

await browser.close();
server.close();
console.log(`${checks} contrôles, ${urls.length} pages, ${failures.length} échec(s).`);
if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
