import bounds from '~/data/map.json';

export type Sheet = keyof typeof bounds;
/** Position en pourcentage sur le fond dessiné par scripts/prepare-map.mjs. `null` : hors du cadre. */
export const position = (sheet: Sheet, { lat, lng }: { lat: number; lng: number }) => {
  const b = bounds[sheet];
  const x = ((lng - b.west) / (b.east - b.west)) * 100;
  const y = ((b.north - lat) / (b.north - b.south)) * 100;
  return x > 0 && x < 100 && y > 0 && y < 100 ? { x: +x.toFixed(2), y: +y.toFixed(2) } : null;
};
export const size = (sheet: Sheet) => {
  const b = bounds[sheet];
  return { width: b.width, height: Math.round((b.width * (b.north - b.south)) / ((b.east - b.west) * Math.cos((((b.north + b.south) / 2) * Math.PI) / 180))) };
};
