import { property } from '~/data/property';
import type { Leg, Mode } from '~/data/travel';
import type { Lang } from './i18n';

const locale = { fr: 'fr-FR', en: 'en-GB' };
const labels: Record<Lang, Record<Mode, string>> = { fr: { walk: 'à pied', drive: 'en voiture' }, en: { walk: 'on foot', drive: 'by car' } };

/** 346 → « 350 m » ; 7778 → « 7,8 km » ; 13558 → « 14 km ». */
export const distance = (metres: number, lang: Lang) => {
  const near = Math.round(metres / 10) * 10;
  return near < 1000 ? `${near}\u00a0m` : `${(metres / 1000).toLocaleString(locale[lang], { maximumFractionDigits: metres < 10000 ? 1 : 0 })}\u00a0km`;
};
export const trip = (leg: Leg, mode: Mode, lang: Lang) => `${distance(leg.metres, lang)} · ${leg.minutes}\u00a0min ${labels[lang][mode]}`;

const home = `Le Sed', ${property.address.street}, ${property.address.postalCode} ${property.address.city}`;
const google = (params: Record<string, string>) => `https://www.google.com/maps/dir/?${new URLSearchParams({ api: '1', ...params })}`;
/** Itinéraire Google Maps au départ du Sed’. Ouvre l'application sur mobile. */
export const fromSed = (destination: string, mode: Mode) => google({ origin: home, destination, travelmode: mode === 'walk' ? 'walking' : 'driving' });
/** Itinéraire depuis la position du voyageur : aucune origine imposée. */
export const toPoint = (destination: string) => google({ destination, travelmode: 'driving' });
export const toSed = toPoint(home);
