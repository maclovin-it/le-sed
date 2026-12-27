import type { Lang } from '~/lib/i18n';
import { fr, type Content } from './fr';
import { en } from './en';

export type { Content };

const NBSP = '\u00a0';

/** Espaces insécables : ponctuation double française, guillemets, et nom « Le Sed’ » jamais coupé. */
export const typeset = (s: string, lang: Lang) => {
  const name = s.replaceAll('Le Sed’', `Le${NBSP}Sed’`).replace(/(\d) (m²|km|m)\b/g, `$1${NBSP}$2`).replaceAll(' m²', `${NBSP}m²`);
  return lang === 'fr' ? name.replace(/ ([?!;:»])/g, `${NBSP}$1`).replace(/« /g, `«${NBSP}`) : name;
};
const walk = <T>(node: T, lang: Lang): T => {
  if (typeof node === 'string') return typeset(node, lang) as T;
  if (Array.isArray(node)) return node.map((n) => walk(n, lang)) as T;
  if (node && typeof node === 'object')
    return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, walk(v, lang)])) as T;
  return node;
};

export const content: Record<Lang, Content> = { fr: walk(fr, 'fr'), en: walk(en, 'en') };
