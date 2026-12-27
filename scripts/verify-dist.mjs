// Contrôles sur le site construit : liens internes, métadonnées, parité FR/EN, images, fuites.
import { readdir, readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import sharp from 'sharp';

const DIST = 'dist';
const files = (await readdir(DIST, { recursive: true, withFileTypes: true })).filter((e) => e.isFile()).map((e) => relative(DIST, join(e.parentPath, e.name)));
const errors = [];
const fail = (page, msg) => errors.push(`${page} : ${msg}`);
const all = (html, re) => [...html.matchAll(re)].map((m) => m[1]);
const decode = (s) => s.replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/&#38;/g, '&');

const pages = files.filter((f) => f.endsWith('.html'));
const titles = new Map(), descriptions = new Map();
const external = new Set();
let links = 0, images = 0;

for (const page of pages) {
  const html = await readFile(join(DIST, page), 'utf8');
  const is404 = page === '404.html';
  if (all(html, /(<h1[\s>])/g).length !== 1) fail(page, 'un seul h1 attendu');
  const title = all(html, /<title>([^<]*)</g)[0];
  const desc = all(html, /<meta name="description" content="([^"]*)"/g)[0];
  if (!title) fail(page, 'titre absent');
  if (titles.has(title)) fail(page, `titre en double avec ${titles.get(title)}`);
  titles.set(title, page);
  if (!is404) {
    if (!desc) fail(page, 'description absente');
    if (desc && desc.length > 165) fail(page, `description longue (${desc.length})`);
    if (descriptions.has(desc)) fail(page, 'description en double');
    descriptions.set(desc, page);
  }
  const lang = all(html, /<html lang="([^"]*)"/g)[0];
  if (lang !== (page.startsWith('en/') ? 'en' : 'fr')) fail(page, `langue ${lang}`);
  for (const img of html.match(/<img[^>]*>/g) ?? []) {
    images++;
    if (!/ alt(=|\s|>)/.test(img)) fail(page, `image sans alt : ${img.slice(0, 80)}`);
    if (/ src=/.test(img) && !/ width=/.test(img)) fail(page, 'image sans dimensions');
  }
  const ids = new Set(all(html, /\sid="([^"]+)"/g));
  const sources = [...all(html, /\s(?:href|src)="([^"]+)"/g), ...all(html, /srcset="([^"]+)"/g).flatMap((s) => s.split(',').map((x) => x.trim().split(' ')[0]))].map(decode);
  for (const href of sources) {
    if (/^https?:/.test(href)) {
      external.add(href);
      if (href.startsWith('https://www.google.com/maps/dir/')) {
        const q = new URL(href).searchParams;
        if (q.get('api') !== '1' || !q.get('destination') || !['walking', 'driving'].includes(q.get('travelmode'))) fail(page, `itinéraire incomplet ${href}`);
        if (q.has('origin') && !q.get('origin').includes('7 rue Séderie, 47600 Nérac')) fail(page, `mauvais départ ${href}`);
      }
      continue;
    }
    if (/^tel:/.test(href)) { if (!/^tel:\+33[1-9]\d{8}$/.test(href)) fail(page, `numéro invalide ${href}`); continue; }
    if (/^data:/.test(href)) continue;
    links++;
    if (href.startsWith('#')) { if (!ids.has(href.slice(1))) fail(page, `ancre morte ${href}`); continue; }
    const path = href.split(/[?#]/)[0];
    if (!existsSync(join(DIST, path.endsWith('/') ? `${path}index.html` : path))) fail(page, `lien mort ${href}`);
  }
  for (const ld of all(html, /<script type="application\/ld\+json">(.*?)<\/script>/gs)) {
    const data = JSON.parse(ld);
    if (/aggregateRating|priceRange|starRating|"review"/.test(ld)) fail(page, 'donnée structurée interdite');
    if (!data['@type']) fail(page, 'JSON-LD sans type');
  }
  if (/lorem|placeholder|à compléter|TODO|\bundefined\b|\[object/i.test(html.replace(/<script[\s\S]*?<\/script>/g, ''))) fail(page, 'texte provisoire');
  if (/bed and breakfast|\bB&amp;B\b|chambres? d.h[ôo]te|h[ôo]tel(?!\/)/i.test(html.replace(/https?:[^"\s]*/g, ''))) fail(page, 'appellation non validée');
}

// Tant que l'ouverture n'est pas décidée, chaque page porte noindex. Le sitemap n'existe qu'en mode indexable.
const preproduction = process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production';
if (preproduction || !existsSync(join(DIST, 'sitemap.xml'))) {
  if (existsSync(join(DIST, 'sitemap.xml'))) fail('sitemap', 'présent en préproduction');
  for (const page of pages) if (!/name="robots" content="[^"]*noindex/.test(await readFile(join(DIST, page), 'utf8'))) fail(page, 'noindex absent');
}
// Page destinée aux voyageurs sur place : publique par son lien, mais jamais indexée.
for (const p of ['bienvenue/index.html', 'en/welcome/index.html']) {
  const html = await readFile(join(DIST, p), 'utf8');
  if (!/name="robots" content="[^"]*noindex/.test(html)) fail(p, 'noindex absent');
}
if (existsSync(join(DIST, 'sitemap.xml')) && /bienvenue|welcome/.test(await readFile(join(DIST, 'sitemap.xml'), 'utf8'))) fail('sitemap', 'page bienvenue listée');
// Un numéro de wifi ou un code d'accès n'a rien à faire dans une page.
for (const page of pages) if (/digicode|code d[’']acc[èe]s|mot de passe|access code|password/i.test((await readFile(join(DIST, page), 'utf8')).replace(/<script[\s\S]*?<\/script>/g, ''))) fail(page, 'mention d’un code ou mot de passe');

// Un article du journal peut n'exister que dans une langue.
const fr = pages.filter((p) => !p.startsWith('en/') && !p.startsWith('journal/') && p !== '404.html').length;
const en = pages.filter((p) => p.startsWith('en/') && !p.startsWith('en/journal/')).length;
if (fr !== en) fail('dist', `parité FR/EN : ${fr} / ${en}`);

// Faits confirmés : surfaces, escalier, parking. Et aucun trajet affiché sans donnée vérifiée.
const text = async (p) => (await readFile(join(DIST, p), 'utf8')).replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/[\u00a0\s]+/g, ' ');
for (const [slug, m2] of [['lys', 18], ['gueyze', 18], ['padere', 18], ['baron', 24]]) {
  for (const [base, stairs] of [['chambres', /accessible uniquement par un escalier.*ne dispose pas d’ascenseur/], ['en/rooms', /only be reached by stairs. There is no lift/]]) {
    const p = `${base}/${slug}/index.html`, t = await text(p);
    if (!t.includes(`${m2} m²`)) fail(p, `surface ${m2} m² absente`);
    if (!stairs.test(t)) fail(p, 'escalier non signalé');
    if (!/une minute à pied|one-minute walk|one minute away/.test(t)) fail(p, 'parking absent');
    const room = all(await readFile(join(DIST, p), 'utf8'), /<script type="application\/ld\+json">(.*?)<\/script>/gs).map((x) => JSON.parse(x)).find((x) => x['@type'] === 'Accommodation');
    if (room?.floorSize?.value !== m2) fail(p, 'surface absente du JSON-LD');
  }
}
for (const [p, n, call] of [['chambres/baron', '4 personnes', 'Vous êtes trois ou quatre'], ['en/rooms/baron', '4 ', 'Three or four of you']]) {
  const t = await text(`${p}/index.html`);
  if (!t.includes(n) || !t.includes(call)) fail(p, 'capacité de Baron ou invitation à appeler absente');
}
for (const p of ['reserver', 'en/book', 'informations-pratiques', 'en/practical-information', 'bienvenue', 'en/welcome', '.']) if (!/escalier|stairs/.test(await text(`${p}/index.html`))) fail(p, 'escalier non signalé');
for (const page of pages) if (/quelques mètres|few metres/.test(await text(page))) fail(page, 'ancienne formule du parking');
const eat = { 'carnet/petit-dejeuner': ['13 avenue Mondenard', '24 cours Romas'], 'carnet/restaurants': ['7 rue Séderie', '7 rue Henri IV', '7 avenue Mondenard', '4 rue du Prieuré'] };
for (const [fr, list] of Object.entries(eat)) for (const p of [fr, fr.replace('carnet/petit-dejeuner', 'en/guide/breakfast').replace('carnet/', 'en/guide/')]) {
  const t = await text(`${p}/index.html`);
  for (const a of list) if (!t.includes(a)) fail(p, `adresse absente : ${a}`);
}

const originals = existsSync('photos-originales') ? (await readdir('photos-originales', { recursive: true })).map((f) => f.split('/').pop()).filter((f) => /\.(avif|jpe?g|webp)$/i.test(f)) : [];
for (const f of files) if (originals.includes(f.split('/').pop())) fail(f, 'photo originale publiée');
const pics = files.filter((f) => /\.(avif|webp|jpe?g)$/.test(f));
await Promise.all(pics.map(async (f) => {
  const m = await sharp(join(DIST, f)).metadata();
  if (m.exif || m.xmp || m.iptc) fail(f, 'métadonnées EXIF/XMP présentes');
}));

console.log(`${pages.length} pages (${fr} FR, ${en} EN, 404), ${links} liens internes, ${images} balises image, ${pics.length} fichiers image contrôlés.`);
if (process.argv.includes('--external')) {
  await Promise.all([...external].filter((u) => !u.includes('schema.org') && !u.includes('google.com/maps/dir')).map(async (u) => {
    try {
      const r = await fetch(u, { redirect: 'follow', headers: { 'User-Agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(20000) });
      console.log(r.status, u);
      if (r.status >= 400) fail('externe', `${r.status} ${u}`);
    } catch (e) { fail('externe', `${u} : ${e.message}`); }
  }));
}
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log('Aucune erreur.');
