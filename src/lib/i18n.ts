import { activePages, type PageTheme } from '~/data/guide';
import { property } from '~/data/property';
import { rooms, type RoomSlug } from '~/data/rooms';

export const langs = ['fr', 'en'] as const;
export type Lang = (typeof langs)[number];

type Fixed = 'home' | 'rooms' | 'nerac' | 'guide' | 'info' | 'book' | 'contact' | 'day' | 'weekend' | 'welcome' | 'legal' | 'privacy';
export type PageKey = Fixed | `room:${RoomSlug}` | `guide:${PageTheme}`;

/** Table unique des URL. Chaque page existe dans les deux langues, par construction. */
const base: Record<Fixed, Record<Lang, string>> = {
  home: { fr: '/', en: '/en/' },
  rooms: { fr: '/chambres/', en: '/en/rooms/' },
  nerac: { fr: '/decouvrir-nerac/', en: '/en/visit-nerac/' },
  guide: { fr: '/carnet/', en: '/en/guide/' },
  day: { fr: '/carnet/nerac-en-une-journee/', en: '/en/guide/nerac-in-one-day/' },
  weekend: { fr: '/carnet/week-end-a-nerac/', en: '/en/guide/weekend-in-nerac/' },
  info: { fr: '/informations-pratiques/', en: '/en/practical-information/' },
  book: { fr: '/reserver/', en: '/en/book/' },
  contact: { fr: '/contact/', en: '/en/contact/' },
  welcome: { fr: '/bienvenue/', en: '/en/welcome/' },
  legal: { fr: '/mentions-legales/', en: '/en/legal-notice/' },
  privacy: { fr: '/confidentialite/', en: '/en/privacy/' },
};
const themeSlugs: Record<PageTheme, Record<Lang, string>> = {
  breakfast: { fr: 'petit-dejeuner', en: 'breakfast' },
  table: { fr: 'restaurants', en: 'restaurants' },
  beyond: { fr: 'albret', en: 'albret' },
};

export const url = (key: PageKey, lang: Lang): string => {
  if (key.startsWith('room:')) return `${base.rooms[lang]}${key.slice(5)}/`;
  if (key.startsWith('guide:')) return `${base.guide[lang]}${themeSlugs[key.slice(6) as PageTheme][lang]}/`;
  return base[key as Fixed][lang];
};

/** Destinées aux voyageurs déjà sur place : jamais indexées, absentes du sitemap et des menus. */
export const privatePages: PageKey[] = ['welcome'];
/** N'existent qu'une fois l'exploitant connu. */
export const legalPages: PageKey[] = property.legal.value === null ? [] : ['legal', 'privacy'];

export const pageKeys: PageKey[] = [
  ...(Object.keys(base) as PageKey[]).filter((k) => (k !== 'legal' && k !== 'privacy') || legalPages.includes(k)),
  ...rooms.filter((r) => r.published).map((r): PageKey => `room:${r.slug}`),
  ...activePages.map((t): PageKey => `guide:${t}`),
];
