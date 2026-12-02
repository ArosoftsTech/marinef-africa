import { useState, useRef, useEffect } from 'react';
import { Globe, Check, ChevronDown } from 'lucide-react';
import { LANGUAGES, type LanguageInfo, type AppLanguageUpper } from '../lib/i18n';

interface LanguageSelectorProps {
  language: AppLanguageUpper;
  setLanguage: (lang: AppLanguageUpper) => void;
  variant?: 'header' | 'widget' | 'mobile';
}

export default function LanguageSelector({ language, setLanguage, variant = 'header' }: LanguageSelectorProps) {
  const [open, setOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const current = LANGUAGES.find((l) => l.codeUpper === language) || LANGUAGES[0];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (lang: LanguageInfo) => {
    setLanguage(lang.codeUpper);
    setOpen(false);
  };

  const isWidget = variant === 'widget';
  const isMobile = variant === 'mobile';

  return (
    <div ref={dropdownRef} className={`relative ${isMobile ? 'w-full' : ''}`}>
      <button
        onClick={() => setOpen(!open)}
        className={`
          flex items-center gap-1.5 transition-all focus:outline-none cursor-pointer
          ${isWidget
            ? 'w-full px-3 py-2.5 rounded-lg bg-[#1A4A6B]/30 border border-[#C9A84C]/30 hover:border-[#C9A84C] text-xs text-white'
            : isMobile
              ? 'w-full px-3 py-2.5 rounded-lg bg-[#1A4A6B]/30 border border-[#C9A84C]/30 hover:border-[#C9A84C] text-xs text-white'
              : 'px-2.5 py-1 rounded-lg hover:bg-white/10 text-gray-200 hover:text-[#C9A84C] border border-transparent hover:border-[#C9A84C]/30'
          }
          ${open ? (isWidget || isMobile ? 'border-[#C9A84C]' : 'bg-[#1A4A6B]/50 text-[#C9A84C] border-[#C9A84C]/30') : ''}
        `}
        aria-expanded={open}
        aria-haspopup="listbox"
        title={current.englishName}
      >
        <Globe className="shrink-0 w-3.5 h-3.5 text-[#C9A84C]" />
        <span className="font-semibold text-xs">
          {current.flag}
        </span>
        <span className="text-gray-300 text-xs ml-1 hidden sm:inline font-medium">{current.nativeName}</span>
        <ChevronDown className={`w-3 h-3 text-[#C9A84C] shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''} ${isWidget || isMobile ? 'ml-auto' : 'ml-0.5'}`} />
      </button>

      {open && (
        <div
          className={`
            z-[60] animate-in fade-in slide-in-from-top-2 duration-150
            ${isWidget ? 'absolute bottom-full left-0 right-0 mb-2' : isMobile ? 'relative mt-1' : 'absolute right-0 mt-1'}
            w-56 rounded-xl shadow-2xl bg-[#0D2B45] border border-[#C9A84C]/50 py-1.5
          `}
          role="listbox"
          aria-label="Sélectionner une langue"
        >
          <div className="px-3 py-1.5 border-b border-white/10 mb-1">
            <span className="text-[9px] font-mono uppercase text-gray-400 tracking-wider font-bold">
              Langue
            </span>
          </div>
          {LANGUAGES.map((lang) => {
            const isSelected = lang.codeUpper === language;
            return (
              <button
                key={lang.code}
                onClick={() => handleSelect(lang)}
                className={`
                  flex items-center gap-3 w-full text-left px-4 py-2.5 text-xs font-medium transition-colors cursor-pointer
                  ${isSelected
                    ? 'text-[#C9A84C] bg-[#1A4A6B]/40 font-bold'
                    : 'text-gray-200 hover:bg-[#1A4A6B]/60 hover:text-[#C9A84C]'
                  }
                `}
                role="option"
                aria-selected={isSelected}
              >
                <span className="text-base leading-none shrink-0">{lang.flag}</span>
                <div className="flex-grow min-w-0">
                  <span className={`block truncate ${isSelected ? 'text-[#C9A84C]' : 'text-white'}`}>
                    {lang.nativeName}
                  </span>
                  <span className="block text-[9px] text-gray-400 truncate font-mono uppercase tracking-wider">
                    {lang.codeUpper} — {lang.englishName}
                  </span>
                </div>
                {isSelected && (
                  <Check className="w-3.5 h-3.5 text-[#C9A84C] shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
