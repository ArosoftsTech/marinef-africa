/**
 * Échappe les caractères HTML pour prévenir les injections XSS
 * dans les documents générés dynamiquement (impression, PDF).
 *
 * Utilisation :
 *   import { esc } from '../../lib/escape';
 *   const safe = esc(userProvidedString);
 */
export function esc(str: string | null | undefined): string {
  if (str == null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
