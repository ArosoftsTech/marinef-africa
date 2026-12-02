import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useTranslation } from '../../hooks/useTranslation';
import { ChevronDown, Globe } from 'lucide-react';
import type { SupportedLocale } from '../../i18n';

export const SUPPORTED_LOCALES: { code: SupportedLocale; label: string; dir: 'ltr' | 'rtl' }[] = [
  { code: 'fr', label: 'Français', dir: 'ltr' },
  { code: 'en', label: 'English', dir: 'ltr' },
  { code: 'ja', label: '日本語', dir: 'ltr' },
];

interface LanguageSwitcherProps {
  className?: string;
}

export function LanguageSwitcher({ className }: LanguageSwitcherProps = {}) {
  const { t, i18n } = useTranslation();
  const currentLocale = i18n.language as SupportedLocale;
  const current = SUPPORTED_LOCALES.find((l) => l.code === currentLocale) ?? SUPPORTED_LOCALES[0];

  const [isOpen, setIsOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const mediaQuery = useMemo(
    () => window.matchMedia('(hover: hover) and (pointer: fine)'),
    []
  );

  const handleChange = useCallback(
    (code: SupportedLocale) => {
      i18n.changeLanguage(code);
      setIsOpen(false);
    },
    [i18n]
  );

  const toggle = useCallback(() => {
    setIsOpen((prev) => !prev);
  }, []);

  // Fermer quand on change de langue
  useEffect(() => {
    setIsOpen(false);
  }, [currentLocale]);

  // Fermer à la touche Échap
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  // Clic à l'extérieur pour fermer
  useEffect(() => {
    const handlePointerDown = (e: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, []);

  const shouldOpenOnHover = isOpen || (isHovered && mediaQuery.matches);

  return (
    <div
      ref={containerRef}
      className={`relative inline-block ${className ?? ''}`}
      data-open={isOpen || undefined}
    >
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="flex items-center gap-2 px-3 py-2 bg-white/50 backdrop-blur-sm border border-white/30 rounded-lg text-xs font-mono font-semibold text-slate-900 hover:bg-white/80 transition-all cursor-pointer"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls="language-switcher-menu"
        aria-label={t('common:currentLanguage', { language: current.label })}
      >
        <Globe className="w-3 h-3" />
        <span className="hidden sm:inline" translate="no">{current.label}</span>
        <ChevronDown
          className="w-3 h-3 ml-1 transition-transform duration-200"
          style={{ transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)' }}
        />
      </button>

      {/* Menu compact, bleu nuit, accroché sous le bouton, aligné à droite */}
      <div
        id="language-switcher-menu"
        className={`absolute right-0 mt-2 left-auto w-max-content min-w-[140px] max-w-[min(220px,calc(100vw-24px))] bg-[#0D2B45] border border-[#C9A84C]/40 rounded-[10px] shadow-lg p-1 origin-top-right ${
          shouldOpenOnHover
            ? 'visibility-visible opacity-100 pointer-events-auto translate-y-0 transition-all duration-150 ease-out'
            : 'visibility-hidden opacity-0 pointer-events-none translate-y-[-4px] transition-all duration-150 ease-in'
        }`}
        role="listbox"
        aria-label={t('common:languageSwitcher')}
      >
        {SUPPORTED_LOCALES.map((locale) => (
          <button
            key={locale.code}
            type="button"
            onClick={() => handleChange(locale.code)}
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
            className={`w-full flex items-center gap-2 px-3 py-2.5 text-xs font-mono text-left transition-all duration-150 ${
              locale.code === currentLocale
                ? 'text-[#C9A84C] font-semibold'
                : 'text-gray-300 hover:text-[#C9A84C] hover:bg-[#1A4A6B]/50'
            } rounded-md`}
            role="menuitemradio"
            aria-checked={locale.code === currentLocale}
            aria-selected={locale.code === currentLocale}
            translate="no"
          >
            <span translate="no">{locale.label}</span>
            {locale.code === currentLocale && (
              <span className="ml-auto text-[10px] font-bold">✓</span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
