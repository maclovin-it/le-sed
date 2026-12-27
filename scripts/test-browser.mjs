// Tests dans un vrai navigateur (Chrome installé sur la machine) sur le contenu de dist/.
// npm run build && npm run test:browser
// BROWSER=webkit ou BROWSER=firefox : moteurs de Safari et de Firefox, après « npx playwright-core install webkit firefox ».
import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { extname, join } from 'node:path';
import * as playwright from 'playwright-core';

const DIST = process.env.DIST ?? 'dist';
// Mêmes en-têtes qu'en ligne : la politique de sécurité est donc testée elle aussi.
const headers = Object.fromEntries(JSON.parse(await readFile('vercel.json', 'utf8')).headers.filter((h) => h.source === '/(.*)' && !h.has).flatMap((h) => h.headers.map((x) => [x.key, x.value])));
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.avif': 'image/avif', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.xml': 'text/xml', '.txt': 'text/plain' };
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(req.url.split('?')[0]);
  try {
    const file = join(DIST, path.endsWith('/') ? `${path}index.html` : path);
    const body = await readFile(file);
    res.writeHead(200, { ...headers, 'Content-Type': types[extname(file)] ?? 'application/octet-stream' }).end(body);
  } catch { res.writeHead(404, { 'Content-Type': types['.html'] }).end(await readFile(join(DIST, '404.html'))); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const B = `http://127.0.0.1:${server.address().port}`;
const urls = (await readdir(DIST, { recursive: true })).filter((f) => f.endsWith('index.html')).map((f) => `/${f.slice(0, -10)}`).concat('/nexiste-pas/');
const engine = process.env.BROWSER ?? 'chromium';
const browser = await playwright[engine].launch(engine === 'chromium' ? { channel: 'chrome' } : {});
const isMobile = engine === 'firefox' ? undefined : true; // Firefox ne sait pas simuler un téléphone, seulement sa taille d'écran.
const axe = await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');

// PART=1,3 ne lance que ces parties : elles sont indépendantes et peuvent tourner en parallèle.
const run = (n) => !process.env.PART || process.env.PART.split(',').includes(String(n));
let checks = 0;
const failures = [];
const check = (name, ok, detail = '') => { checks++; if (!ok) failures.push(`${name} ${detail}`); };
const pool = async (jobs, n, fn) => { const q = [...jobs]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await fn(q.shift()); })); };
/** Largeur réelle du document : ce que l'on peut faire défiler latéralement. */
const overflow = (p) => p.evaluate(() => { scrollTo(9999, 0); const x = scrollX; scrollTo(0, 0); return Math.max(x, document.documentElement.scrollWidth - document.documentElement.clientWidth); });

