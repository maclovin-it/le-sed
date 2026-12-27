// Dessine les deux fonds de carte du Carnet à partir de la BD TOPO de l'IGN (Licence Ouverte 2.0).
// À relancer seulement si le cadrage de src/data/map.json change : node scripts/prepare-map.mjs
import { readFile, writeFile } from 'node:fs/promises';

const bounds = JSON.parse(await readFile('src/data/map.json', 'utf8'));
const get = async (layer, filter) => {
  const q = new URLSearchParams({ SERVICE: 'WFS', VERSION: '2.0.0', REQUEST: 'GetFeature', OUTPUTFORMAT: 'application/json', SRSNAME: 'EPSG:4326', COUNT: '5000', TYPENAMES: `BDTOPO_V3:${layer}`, CQL_FILTER: filter });
  const r = await fetch(`https://data.geopf.fr/wfs/ows?${q}`, { signal: AbortSignal.timeout(55000) });
  if (!r.ok) throw new Error(`${layer} : ${r.status}`);
  return (await r.json()).features;
};

/** Projection plate : suffisante à cette échelle. La même formule place les repères (src/lib/mapPosition.ts). */
const project = (b) => {
  const height = Math.round((b.width * (b.north - b.south)) / ((b.east - b.west) * Math.cos((((b.north + b.south) / 2) * Math.PI) / 180)));
  return { height, xy: ([lng, lat]) => [((lng - b.west) / (b.east - b.west)) * b.width, ((b.north - lat) / (b.north - b.south)) * height] };
};
/** Douglas-Peucker. */
const simplify = (pts, tol) => {
  if (pts.length < 3) return pts;
  const [a, z] = [pts[0], pts.at(-1)];
  const len = Math.hypot(z[0] - a[0], z[1] - a[1]);
  let far = 0, at = 0;
  pts.forEach((p, i) => {
    const d = len ? Math.abs((z[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (z[1] - a[1])) / len : Math.hypot(p[0] - a[0], p[1] - a[1]);
    if (d > far) [far, at] = [d, i];
  });
  return far > tol ? [...simplify(pts.slice(0, at + 1), tol).slice(0, -1), ...simplify(pts.slice(at), tol)] : [a, z];
};
const draw = (features, { xy }, tol, close, dec = 0) => features.flatMap((f) => {
  const g = f.geometry;
  const rings = g.type === 'MultiPolygon' ? g.coordinates.flat() : g.type === 'Polygon' || g.type === 'MultiLineString' ? g.coordinates : [g.coordinates];
  return rings.map((r) => {
    const p = simplify(r.map(xy), tol).map(([x, y]) => `${+x.toFixed(dec)} ${+y.toFixed(dec)}`).filter((v, i, all) => v !== all[i - 1]);
    return p.length > (close ? 2 : 1) ? `M${p.join('L')}${close ? 'Z' : ''}` : '';
  });
}).join('');
const box = (b) => `BBOX(geometrie,${b.south},${b.west},${b.north},${b.east})`;
const svg = (b, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${b.width} ${h}" width="${b.width}" height="${h}"><rect width="100%" height="100%" fill="#f1ebdd"/>${body}</svg>\n`;
const road = (d, w, c = '#fffdf8') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

{
  const b = bounds.town, p = project(b);
  const [houses, roads, water, green] = await Promise.all([
    get('batiment', box(b)), get('troncon_de_route', box(b)), get('surface_hydrographique', box(b)), get('zone_de_vegetation', box(b)),
  ]);
  const paths = roads.filter((r) => /Sentier|Chemin|Escalier/.test(r.properties.nature));
  const main = roads.filter((r) => ['1', '2', '3', '4'].includes(r.properties.importance));
  const small = roads.filter((r) => !paths.includes(r) && !main.includes(r));
  await writeFile('public/carte-nerac.svg', svg(b, p.height, [
    `<path d="${draw(green, p, 2, true)}" fill="#dfe3cd"/>`,
    `<path d="${draw(water, p, 0.8, true)}" fill="#bccfca"/>`,
    road(draw(paths, p, 1, false), 2.5, '#d8cbb0'), road(draw(small, p, 0.8, false), 7), road(draw(main, p, 0.8, false), 13),
    `<path d="${draw(houses, p, 0.7, true)}" fill="#dccfb6"/>`,
  ].join('')));
}
{
  const b = bounds.albret, p = project(b);
  const [roads, rivers] = await Promise.all([
    get('troncon_de_route', `importance IN ('1','2','3') AND ${box(b)}`),
    get('troncon_hydrographique', `cpx_toponyme_de_cours_d_eau IN ('la Baïse','la Garonne','la Gélise','Canal latéral à la Garonne','l''Osse') AND ${box(b)}`),
  ]);
  if (!roads.length || !rivers.length) throw new Error(`Couche vide : ${roads.length} routes, ${rivers.length} cours d'eau.`);
  const by = (n) => roads.filter((r) => n.includes(r.properties.importance));
  await writeFile('public/carte-albret.svg', svg(b, p.height, [
    road(draw(rivers, p, 0.8, false), 6, '#a9c2bc'), road(draw(by(['3']), p, 1, false), 4), road(draw(by(['1', '2']), p, 1, false), 7),
  ].join('')));
}
