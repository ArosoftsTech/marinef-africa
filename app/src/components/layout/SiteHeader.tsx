import { useState, useRef, useEffect } from 'react';
import { Heart, ChevronDown, Moon, Sun, User, LogOut, Menu, X, Bell, Settings, Phone, MapPin, Building2, BarChart3, Newspaper } from 'lucide-react';
import { Logo } from '../Logo';
import { SocialLinks } from '../SocialLinks';
import { LanguageSwitcher } from './LanguageSwitcher';
import SearchInput from './SearchInput';
import SearchPanel from './SearchPanel';
import MegaMenu from './MegaMenu';
import ProfileMenu from './ProfileMenu';
import { getProjects, getBlogPosts } from '../../lib/db';
import { ENTITY_PROFILES } from '../../data/mockData';
import { useTheme } from '../../context/ThemeContext';
import { useTranslation } from '../../hooks/useTranslation';
import { useAuth } from '../../context/AuthContext';
import type { SupportedLocale } from '../../i18n';
import type { AppLanguageUpper } from '../../lib/i18n';
import type { Project, BlogPost, EntityProfile } from '../../types';

interface SiteHeaderProps {
  activeView: string;
  setActiveView: (view: string) => void;
  setSelectedProject: (proj: Project | null) => void;
  setSelectedPost: (post: BlogPost | null) => void;
}

