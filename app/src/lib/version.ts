// Identifiants de build exposés par le plugin Vite (build/appVersionPlugin.ts).
// En développement (ou si le plugin n'est pas chargé), on retombe sur « dev ».

export const APP_VERSION: string =
  typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'dev';

export const APP_COMMIT: string =
  typeof __APP_COMMIT__ !== 'undefined' ? __APP_COMMIT__ : 'inconnu';

export const APP_BUILT_AT: string =
  typeof __APP_BUILT_AT__ !== 'undefined' ? __APP_BUILT_AT__ : '';

/** Date lisible du build, ou chaîne vide si indisponible. */
export function formatBuiltAt(): string {
  if (!APP_BUILT_AT) return '';
  const date = new Date(APP_BUILT_AT);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
