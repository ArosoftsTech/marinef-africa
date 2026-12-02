// Supported language types and constants for Google Translate integration
export type AppLanguageUpper = 'FR' | 'EN' | 'PT' | 'ES' | 'AR' | 'RU' | 'JP' | 'HE' | 'KO';

export interface LanguageInfo {
  code: string;
  codeUpper: AppLanguageUpper;
  nativeName: string;
  englishName: string;
  flag: string;
  dir: 'ltr' | 'rtl';
}

export const LANGUAGES: LanguageInfo[] = [
  { code: 'fr', codeUpper: 'FR', nativeName: 'Français', englishName: 'French', flag: '🇫🇷', dir: 'ltr' },
  { code: 'en', codeUpper: 'EN', nativeName: 'English', englishName: 'English', flag: '🇬🇧', dir: 'ltr' },
  { code: 'pt', codeUpper: 'PT', nativeName: 'Português', englishName: 'Portuguese', flag: '🇵🇹', dir: 'ltr' },
  { code: 'es', codeUpper: 'ES', nativeName: 'Español', englishName: 'Spanish', flag: '🇪🇸', dir: 'ltr' },
  { code: 'ar', codeUpper: 'AR', nativeName: 'العربية', englishName: 'Arabic', flag: '🇸🇦', dir: 'rtl' },
  { code: 'ru', codeUpper: 'RU', nativeName: 'Русский', englishName: 'Russian', flag: '🇷🇺', dir: 'ltr' },
  { code: 'ja', codeUpper: 'JP', nativeName: '日本語', englishName: 'Japanese', flag: '🇯🇵', dir: 'ltr' },
  { code: 'he', codeUpper: 'HE', nativeName: 'עברית', englishName: 'Hebrew', flag: '🇮🇱', dir: 'rtl' },
  { code: 'ko', codeUpper: 'KO', nativeName: '한국어', englishName: 'Korean', flag: '🇰🇷', dir: 'ltr' },
];

/** Get Google Translate language code from our uppercase code */
export function toGoogleLang(code: AppLanguageUpper): string {
  const map: Record<AppLanguageUpper, string> = {
    FR: 'fr', EN: 'en', PT: 'pt', ES: 'es', AR: 'ar', RU: 'ru', JP: 'ja', HE: 'he', KO: 'ko',
  };
  return map[code] || 'fr';
}

/** Detect current language from Google Translate cookie (googtrans).
 *  The cookie value format is: /fr/<target_lang>
 *  Falls back to navigator.language if no cookie is set. */
export function detectLanguageFromCookie(): AppLanguageUpper {
  const match = document.cookie.match(/googtrans=\/[a-z]{2,3}\/([a-z]{2,3})/);
  if (match) {
    const lang = match[1];
    const upperMap: Record<string, AppLanguageUpper> = {
      fr: 'FR', en: 'EN', pt: 'PT', es: 'ES', ar: 'AR', ru: 'RU',
      ja: 'JP', he: 'HE', ko: 'KO',
    };
    return upperMap[lang] || 'FR';
  }
  const navLang = (navigator.language || '').split('-')[0].toLowerCase();
  const navMap: Record<string, AppLanguageUpper> = {
    fr: 'FR', en: 'EN', pt: 'PT', es: 'ES', ar: 'AR', ru: 'RU',
    ja: 'JP', he: 'HE', ko: 'KO',
  };
  return navMap[navLang] || 'FR';
}
