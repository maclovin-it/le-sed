import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

const env = { ...loadEnv('production', process.cwd(), ''), ...process.env };
const site = env.SITE_URL || undefined;

export default defineConfig({
  site,
  trailingSlash: 'always',
  build: { format: 'directory' },
  devToolbar: { enabled: false },
  // Aucun script écrit dans la page : la politique de sécurité (vercel.json) n'accepte que les fichiers du site.
  vite: { build: { assetsInlineLimit: 0 } },
});
