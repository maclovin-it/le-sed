import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Articles du journal : un fichier Markdown par article et par langue. « draft: true » = invisible partout. */
const journal = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/journal' }),
  schema: z.object({
    title: z.string(),
    description: z.string().max(165),
    lang: z.enum(['fr', 'en']),
    slug: z.string().regex(/^[a-z0-9-]+$/),
    /** Même valeur dans les versions FR et EN d'un article : elle les relie (hreflang, bouton de langue). */
    key: z.string(),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    draft: z.boolean().default(true),
  }),
});
export const collections = { journal };
