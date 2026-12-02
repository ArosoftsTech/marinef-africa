/**
 * Logger sécurisé :
 * - En développement : affiche tous les niveaux (log, warn, error)
 * - En production : seules les erreurs sont affichées (les logs de debug sont masqués)
 *   pour éviter les fuites d'informations internes tout en conservant la traçabilité des erreurs.
 */
const isDev = import.meta.env.DEV;

export const logger = {
  // Debug-level — désactivé en production pour éviter les fuites d'info
  log: isDev ? console.log.bind(console, '[MFG]') : () => {},
  // Warnings — désactivés en production
  warn: isDev ? console.warn.bind(console, '[MFG]') : () => {},
  // Erreurs — toujours actives (critiques pour la traçabilité)
  // Note: en production, évite d'afficher des stack traces sensibles (fait via le catch)
  error: console.error.bind(console, '[MFG Error]'),
};
