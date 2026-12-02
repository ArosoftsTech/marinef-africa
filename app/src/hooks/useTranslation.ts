import { useTranslation as useReactTranslation } from 'react-i18next';
import type { SupportedLocale } from '../i18n';

/**
 * Hook typé pour les traductions i18next.
 * Retourne t(key) avec le namespace préfixé, et la langue courante.
 */
export function useTranslation() {
  const { t, i18n } = useReactTranslation();
  return {
    t,
    i18n,
    language: i18n.language as SupportedLocale,
    changeLanguage: (lng: SupportedLocale) => i18n.changeLanguage(lng),
  };
}
