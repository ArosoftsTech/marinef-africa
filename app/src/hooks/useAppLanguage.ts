import { useState, useCallback } from 'react';
import { detectLanguageFromCookie, toGoogleLang, type AppLanguageUpper } from '../lib/i18n';

/**
 * Hook de gestion de la langue via Google Translate.
 * - Détecte la langue actuelle depuis le cookie `googtrans` de Google Translate.
 * - Lors du changement de langue, place le cookie et recharge la page
 *   pour que Google Translate traduise tout le contenu.
 *
 * La langue par défaut est le français (FR).
 */
export function useAppLanguage() {
  const [language, setLanguageState] = useState<AppLanguageUpper>(() => {
    try {
      return detectLanguageFromCookie();
    } catch {
      return 'FR';
    }
  });

  const setLanguage = useCallback((lang: AppLanguageUpper) => {
    if (lang === 'FR') {
      // Revenir au français : supprimer le cookie et recharger
      document.cookie = 'googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    } else {
      // Définir le cookie Google Translate : /fr/<target_lang>
      const targetLang = toGoogleLang(lang);
      document.cookie = `googtrans=/fr/${targetLang}; path=/;`;
    }
    setLanguageState(lang);
    // Recharger la page pour que Google Translate traduise tout
    window.location.reload();
  }, []);

  return { language, setLanguage };
}
