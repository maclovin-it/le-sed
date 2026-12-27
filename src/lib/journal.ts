import { getCollection, type CollectionEntry } from 'astro:content';
import { langs, type Lang } from './i18n';

export type Post = CollectionEntry<'journal'>;
const base: Record<Lang, string> = { fr: '/journal/', en: '/en/journal/' };

/** Uniquement les articles publiés. Sans article, aucune page, aucun lien, rien dans le sitemap. */
export const posts = async (lang?: Lang) =>
  (await getCollection('journal', ({ data }) => !data.draft && (!lang || data.lang === lang))).sort((a, b) => +b.data.date - +a.data.date);

export const postUrl = (p: Post) => `${base[p.data.lang]}${p.data.slug}/`;
export const journalUrl = async (lang: Lang) => ((await posts(lang)).length ? base[lang] : null);

export type Alternates = Partial<Record<Lang, string>>;
export const alternates = async (post?: Post): Promise<Alternates> => {
  const out: Alternates = {};
  for (const l of langs) {
    const list = await posts(l);
    const match = post ? list.find((p) => p.data.key === post.data.key) : list[0];
    if (match) out[l] = post ? postUrl(match) : base[l];
  }
  return out;
};

export const journalPaths = async (lang: Lang) => {
  const list = await posts(lang);
  return list.length ? [{ params: { slug: undefined }, props: { post: undefined } }, ...list.map((post) => ({ params: { slug: post.data.slug }, props: { post } }))] : [];
};
