// QR codes du livret d'accueil (FR et EN), en SVG, dans logos/. À lancer une seule fois, quand le domaine officiel est connu :
//   SITE_URL=https://domaine-officiel npm run qr
// Refuse toute adresse provisoire : un QR code imprimé ne se corrige pas.
import { mkdir, writeFile } from 'node:fs/promises';
import { renderSVG } from 'uqr';

const site = process.env.SITE_URL;
if (!site) throw new Error('SITE_URL absent : le domaine officiel doit être connu avant de créer un QR code.');
const { origin, protocol, hostname } = new URL(site);
if (protocol !== 'https:') throw new Error('Le domaine officiel doit être en https.');
if (/\.vercel\.app$|\.trycloudflare\.com$|^localhost$|^[\d.]+$/.test(hostname)) throw new Error(`Adresse provisoire refusée : ${hostname}`);

const lien = { fr: '/bienvenue/', en: '/en/welcome/' };
await mkdir('logos', { recursive: true });
for (const [lang, path] of Object.entries(lien)) {
  const file = `logos/qr-livret-${lang}.svg`;
  await writeFile(file, renderSVG(origin + path, { ecc: 'Q', border: 4 }));
  console.log(`${file} → ${origin}${path}`);
}
