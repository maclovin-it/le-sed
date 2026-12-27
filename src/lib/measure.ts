/** Signale une action à Audience.astro. Sans GA4 ou sans accord du visiteur, personne n'écoute : rien n'est envoyé. */
export const measure = (event: string, params: Record<string, string> = {}) =>
  document.dispatchEvent(new CustomEvent('mesure', { detail: { event, params } }));