// 1. Débordement : toutes les pages, sept largeurs, trois modes.
const widths = [320, 360, 390, 768, 1024, 1440, 1920];
if (run(1)) await pool([{}, { reducedMotion: 'reduce' }, { javaScriptEnabled: false }], 3, async (mode) => {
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
if (run(2)) await pool(urls.flatMap((u) => [390, 1440].map((w) => [u, w])), 4, async ([u, width]) => {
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

// 2 bis. Stabilité (CLS) au chargement, sur mobile et ordinateur. Chromium seulement : les autres moteurs ne la mesurent pas.
if (run(2) && engine === 'chromium') await pool(urls.flatMap((u) => [390, 1440].map((w) => [u, w])), 4, async ([u, width]) => {
  const p = await browser.newPage({ viewport: { width, height: 844 } });
  await p.addInitScript(() => { window.cls = 0; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.cls += e.value; })).observe({ type: 'layout-shift', buffered: true }); });
  await p.goto(B + u, { waitUntil: 'networkidle' });
  const cls = await p.evaluate(() => window.cls);
  check('stabilité', cls < 0.05, `${u} ${width}px : ${cls.toFixed(3)}`);
  await p.close();
});

// 3. Module de réservation.
const day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const ids = { lys: ['1578844802', '1634193365332746147'], gueyze: ['1578844804', '1648696592475284530'], padere: ['1578844803', '1634250508044972663'], baron: ['1578844805', '1707472276142484455'] };
const [from, to] = [day(20), day(23)];
const anchor = (p, platform) => p.locator(`main form a[data-platform=${platform}]`).first();
const link = (p, platform) => anchor(p, platform).getAttribute('href').then((h) => new URL(h));
const fill = async (p, a, d, g) => { await p.fill('main [name=arrival]', a); await p.fill('main [name=departure]', d); if (g) await p.selectOption('main [name=guests]', g); };
/** `stay` : [arrivée, départ, voyageurs, chambres]. Sans chambre choisie, aucun lien Airbnb : la plateforme n'a pas d'annonce générale. */
const verify = async (p, label, slug, stay) => {
  const bk = await link(p, 'booking');
  check(`${label} Booking chambre`, bk.hash === (slug ? `#room_${ids[slug][0]}` : ''), bk.href);
  const got = (u, keys) => keys.map((k) => u.searchParams.get(k)).join();
  const [a, d, g, n] = stay ?? [null, null, null, null];
  check(`${label} Booking dates`, got(bk, ['checkin', 'checkout', 'group_adults', 'no_rooms']) === [a, d, g, stay ? (n ?? '1') : null].join(), bk.href);
  if (!slug) {
    const at = anchor(p, 'airbnb');
    check(`${label} pas d'annonce Airbnb générale`, (await at.count()) === 0 || !(await at.isVisible()));
    check(`${label} Airbnb expliqué`, await p.locator('main .group').first().isVisible());
    return;
  }
  const ab = await link(p, 'airbnb');
  check(`${label} Airbnb chambre`, ab.pathname === `/rooms/${ids[slug][1]}/room-details` && ab.searchParams.get('room_id') === ids[slug][1] && await anchor(p, 'airbnb').isVisible(), ab.href);
  check(`${label} Airbnb dates`, got(ab, ['check_in', 'check_out', 'adults']) === [a, d, g].join(), ab.href);
};
/** Clic sur un lien de plateforme, sans quitter la page : dit si la navigation aurait eu lieu. */
const wouldOpen = (p) => p.evaluate(() => new Promise((ok) => {
  const a = document.querySelector('main form a[data-platform=booking]');
  addEventListener('click', (e) => { const open = !e.defaultPrevented; e.preventDefault(); ok(open); }, { once: true });
  a.click();
}));
const options = (p) => p.locator('main [name=guests] option:not([hidden])').count();
if (run(3)) await pool([['fr', '/chambres/', '/reserver/'], ['en', '/en/rooms/', '/en/book/']], 2, async ([lang, roomsUrl, bookUrl]) => {
  const p = await browser.newPage({ viewport: { width: 1280, height: 850 } });
  const label = () => p.locator('main form a[data-platform=booking] .label').innerText();
  for (const slug of Object.keys(ids)) {
    await p.goto(`${B}${roomsUrl}${slug}/`);
    await verify(p, `${lang} ${slug} sans dates`, slug);
    check(`${lang} ${slug} voyageurs bornés`, (await options(p)) === 2);
    await fill(p, from, to, '1');
    await verify(p, `${lang} ${slug} avec dates`, slug, [from, to, '1']);
  }
  await p.goto(B + bookUrl);
  const idle = await label();
  check(`${lang} sans dates, l'annonce s'ouvre`, await wouldOpen(p));
  await fill(p, from, to, '2');
  await verify(p, `${lang} réserver`, null, [from, to, '2']);
  check(`${lang} bouton de recherche distinct`, (await label()) !== idle, idle);
  check(`${lang} nuits`, /3 (nuits|nights)/.test(await p.locator('main .status').innerText()), await p.locator('main .status').innerText());
  check(`${lang} dates valides, la plateforme s'ouvre`, await wouldOpen(p));
  // Groupes : nombre de chambres proposé, modifiable, puis retiré quand une chambre est choisie.
  check(`${lang} chambres masquées à deux`, !(await p.locator('main .count').isVisible()));
  for (const [g, n] of [['3', '2'], ['4', '2'], ['5', '3'], ['8', '4']]) { await p.selectOption('main [name=guests]', g); await verify(p, `${lang} groupe de ${g}`, null, [from, to, g, n]); }
  await p.selectOption('main [name=guests]', '4'); await p.selectOption('main [name=count]', '1');
  await verify(p, `${lang} groupe dans une chambre`, null, [from, to, '4', '1']);
  for (const slug of ['gueyze', 'baron']) {
    await p.selectOption('main [name=room]', slug);
    await verify(p, `${lang} réserver ${slug}`, slug, [from, to, '2']);
    check(`${lang} ${slug} limite`, (await options(p)) === 2 && !(await p.locator('main .count').isVisible()));
    check(`${lang} ${slug} appel à trois ou quatre`, (await p.locator('main [data-more=baron]').isVisible()) === (slug === 'baron'));
  }
  await p.selectOption('main [name=room]', '');
  await verify(p, `${lang} retour à toutes`, null, [from, to, '2']);
  check(`${lang} huit voyageurs`, (await options(p)) === 8);
  // Bandeau de fin de page : même règle, sans choix de chambre.
  await p.goto(`${B}${lang === 'fr' ? '/' : '/en/'}`); await verify(p, `${lang} accueil`, null);
  check(`${lang} pied de page sans annonce Airbnb`, (await p.locator('a[href*="airbnb"]').count()) === 0);
  await p.goto(B + bookUrl); await fill(p, from, to, '2');
  // Dates à corriger : message, champ désigné, et le lien n'ouvre pas une annonce sans dates.
  const wrong = async (name, field) => {
    await verify(p, `${lang} ${name}`, null);
    check(`${lang} ${name} message`, (await p.locator('main .status.error').innerText()).length > 10);
    check(`${lang} ${name} lien retenu`, !(await wouldOpen(p)));
    check(`${lang} ${name} champ`, await p.evaluate((f) => document.activeElement.name === f && document.activeElement.getAttribute('aria-invalid') === 'true', field), field);
  };
  await p.fill('main [name=departure]', from); await wrong('départ = arrivée', 'departure');
  await p.fill('main [name=departure]', day(10)); await wrong('départ avant arrivée', 'departure');
  await p.fill('main [name=departure]', ''); await wrong('départ vide', 'departure');
  await p.fill('main [name=arrival]', ''); await p.fill('main [name=departure]', to); await wrong('arrivée vide', 'arrival');
  await fill(p, day(-3), day(2)); await wrong('date passée', 'arrival');
  await p.fill('main [name=departure]', ''); await p.fill('main [name=arrival]', '');
  await p.focus('main [name=arrival]'); await p.keyboard.type('12'); await p.focus('main [name=guests]'); await wrong('saisie à moitié faite', 'arrival');
  await p.close();
});

// 4. Navigation, menus, galerie, langue, barre mobile.
if (run(4)) {
  const p = await browser.newPage({ viewport: { width: 1280, height: 850 } });
  await p.goto(`${B}/chambres/lys/`);
  await p.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab'); // Réglage d'origine de Safari : Option + Tab pour atteindre les liens.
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
  check('catégorie en cours signalée', (await p.locator('nav.themes a[aria-current]').getAttribute('href')) === '#river');
  const top = await p.locator('#river h2').evaluate((e) => e.getBoundingClientRect().top);
  const nav = await p.locator('main nav:has(a[href="#river"])').evaluate((e) => e.getBoundingClientRect().bottom);
  check('ancre du Carnet sous le menu', top >= nav && top < 700, `${top} / ${nav}`);
  await p.close();

  const m = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile, hasTouch: true });
  await m.goto(`${B}/`);
  const bar = () => m.locator('.bar').evaluate((e) => getComputedStyle(e).visibility === 'visible');
  await m.waitForTimeout(400); check('barre masquée près des boutons', !(await bar()));
  await m.locator('.map').first().evaluate((e) => e.scrollIntoView({ block: 'start' })); await m.waitForTimeout(500); check('barre visible au défilement', await bar());
  check('photo dans le premier écran mobile', await m.evaluate(() => { scrollTo(0, 0); return document.querySelector('.hero img').getBoundingClientRect().top < 320; }));
  await m.locator('summary').first().tap(); check('menu mobile ouvert', await m.locator('details.mobile').evaluate((d) => d.open));
  await m.keyboard.press('Escape'); check('menu mobile fermé', !(await m.locator('details.mobile').evaluate((d) => d.open)));
  await m.goto(`${B}/chambres/baron/`);
  check('barre d’une chambre → sa réservation', (await m.locator('.bar').getAttribute('href')) === '#dates');
  await m.goto(`${B}/`);
  check('boutons dans le premier écran mobile', await m.evaluate(() => document.querySelector('.hero .actions').getBoundingClientRect().bottom < innerHeight));
  await m.goto(`${B}/reserver/`);
  check('« Toutes les chambres » lisible', await m.locator('main [name=room]').evaluate((e) => { const c = document.createElement('canvas').getContext('2d'); c.font = getComputedStyle(e).font; const st = getComputedStyle(e); return c.measureText(e.selectedOptions[0].text).width <= e.clientWidth - parseFloat(st.paddingLeft) - parseFloat(st.paddingRight); }));
  await m.goto(`${B}/carnet/`);
  for (const id of ['beyond', 'carte', 'table']) {
    await m.locator(`nav.themes a[href="#${id}"]`).tap(); await m.waitForTimeout(500);
    const r = await m.evaluate((x) => {
      const nav = document.querySelector('nav.themes'), a = nav.querySelector('[aria-current]')?.getBoundingClientRect();
      return { title: document.querySelector(`#${x} h2`).getBoundingClientRect().top - nav.getBoundingClientRect().bottom, seen: !!a && a.left >= 0 && a.right <= innerWidth, is: nav.querySelector('[aria-current]')?.hash };
    }, id);
    check(`menu du Carnet mobile ${id}`, r.title >= 0 && r.title < 200 && r.seen && r.is === `#${id}`, JSON.stringify(r));
  }
  await m.goto(`${B}/carnet/restaurants/`);
  check('bouton Appeler sur mobile', await m.locator('#escadron-volant .call .tap').isVisible() && !(await m.locator('#escadron-volant .number').isVisible()));
  await m.close();
}