export default function SiteHeader({ activeView, setActiveView, setSelectedProject, setSelectedPost }: SiteHeaderProps) {
  const { t, language, changeLanguage } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated, profile, logout, diplomatMenuVisible, setDiplomatMenuVisible } = useAuth();

  // ─── Search State ─────────────────────────────────
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<{ projects: Project[]; posts: BlogPost[]; entities: EntityProfile[] }>({ projects: [], posts: [], entities: [] });
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const searchDropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // ─── Voice Search ─────────────────────────────────
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  const startListening = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {              alert('La reconnaissance vocale n\'est pas supportée par votre navigateur.');
      return;
    }
    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.lang = language === 'en' ? 'en-US' : language === 'ja' ? 'ja-JP' : 'fr-FR';
      recognition.interimResults = false;
      recognition.onstart = () => { setIsListening(true); };
      recognition.onresult = (event: any) => {
        if (event.results?.[0]?.[0]) {
          setSearchQuery(event.results[0][0].transcript);
          setShowSearchResults(true);
          setIsSearchExpanded(true);
        }
      };
      recognition.onerror = () => { setIsListening(false); };
      recognition.onend = () => { setIsListening(false); };
      recognitionRef.current = recognition;
      recognition.start();
    } catch {}
  };

  const stopListening = () => {
    try { recognitionRef.current?.stop(); } catch {}
    setIsListening(false);
  };

  const handleVoiceSearchToggle = () => isListening ? stopListening() : startListening();

  // ─── Search Logic ─────────────────────────────────
  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults({ projects: [], posts: [], entities: [] });
      return;
    }
    const query = searchQuery.toLowerCase().trim();

    const allProjects = getProjects();
    const filteredProjects = allProjects.filter(p =>
      p.name.toLowerCase().includes(query) || p.title.toLowerCase().includes(query) ||
      p.generalOverview.toLowerCase().includes(query) || p.category.toLowerCase().includes(query) ||
      p.sponsor.toLowerCase().includes(query)
    );

    const allPosts = getBlogPosts();
    const filteredPosts = allPosts.filter(post =>
      post.title.toLowerCase().includes(query) || post.subtitle.toLowerCase().includes(query) ||
      post.excerpt.toLowerCase().includes(query) || post.content.toLowerCase().includes(query) ||
      post.category.toLowerCase().includes(query) || post.author.toLowerCase().includes(query)
    );

    const filteredEntities = ENTITY_PROFILES.filter(ent =>
      ent.name.toLowerCase().includes(query) || ent.acronym.toLowerCase().includes(query) ||
      ent.desc.toLowerCase().includes(query) || ent.details.toLowerCase().includes(query) ||
      ent.activities.some(act => act.toLowerCase().includes(query)) ||
      ent.achievements.some(ach => ach.toLowerCase().includes(query))
    );

    setSearchResults({ projects: filteredProjects, posts: filteredPosts, entities: filteredEntities });
  }, [searchQuery]);

  // ─── Keyboard shortcut ────────────────────────────
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault();
        setIsSearchExpanded(true);
        setShowSearchResults(true);
        setTimeout(() => { searchInputRef.current?.focus(); searchInputRef.current?.select(); }, 80);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // ─── Click outside ────────────────────────────────
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchDropdownRef.current && !searchDropdownRef.current.contains(event.target as Node)) {
        setShowSearchResults(false);
        setIsSearchExpanded(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const totalResultsCount = searchResults.projects.length + searchResults.posts.length + searchResults.entities.length;

  const handleSelectProject = (project: Project) => {
    setSelectedProject(project);
    setActiveView('projects');
    setShowSearchResults(false);
    setSearchQuery('');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectPost = (post: BlogPost) => {
    setSelectedPost(post);
    setActiveView('blog');
    setShowSearchResults(false);
    setSearchQuery('');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectEntity = (entity: EntityProfile) => {
    setActiveView('entities');
    window.dispatchEvent(new CustomEvent('mfg_select_entity', { detail: entity.id }));
    setShowSearchResults(false);
    setSearchQuery('');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // ─── Prevent initial render CSS transition glitch ───
  const [mounted, setMounted] = useState(false);
  useEffect(() => { setMounted(true); }, []);

  return (
    <>
      {/* Top Utility Bar */}
      <div className="relative z-[55] bg-[#0b243b] text-white border-b border-[#C9A84C]/20 text-[11px] py-2 px-4 shadow-sm" id="top-utility-bar">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2 font-mono">
          <div className="flex items-center gap-4 text-gray-300">
            <span className="inline-flex items-center gap-1.5"><Phone className="w-3 h-3 text-[#C9A84C]" /> +225 07 10 02 0800</span>
            <span className="hidden md:inline text-white/20">|</span>
            <span className="hidden md:inline-flex items-center gap-1.5"><MapPin className="w-3 h-3 text-[#C9A84C]" /> Cocody Angré les Oscar, Abidjan, CI</span>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden lg:flex items-center gap-2">
              <div ref={searchDropdownRef} className="relative">
                <SearchInput
                  value={searchQuery}
                  onChange={(val) => { setSearchQuery(val); setShowSearchResults(true); setIsSearchExpanded(true); }}
                  onFocus={() => { setShowSearchResults(true); setIsSearchExpanded(true); }}
                  onClear={() => { setSearchQuery(''); setSearchResults({ projects: [], posts: [], entities: [] }); }}
                  isListening={isListening}
                  onVoiceToggle={handleVoiceSearchToggle}
                  language={language as AppLanguageUpper}
                  inputRef={searchInputRef}
                  showShortcut
                  variant="desktop"
                />
                {isSearchExpanded && showSearchResults && searchQuery.trim() && (
                  <div className="absolute top-full right-0 mt-2 w-80 sm:w-96">
                    <SearchPanel
                      searchQuery={searchQuery}
                      searchResults={searchResults}
                      totalResultsCount={totalResultsCount}
                      language={language as AppLanguageUpper}
                      onSelectProject={handleSelectProject}
                      onSelectPost={handleSelectPost}
                      onSelectEntity={handleSelectEntity}
                      onClose={() => setShowSearchResults(false)}
                    />
                  </div>
                )}
              </div>
            </div>
            <div className="flex items-center gap-2 border-l border-white/20 pl-4">
              <SocialLinks variant="header" />
            </div>
            <div className="flex items-center border-l border-white/20 pl-4">
              <LanguageSwitcher className="border-l border-white/20 pl-4" />
            </div>
            <div className="flex items-center border-l border-white/20 pl-4">
              <button
                onClick={toggleTheme}
                className="p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
                title={theme === 'dark' ? t('common:lightMode') : t('common:darkMode')}
                aria-label={theme === 'dark' ? t('common:lightMode') : t('common:darkMode')}
              >
                {theme === 'dark' ? (
                  <Sun className="w-3.5 h-3.5 text-[#C9A84C]" />
                ) : (
                  <Moon className="w-3.5 h-3.5 text-gray-300 hover:text-[#C9A84C]" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-50 bg-[#0D2B45] text-white shadow-lg border-b border-[#C9A84C]/30" id="main-navigation-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center">
          {/* Logo */}
          <div onClick={() => { setDiplomatMenuVisible(false); setActiveView('home'); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
            className="flex items-center cursor-pointer group mr-6 lg:mr-12" id="navbar-logo-trigger">
            <Logo variant="horizontal" className="h-9 md:h-11 w-auto transition-all duration-300 group-hover:scale-[1.02] filter drop-shadow-sm text-white" />
          </div>

          {/* ─── Navigation Center: MegaMenu or ProfileMenu ─── */}
          {isAuthenticated && diplomatMenuVisible ? (
            <div className="ml-auto mr-4 lg:mr-8">
              <ProfileMenu
                activeView={activeView}
                onNavigate={setActiveView}
                mobileMenuOpen={mobileMenuOpen}
                setMobileMenuOpen={setMobileMenuOpen}
              />
            </div>
          ) : (
          <div className={`${mounted ? 'transition-all duration-500 ease-in-out' : ''} overflow-hidden max-w-[1200px] opacity-100`}>
            <div className="ml-auto mr-4 lg:mr-8">
              <MegaMenu
              activeView={activeView}
              onNavigate={setActiveView}
              mobileMenuOpen={mobileMenuOpen}
              setMobileMenuOpen={setMobileMenuOpen}
              searchElement={
                <div className="relative">
                  <SearchInput
                    value={searchQuery}
                    onChange={(val) => { setSearchQuery(val); setShowSearchResults(true); }}
                    onFocus={() => setShowSearchResults(true)}
                    onClear={() => { setSearchQuery(''); setSearchResults({ projects: [], posts: [], entities: [] }); }}
                    isListening={isListening}
                    onVoiceToggle={handleVoiceSearchToggle}
                    language={language as AppLanguageUpper}
                    variant="mobile"
                  />
                  {showSearchResults && searchQuery.trim() && (
                    <div className="mt-2 bg-[#102233] border border-[#C9A84C]/40 rounded-lg p-2 max-h-60 overflow-y-auto text-left shadow-xl divide-y divide-white/5">
                      <div className="flex justify-between items-center pb-2 mb-2">
                        <span className="text-[10px] font-bold text-[#C9A84C] font-mono uppercase tracking-wider">{totalResultsCount} résultats trouvés</span>
                        <button onClick={() => setShowSearchResults(false)} className="text-[9px] text-gray-400 focus:outline-none cursor-pointer">Fermer ✕</button>
                      </div>
                      {totalResultsCount === 0 ? (
                        <p className="text-[10px] text-gray-400 text-center font-mono py-2">Aucun résultat trouvé pour &ldquo;{searchQuery}&rdquo;</p>
                      ) : (
                        <div className="space-y-3 pt-2">
                          {searchResults.entities.length > 0 && (
                            <div className="space-y-1">
                              <span className="text-[8px] font-bold text-gray-400 font-mono flex items-center gap-1 uppercase"><Building2 className="w-2.5 h-2.5 text-[#C9A84C]" /> Organes ({searchResults.entities.length})</span>
                              {searchResults.entities.map(ent => (
                                <div key={ent.id} onClick={() => handleSelectEntity(ent)} className="cursor-pointer hover:bg-white/5 p-1.5 rounded transition-colors">
                                  <span className="text-[10px] font-bold text-white uppercase tracking-wider block">{ent.acronym} — {ent.name}</span>
                                  <span className="text-[9px] text-gray-300 block line-clamp-1">{ent.desc}</span>
                                </div>
                              ))}
                            </div>
                          )}
                          {searchResults.projects.length > 0 && (
                            <div className="space-y-1 pt-1.5">
                              <span className="text-[8px] font-bold text-gray-400 font-mono flex items-center gap-1 uppercase"><BarChart3 className="w-2.5 h-2.5 text-[#C9A84C]" /> Projets ({searchResults.projects.length})</span>
                              {searchResults.projects.map(p => (
                                <div key={p.id} onClick={() => handleSelectProject(p)} className="cursor-pointer hover:bg-white/5 p-1.5 rounded transition-colors">
                                  <span className="text-[10px] font-bold text-white uppercase block">PROJET {p.name}</span>
                                  <span className="text-[9px] text-gray-300 block line-clamp-1">{p.title}</span>
                                </div>
                              ))}
                            </div>
                          )}
                          {searchResults.posts.length > 0 && (
                            <div className="space-y-1 pt-1.5">
                              <span className="text-[8px] font-bold text-gray-400 font-mono flex items-center gap-1 uppercase"><Newspaper className="w-2.5 h-2.5 text-[#C9A84C]" /> Actu ({searchResults.posts.length})</span>
                              {searchResults.posts.map(post => (
                                <div key={post.id} onClick={() => handleSelectPost(post)} className="cursor-pointer hover:bg-white/5 p-1.5 rounded transition-colors">
                                  <span className="text-[10px] font-bold text-white uppercase block">{post.title}</span>
                                  <span className="text-[9px] text-gray-300 block line-clamp-1">{post.excerpt}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              }
              donateButton={
                <button onClick={() => { setActiveView('donate'); setMobileMenuOpen(false); }}
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] py-3 rounded-lg font-heading font-bold text-xs uppercase tracking-wider cursor-pointer">
                  <Heart className="w-4 h-4 fill-current text-red-500" />
                  <span>{t('nav:donateShort')}</span>
                </button>
              }
              authSection={
                <>
                  {isAuthenticated && profile ? (
                    <>
                      <div className="flex items-center gap-3 px-2 py-2 bg-[#1A4A6B]/40 rounded-lg border border-[#C9A84C]/20">
                        <div className="w-8 h-8 rounded-full bg-[#C9A84C]/20 border border-[#C9A84C]/40 flex items-center justify-center text-white text-xs font-bold shrink-0">
                          {profile.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-grow min-w-0">
                          <p className="text-xs font-bold text-white truncate">{profile.name}</p>
                          <p className="text-[9px] text-gray-400 font-mono truncate">{profile.email}</p>
                        </div>
                      </div>
                      <button onClick={() => { setActiveView('profile'); setMobileMenuOpen(false); }}
                        className="w-full flex items-center gap-2 px-3 py-2.5 bg-[#1A4A6B]/30 text-gray-200 hover:bg-[#1A4A6B]/60 hover:text-[#C9A84C] rounded-lg text-xs font-medium transition-all cursor-pointer">
                        <User className="w-4 h-4 text-[#C9A84C]" />
                        <span>{t('nav:myProfile')}</span>
                      </button>
                      <button onClick={async () => { await logout(); setMobileMenuOpen(false); setActiveView('home'); }}
                        className="w-full flex items-center gap-2 px-3 py-2.5 bg-red-500/5 text-red-400 hover:bg-red-500/15 rounded-lg text-xs font-medium transition-all cursor-pointer">
                        <LogOut className="w-4 h-4" />
                        <span>{t('common:logout')}</span>
                      </button>
                    </>
                  ) : (
                    <button onClick={() => { setActiveView('auth'); setMobileMenuOpen(false); }}
                      className="w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-[#1A4A6B]/30 text-gray-200 hover:bg-[#1A4A6B]/60 hover:text-[#C9A84C] rounded-lg text-xs font-medium transition-all cursor-pointer">
                      <User className="w-4 h-4 text-[#C9A84C]" />
                      <span>{t('common:login')} / {t('common:register')}</span>
                    </button>
                  )}
                </>
              }
            />
            </div>
          </div>
          )}

          {/* ─── Right Zone: switches based on auth state ─── */}
          <div className="flex items-center gap-3 sm:gap-4 ml-auto">

            {isAuthenticated && profile ? (
              diplomatMenuVisible ? (
                /* ====================================================
                   MEMBER PROFILE MENU ACTIVE (notifications + avatar)
                   ==================================================== */
                <>
                  {/* Notification Bell */}
                  <button
                    className="relative p-2 text-gray-300 hover:text-[#C9A84C] hover:bg-white/5 rounded-lg transition-all cursor-pointer hidden lg:flex items-center justify-center"
                    aria-label="Notifications"
                    title="Notifications"
                  >
                    <Bell className="w-[18px] h-[18px]" />
                    <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#C9A84C]" />
                  </button>

                  {/* Settings */}
                  <button
                    onClick={() => setActiveView('profile')}
                    className="p-2 text-gray-300 hover:text-[#C9A84C] hover:bg-white/5 rounded-lg transition-all cursor-pointer hidden lg:flex items-center justify-center"
                    aria-label="Paramètres"
                    title="Paramètres du compte"
                  >
                    <Settings className="w-[18px] h-[18px]" />
                  </button>

                  {/* Avatar dropdown */}
                  <div ref={userMenuRef} className="relative hidden lg:block">
                    <button
                      onClick={() => setUserMenuOpen(!userMenuOpen)}
                      className="flex items-center gap-1.5 p-1 rounded-lg hover:bg-white/10 transition-all cursor-pointer border border-transparent hover:border-[#C9A84C]/30"
                      aria-label={t('common:profile')}
                    >
                      {profile.avatar ? (
                        <img
                          src={profile.avatar}
                          alt={profile.name}
                          className="w-8 h-8 rounded-lg object-cover border border-[#C9A84C]/40 shadow-sm"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-lg bg-[#C9A84C]/20 border border-[#C9A84C]/40 flex items-center justify-center text-white text-[11px] font-bold font-heading shadow-sm">
                          {profile.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <ChevronDown className={`w-3 h-3 text-[#C9A84C] transition-transform ${userMenuOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {userMenuOpen && (
                      <div className="absolute right-0 mt-1 w-56 rounded-xl shadow-2xl bg-[#0D2B45] border border-[#C9A84C]/40 py-1.5 z-50" role="menu">
                        <div className="px-4 py-2.5 border-b border-white/10">
                          <p className="text-[11px] font-bold text-white truncate">{profile.name}</p>
                          <p className="text-[9px] text-[#C9A84C] font-mono truncate mt-0.5">{profile.email}</p>
                        </div>
                        <button
                          onClick={() => { setActiveView('profile'); setUserMenuOpen(false); }}
                          className="flex items-center gap-2.5 w-full text-left px-4 py-2.5 text-xs text-gray-200 hover:bg-[#1A4A6B]/60 hover:text-[#C9A84C] transition-colors cursor-pointer"
                          role="menuitem"
                        >
                          <User className="w-3.5 h-3.5 text-[#C9A84C]" />
                          <span>{t('nav:myProfile')}</span>
                        </button>
                        <button
                          onClick={() => { setActiveView('profile'); setUserMenuOpen(false); }}
                          className="flex items-center gap-2.5 w-full text-left px-4 py-2.5 text-xs text-gray-200 hover:bg-[#1A4A6B]/60 hover:text-[#C9A84C] transition-colors cursor-pointer"
                          role="menuitem"
                        >
                          <Settings className="w-3.5 h-3.5 text-[#C9A84C]" />
                          <span>{t('common:settings')}</span>
                        </button>
                        <div className="border-t border-white/10 mt-1 pt-1">
                          <button
                            onClick={async () => { await logout(); setUserMenuOpen(false); setActiveView('home'); }}
                            className="flex items-center gap-2.5 w-full text-left px-4 py-2.5 text-xs text-gray-200 hover:bg-red-500/10 hover:text-red-400 transition-colors cursor-pointer"
                            role="menuitem"
                          >
                            <LogOut className="w-3.5 h-3.5" />
                            <span>{t('common:logout')}</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Hamburger (mobile) — opens ProfileMenu drawer */}
                  <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="lg:hidden p-2 text-white hover:text-[#C9A84C] transition-colors focus:outline-none cursor-pointer"
                    aria-label={t('nav:search')}>
                    {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                  </button>
                </>
              ) : (
                /* ====================================================
                   MAIN SITE VISIBLE (authenticated but navigating main site)
                   ==================================================== */
                <>
                  {/* Avatar / Profile button — click to return to member space */}
                  <button
                    onClick={() => { setDiplomatMenuVisible(true); setActiveView('dashboard'); }}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg hover:bg-white/10 transition-all cursor-pointer border border-transparent hover:border-[#C9A84C]/30"
                    title={t('nav:memberArea')}
                  >
                    {profile.avatar ? (
                      <img
                        src={profile.avatar}
                        alt={profile.name}
                        className="w-7 h-7 rounded-lg object-cover border border-[#C9A84C]/40 shadow-sm"
                      />
                    ) : (
                      <div className="w-7 h-7 rounded-lg bg-[#C9A84C]/20 border border-[#C9A84C]/40 flex items-center justify-center text-white text-[10px] font-bold font-heading shadow-sm">
                        {profile.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <span className="hidden lg:inline text-[11px] font-mono font-bold uppercase tracking-wider text-[#C9A84C]">
                      {t('nav:memberArea')}
                    </span>
                  </button>

                  {/* Donate Button Desktop */}
                  <div className="hidden lg:block">
                    <button onClick={() => setActiveView('donate')}
                      className="flex items-center gap-2 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] hover:from-[#E8D5A3] hover:to-[#C9A84C] px-5 py-2 rounded-lg font-heading text-xs font-bold uppercase tracking-wider transition-all duration-300 shadow-md border border-[#E8D5A3]/50 focus:outline-none focus:ring-2 focus:ring-[#C9A84C] cursor-pointer">
                      <Heart className="w-4 h-4 fill-current animate-pulse text-red-500" />
                      <span>{t('nav:donateShort')}</span>
                    </button>
                  </div>

                  {/* Hamburger (mobile) — opens MegaMenu drawer */}
                  <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    className="lg:hidden p-2 text-white hover:text-[#C9A84C] transition-colors focus:outline-none cursor-pointer"
                    aria-label={t('nav:search')}>
                    {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                  </button>
                </>
              )
            ) : (
              /* ====================================================
                 PUBLIC NAVBAR (not authenticated)
                 ==================================================== */
              <>
                {/* Donate Button Desktop */}
                <div className="hidden lg:block">
                  <button onClick={() => setActiveView('donate')}
                    className="flex items-center gap-2 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] hover:from-[#E8D5A3] hover:to-[#C9A84C] px-5 py-2 rounded-lg font-heading text-xs font-bold uppercase tracking-wider transition-all duration-300 shadow-md border border-[#E8D5A3]/50 focus:outline-none focus:ring-2 focus:ring-[#C9A84C] cursor-pointer">
                    <Heart className="w-4 h-4 fill-current animate-pulse text-red-500" />
                    <span>{t('nav:donateShort')}</span>
                  </button>
                </div>
                {/* Hamburger */}
                <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="lg:hidden p-2 text-white hover:text-[#C9A84C] transition-colors focus:outline-none cursor-pointer"
                  aria-label={t('nav:search')}>
                  {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              </>
            )}
          </div>
        </div>


      </header>
    </>
  );
}
