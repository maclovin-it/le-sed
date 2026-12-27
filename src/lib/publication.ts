import { loadEnv } from 'vite';
import { awaitingRights } from '~/data/photos';
import { property } from '~/data/property';
import { publishedReviews } from '~/data/reviews';

const env = { ...loadEnv('production', process.cwd(), ''), ...process.env };

/** Origine de production, absente tant que le domaine n'est pas validé. */
export const siteUrl: string | null = env.SITE_URL ? new URL(env.SITE_URL).origin : null;
/** Préproduction Vercel : `noindex` et aucune mesure d'audience, quelles que soient les autres variables. */
const preproduction = Boolean(env.VERCEL_ENV) && env.VERCEL_ENV !== 'production';
export const indexable = env.INDEXABLE === 'true' && !preproduction;
/** Identifiant GA4. Vide : ni script, ni bandeau, ni cookie dans les pages. */
export const ga4Id: string | null = !preproduction && /^G-[A-Z0-9]+$/.test(env.GA4_ID ?? '') ? env.GA4_ID! : null;

if (indexable && !siteUrl) throw new Error('INDEXABLE=true exige SITE_URL.');
if (indexable && siteUrl?.endsWith('.vercel.app')) throw new Error('INDEXABLE=true exige le domaine définitif, pas une adresse vercel.app.');
if (indexable && property.legal.value === null)
  throw new Error('INDEXABLE=true exige les informations légales (property.legal) et les pages associées.');

/** Avis et notes affichables dans ce build : règle dans src/data/reviews.ts. */
export const { reviews, ratings } = publishedReviews({ indexable, off: env.REVIEWS === 'off' });

if (siteUrl && awaitingRights.length > 0)
  throw new Error(`Mise en ligne bloquée : origine ou accord de l'auteur à confirmer pour ${awaitingRights.join(', ')}.`);

export const absolute = (path: string) => (siteUrl ? new URL(path, siteUrl).href : null);
