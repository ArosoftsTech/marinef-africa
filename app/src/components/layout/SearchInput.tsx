import { Search, Mic, MicOff } from 'lucide-react';
import { RefObject } from 'react';
import type { AppLanguageUpper } from '../../lib/i18n';

interface SearchInputProps {
  value: string;
  onChange: (val: string) => void;
  onFocus?: () => void;
  onClear: () => void;
  isListening: boolean;
  onVoiceToggle: () => void;
  language: AppLanguageUpper;
  placeholder?: string;
  inputRef?: RefObject<HTMLInputElement | null>;
  showShortcut?: boolean;
  variant?: 'desktop' | 'mobile';
}

export default function SearchInput({
  value,
  onChange,
  onFocus,
  onClear,
  isListening,
  onVoiceToggle,
  language,
  placeholder,
  inputRef,
  showShortcut,
  variant = 'desktop',
}: SearchInputProps) {
  const isDesktop = variant === 'desktop';

  return (
    <div className="relative w-full">
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => { onChange(e.target.value); onFocus?.(); }}
        onFocus={onFocus}
        placeholder={placeholder || (language === 'EN' ? 'Search projects, news...' : language === 'PT' ? 'Buscar no portal...' : language === 'ES' ? 'Buscar proyectos...' : language === 'AR' ? 'بحث في المشاريع...' : language === 'RU' ? 'Поиск проектов...' : language === 'JP' ? 'プロジェクトを検索...' : language === 'HE' ? 'חיפוש פרויקטים...' : language === 'KO' ? '프로젝트 검색...' : 'Rechercher...')}
        className={`w-full ${
          isDesktop
            ? 'bg-[#1A4A6B]/50 hover:bg-[#1A4A6B]/65 text-xs pl-8 pr-16 py-1.5'
            : 'bg-[#1A4A6B]/50 text-xs pl-9 pr-14 py-2.5'
        } text-white placeholder-gray-400 rounded-lg border border-[#C9A84C]/45 focus:border-[#C9A84C] focus:bg-[#1A4A6B]/75 focus:outline-none focus:ring-1 focus:ring-[#C9A84C] transition-all`}
      />
      <Search className={`absolute ${isDesktop ? 'left-2.5 top-2' : 'left-3 top-3.5'} w-3.5 h-3.5 text-[#C9A84C]`} />

      {showShortcut && !value && (
        <kbd className="absolute right-7 top-1.5 px-1 py-0.5 text-[8px] font-mono leading-none text-gray-400 bg-white/10 rounded border border-white/15 select-none pointer-events-none">
          {typeof navigator !== 'undefined' && navigator.userAgent.toLowerCase().includes('mac') ? '⌘K' : 'Ctrl+K'}
        </kbd>
      )}

      {value && (
        <button
          onClick={onClear}
          className={`absolute ${isDesktop ? 'right-8 top-1.5' : 'right-9 top-3'} p-0.5 text-gray-400 hover:text-white text-[10px] font-mono focus:outline-none cursor-pointer`}
          title="Effacer"
        >
          ✕
        </button>
      )}

      <button
        type="button"
        onClick={onVoiceToggle}
        className={`absolute ${isDesktop ? 'right-2.5 top-1 p-1' : 'right-3 top-2.5 p-1'} rounded-md hover:bg-[#1A4A6B]/80 transition-all focus:outline-none cursor-pointer ${
          isListening ? 'text-red-500 animate-pulse bg-red-400/20' : 'text-gray-400 hover:text-[#C9A84C]'
        }`}
        title={language === 'EN' ? 'Voice Search' : language === 'PT' ? 'Pesquisa por voz' : language === 'ES' ? 'Búsqueda por voz' : language === 'AR' ? 'بحث صوتي' : language === 'RU' ? 'Голосовой поиск' : language === 'JP' ? '音声検索' : language === 'HE' ? 'חיפוש קולי' : language === 'KO' ? '음성 검색' : 'Recherche vocale'}
      >
        {isListening ? <MicOff className={`${isDesktop ? 'w-3 h-3' : 'w-4 h-4'}`} /> : <Mic className={`${isDesktop ? 'w-3 h-3' : 'w-4 h-4'}`} />}
      </button>
    </div>
  );
}
