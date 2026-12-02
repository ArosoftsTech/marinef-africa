import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import HttpBackend from 'i18next-http-backend';

export type SupportedLocale = 'fr' | 'en' | 'ja';

export const SUPPORTED_LOCALES: SupportedLocale[] = ['fr', 'en', 'ja'];
export const DEFAULT_LOCALE: SupportedLocale = 'fr';
export const LOCALE_NAMES: Record<SupportedLocale, string> = {
  fr: 'Français',
  en: 'English',
  ja: '日本語',
};

export type TranslationNamespace =
  | 'common'
  | 'nav'
  | 'home'
  | 'projects'
  | 'impact'
  | 'donation'
  | 'auth'
  | 'admin'
  | 'errors'
  | 'legal';

export type TranslationKey<T extends TranslationNamespace> = `${T}:${string}`;

i18n
  .use(HttpBackend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    supportedLngs: SUPPORTED_LOCALES,
    ns: ['common', 'nav', 'home', 'projects', 'impact', 'donation', 'auth', 'admin', 'errors', 'legal'],
    defaultNS: 'common',
    backend: {
      loadPath: '/locales/{{lng}}/{{ns}}.json',
    },
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
    },
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: false,
    },
    debug: false,
  });

export default i18n;