// 5. Carnet : fiches, distances, carte, partage, livret, itinéraires de séjour.
if (run(5)) await pool([['fr', '/carnet/', '/bienvenue/', '/carnet/nerac-en-une-journee/', '/carnet/week-end-a-nerac/'], ['en', '/en/guide/', '/en/welcome/', '/en/guide/nerac-in-one-day/', '/en/guide/weekend-in-nerac/']], 2, async ([lang, guide, welcome, dayUrl, weekendUrl]) => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 850 } });
  const p = await ctx.newPage();
  // Presse-papiers simulé : celui de l'ordinateur n'est ni lu ni remplacé.
  await p.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => { window.copied = t; } } }));
  await p.goto(B + guide);
  const card = (id) => p.locator(`li#${id}`);
  const expected = { monteil: /^350\sm · 6\smin/, 'caverne-de-mel': /^420\sm · 7\smin/, 'escadron-volant': /^280\sm · 5\smin/, 'monsieur-guss': /^320\sm · 5\smin/, oze: /^250\sm · 4\smin/, 'moulin-des-tours': /^7[.,]8\skm · 16\smin/, vianne: /^9[.,]4\skm · 15\smin/, mezin: /^14\skm · 22\smin/, buzet: /^18\skm · 24\smin/ };
  for (const [id, re] of Object.entries(expected)) { const t = await card(id).locator('.time').innerText(); check(`${lang} distance ${id}`, re.test(t), t); }
  for (const [id, re] of [['monteil', /^750\sm · 4\smin (en voiture|by car)$/], ['chateau', /^650\sm · 4\smin/]]) { const t = await card(id).locator('.time + .soft').innerText(); check(`${lang} voiture ${id}`, re.test(t), t); }
  const rives = card('rives-du-petit-nerac');
  check(`${lang} pizzeria sur place`, /^(Sur place|On site)$/.test(await rives.locator('.time').innerText()) && (await rives.locator('.go').count()) === 0);
  check(`${lang} pizzeria en premier`, (await p.locator('#table .places > li').first().getAttribute('id')) === 'rives-du-petit-nerac');
  check(`${lang} Voie Verte sans trajet inventé`, (await card('voie-verte').locator('.time').count()) === 0);
  check(`${lang} Ozé sans téléphone ni recommandation`, (await card('oze').locator('.call, .ours').count()) === 0);
  check(`${lang} fiches sans photo, aucun vide`, (await p.locator('.places .cover').count()) === 0);
  const go = async (id) => new URL(await card(id).locator('.go').getAttribute('href')).searchParams;
  check(`${lang} à pied en ville`, (await go('monteil')).get('travelmode') === 'walking' && (await go('monteil')).get('destination').includes('13 avenue Mondenard'));
  check(`${lang} en voiture dans l’Albret`, (await go('vianne')).get('travelmode') === 'driving');
  // Carte
  const pins = p.locator('.carte .view:not([hidden]) .pin:not([hidden])');
  check(`${lang} repères en ville`, (await pins.count()) === 11, String(await pins.count()));
  await p.locator('.pin[data-pin=oze]').focus(); await p.keyboard.press('Enter');
  check(`${lang} repère au clavier`, await p.locator('[data-card=oze]').isVisible() && (await p.locator('.pin[aria-current]').count()) === 1);
  check(`${lang} trajet en voiture sur la carte`, /en voiture|by car/.test(await p.locator('[data-card=oze]').innerText()));
  await p.click('[data-filter=table]');
  check(`${lang} filtre`, (await pins.count()) === 7 && !(await p.locator('[data-card=oze]').isVisible()), String(await pins.count()));
  await p.click('[data-sheet=albret]');
  check(`${lang} carte de l’Albret`, (await pins.count()) === 4);
  await p.click('.pin[data-pin=vianne]');
  check(`${lang} itinéraire depuis la carte`, (await p.locator('[data-card=vianne] .go').getAttribute('href')).includes('travelmode=driving'));
  await p.click('.legend [data-row=mezin]');
  check(`${lang} légende`, await p.locator('[data-card=mezin]').isVisible() && (await p.locator('.legend li:not([hidden])').count()) === 4);
  // Cadrage : chaque repère et chaque nom entièrement visibles, sur les deux cartes, sans défilement.
  for (const width of [320, 360, 390, 768, 1024, 1440]) {
    await p.setViewportSize({ width, height: 800 });
    for (const sheet of ['town', 'albret']) {
      await p.click(`[data-sheet=${sheet}]`);
      const out = await p.evaluate(() => {
        const f = document.querySelector('.carte .view:not([hidden]) .frame'), b = f.getBoundingClientRect();
        const bad = [...f.querySelectorAll('.pin:not([hidden]), .town, .sed, .sed b, .park')].filter((e) => { const r = e.getBoundingClientRect(); return r.left < b.left || r.right > b.right || r.top < b.top || r.bottom > b.bottom; });
        const pins = [...f.querySelectorAll('.pin:not([hidden])')].map((e) => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
        const near = Math.min(...pins.flatMap(([x, y], i) => pins.slice(i + 1).map(([u, v]) => Math.hypot(x - u, y - v))));
        return { bad: bad.map((e) => e.dataset.pin ?? e.textContent), near: Math.round(near) };
      });
      if (sheet === 'town') out.bad.push(...await p.evaluate(() => [...document.querySelectorAll('[data-view=town] .pin')].filter((e) => {
        // Nom affiché près du repère choisi : assez de place du côté où il s'ouvre.
        e.setAttribute('aria-current', 'true');
        const b = e.closest('.frame').getBoundingClientRect(), r = e.getBoundingClientRect(), st = getComputedStyle(e, '::after');
        const need = parseFloat(st.width) + (st.boxSizing === 'border-box' ? 0 : parseFloat(st.paddingLeft) * 2) + 5;
        e.removeAttribute('aria-current');
        return need > (e.classList.contains('west') ? r.left - b.left : b.right - r.right);
      }).map((e) => `nom ${e.dataset.pin}`)));
      check(`${lang} carte ${sheet} ${width}px`, !out.bad.length && out.near >= 24, JSON.stringify(out));
    }
  }
  // Partage et livret
  for (const u of [guide, welcome]) {
    await p.goto(B + u); await p.click('.share [data-do=copy]'); await p.locator('.share [role=status]:not(:empty)').waitFor({ timeout: 3000 }).catch(() => {});
    check(`${lang} copie du lien`, (await p.evaluate(() => window.copied)) === B + u, u);
  }
  for (const q of ['a[href="tel:+33689404349"]', 'a[data-place=parking]', 'a[data-place=le-sed]']) check(`${lang} livret ${q}`, (await p.locator(`main ${q}`).count()) === 1);
  check(`${lang} livret noindex`, /noindex/.test(await p.locator('meta[name=robots]').getAttribute('content')));
  for (const [u, n] of [[dayUrl, 7], [weekendUrl, 6]]) { await p.goto(B + u); check(`${lang} étapes`, (await p.locator('main ol h2').count()) === n, u); }
  // Partage natif du téléphone, simulé.
  await p.addInitScript(() => { navigator.share = async (d) => { window.shared = d; }; });
  await p.goto(B + welcome); await p.click('.share [data-do=share]');
  check(`${lang} partage natif`, (await p.evaluate(() => window.shared?.url)) === B + welcome);
  await ctx.close();
});

