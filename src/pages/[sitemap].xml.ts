import { langs, pageKeys, privatePages, url } from '~/lib/i18n';
import { alternates, posts, type Alternates } from '~/lib/journal';
import { absolute, indexable } from '~/lib/publication';

/** Aucun sitemap tant que le site n'est pas indexable. */
export const getStaticPaths = () => (indexable ? [{ params: { sitemap: 'sitemap' } }] : []);

export const GET = async () => {
  const groups: Alternates[] = pageKeys.filter((page) => !privatePages.includes(page)).map((page) => ({ fr: url(page, 'fr'), en: url(page, 'en') }));
  const published = await posts();
  if (published.length) groups.push(await alternates());
  const keys = new Set<string>();
  for (const post of published) {
    if (keys.has(post.data.key)) continue;
    keys.add(post.data.key);
    groups.push(await alternates(post));
  }
  const entries = groups.flatMap((group) => {
    const pairs = langs.flatMap((l) => (group[l] ? [[l, group[l]]] : []));
    if (group.fr) pairs.push(['x-default', group.fr]);
    const links = pairs
      .map(([l, path]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${absolute(path!)}"/>`)
      .join('');
    return langs.flatMap((lang) => (group[lang] ? [`<url><loc>${absolute(group[lang])}</loc>${links}</url>`] : []));
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${entries.join('')}</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  );
};
