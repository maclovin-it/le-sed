import { absolute, indexable } from '~/lib/publication';

// En préproduction, c'est la balise noindex qui bloque : un Disallow empêcherait les moteurs de la lire.
export const GET = () =>
  new Response(['User-agent: *', 'Allow: /', ...(indexable ? ['', `Sitemap: ${absolute('/sitemap.xml')}`] : []), ''].join('\n'));