// 6. Sans JavaScript ; cookies et requêtes vers des tiers.
if (run(6)) {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const p = await ctx.newPage();
  await p.goto(`${B}/chambres/gueyze/`);
  await verify(p, 'sans JS', 'gueyze');
  await p.goto(`${B}/reserver/`); await verify(p, 'sans JS réserver', null);
  check('champs masqués sans JS', !(await p.locator('main .fields').isVisible()));
  await p.goto(`${B}/carnet/`);
  check('carte sans JS : les deux fonds, repères vers les fiches', (await p.locator('.carte .view').count()) === 2 && (await p.locator('.pin[data-pin=monteil]').getAttribute('href')) === '#monteil' && !(await p.locator('.share').first().isVisible()));
  await ctx.close();
  const c = await browser.newContext(); const q = await c.newPage(); const out = new Set();
  q.on('request', (r) => { if (!r.url().startsWith(B) && !r.url().startsWith('data:')) out.add(r.url()); });
  for (const u of ['/', '/chambres/lys/', '/carnet/', '/reserver/', '/bienvenue/', '/carnet/restaurants/']) await q.goto(B + u, { waitUntil: 'networkidle' });
  check('aucune requête tierce', out.size === 0, [...out].join(' '));
  check('aucun cookie', (await c.cookies()).length === 0);
  await c.close();
}

await browser.close();
server.close();
console.log(`${checks} contrôles, ${urls.length} pages, ${failures.length} échec(s).`);
if (failures.length) { console.error(failures.join('\n')); process.exit(1); }
