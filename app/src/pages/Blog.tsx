import React, { useState, useEffect } from 'react';
import { Search, Calendar, User, Share2, MessageSquare, ArrowLeft, Send, Sparkles, AlertCircle, Languages, Loader2, Heart, ThumbsUp, ChevronLeft, ChevronRight, Users, ExternalLink } from 'lucide-react';
import { getBlogPosts } from '../lib/db';
import { BlogPost, Comment } from '../types';
import { BLOG_TRANSLATIONS, translateDynamically } from '../lib/translator';
import { NewsletterForm } from '../components/NewsletterForm';
import { useToast } from '../components/ui/Toast';
import { useBlogComments } from '../hooks/useBlogComments';

import presidentPortrait from '../assets/images/president_portrait_1780883351286.jpeg';
const fallbackPortrait = "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200";

interface BlogProps {
  selectedPost?: BlogPost | null;
  setSelectedPost?: (post: BlogPost | null) => void;
  setActiveView?: (view: string) => void;
}

const FOUNDATION_NEWS_SLIDES = [
  {
    id: 1,
    title: "Inauguration du Dôme Strategic à Abidjan",
    desc: "Le quartier général ouest-africain à Cocody est officiellement opérationnel pour piloter les actions d'ancrage maritime.",
    image: "https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&q=80&w=400"
  },
  {
    id: 2,
    title: "Signature d’accord-cadre avec l’UNICEF",
    desc: "Déploiement conjoint de kits d'apprentissage hybride et de bicyclettes de transport solidaire pour les étudiantes du CFAE.",
    image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=400"
  },
  {
    id: 3,
    title: "Lancement des essais Waterotor",
    desc: "Premiers tests du dispositif hydro-cinétique au large pour l'auto-suffisance énergétique des communautés de pêcheurs.",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=400"
  }
];

const ACTIVE_MEMBER_COUNTRIES = [
  {
    name: "Côte d'Ivoire",
    label: "Dôme de Co-pilotage (Abidjan)",
    flag: "https://flagcdn.com/w80/ci.png"
  },
  {
    name: "Sénégal",
    label: "Station Côtière Rurale (Ziguinchor)",
    flag: "https://flagcdn.com/w80/sn.png"
  },
  {
    name: "Guinée",
    label: "Maraîchers Souverains (Kamsar)",
    flag: "https://flagcdn.com/w80/gn.png"
  },
  {
    name: "Ghana",
    label: "Plateforme Marine (Takoradi)",
    flag: "https://flagcdn.com/w80/gh.png"
  },
  {
    name: "Togo",
    label: "Bassin de Formation (Aného)",
    flag: "https://flagcdn.com/w80/tg.png"
  },
  {
    name: "Bénin",
    label: "Soutien Micro-Crédit FEFA (Ouidah)",
    flag: "https://flagcdn.com/w80/bj.png"
  }
];

export default function Blog({ selectedPost: propsSelectedPost, setSelectedPost: propsSetSelectedPost, setActiveView }: BlogProps) {
  const { addToast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [localSelectedPost, setLocalSelectedPost] = useState<BlogPost | null>(null);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  const [postsList, setPostsList] = useState<BlogPost[]>(() => getBlogPosts());

  // Interactive local states for simulated components
  const [activeSlide, setActiveSlide] = useState(0);
  const [linkedinLiked, setLinkedinLiked] = useState(false);
  const [linkedinLikes, setLinkedinLikes] = useState(247);
  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const handleUpdate = () => {
      setPostsList(getBlogPosts());
    };
    window.addEventListener('mfg_data_changed', handleUpdate);
    return () => window.removeEventListener('mfg_data_changed', handleUpdate);
  }, []);

  // Slide auto-play mechanism for foundation highlights
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % FOUNDATION_NEWS_SLIDES.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const selectedPost = propsSelectedPost !== undefined ? propsSelectedPost : localSelectedPost;
  const setSelectedPost = propsSetSelectedPost || setLocalSelectedPost;

  // Track the active primary post displayed in detail
  const activeArticle = selectedPost;

  const [langMode, setLangMode] = useState<'FR' | 'EN' | 'PT'>('FR');
  const [isTranslating, setIsTranslating] = useState(false);

  // Reset language view whenever active blog post selection changes
  useEffect(() => {
    setLangMode('FR');
  }, [activeArticle?.id]);

  // Track scroll position for reading progress
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    if (!activeArticle) {
      setScrollProgress(0);
      return;
    }

    const handleScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      setScrollProgress(progress);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [activeArticle]);

  const handleTranslate = (lang: 'FR' | 'EN' | 'PT') => {
    setIsTranslating(true);
    setTimeout(() => {
      setLangMode(lang);
      setIsTranslating(false);
    }, 450); // simulated Translation API latency
  };

  const getTranslatedText = (post: BlogPost, originalText: string, fieldType: 'title' | 'category' | 'excerpt' | 'content') => {
    if (!post) return '';
    if (langMode === 'FR') return originalText;

    const translationSet = BLOG_TRANSLATIONS[String(post.id)]?.[langMode];
    if (translationSet) {
      if (fieldType === 'title' && translationSet.title) return translationSet.title;
      if (fieldType === 'category' && translationSet.category) return translationSet.category;
      if (fieldType === 'excerpt' && translationSet.excerpt) return translationSet.excerpt;
      if (fieldType === 'content' && translationSet.content) return translationSet.content;
    }

    return translateDynamically(originalText, langMode);
  };

  // Real-time comments via Supabase Realtime
  const [commentName, setCommentName] = useState('');
  const [commentText, setCommentText] = useState('');
  const { comments: blogComments, addComment: addBlogComment } = useBlogComments(activeArticle?.id || '');

  const handlePostComment = async (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    if (!commentName || !commentText) {
      addToast('error', "Champs requis", "Veuillez renseigner votre nom et votre commentaire.");
      return;
    }
    await addBlogComment(commentName, commentText);
    setCommentName('');
    setCommentText('');
    addToast('success', "Commentaire envoyé", "Votre témoignage a été publié en temps réel !");
  };

  const toggleLikePost = (id: string, initialLikes: number) => {
    setLikedPosts(prev => {
      const isCurrentlyLiked = !!prev[id];
      const updated = { ...prev, [id]: !isCurrentlyLiked };
      
      // Update local storage representation or set list directly helper
      setPostsList(current => current.map(post => {
        if (post.id === id) {
          return {
            ...post,
            likes: isCurrentlyLiked ? post.likes - 1 : post.likes + 1
          };
        }
        return post;
      }));
      return updated;
    });
  };

  const handleLinkedinLikeToggle = () => {
    if (linkedinLiked) {
      setLinkedinLikes(prev => prev - 1);
    } else {
      setLinkedinLikes(prev => prev + 1);
    }
    setLinkedinLiked(!linkedinLiked);
  };

  // Filter blog posts (excluding active post from suggested bottom items)
  const filteredPostsList = postsList.filter(post => {
    const isPublished = (post as any).status !== 'Brouillon';
    if (!isPublished) return false;

    const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          post.excerpt.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || post.category.toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  const categories = ['all', 'Événement', 'Éducation', 'Environnement', 'Urgence'];

  return (
    <div className="bg-[#FAF9F5] min-h-full text-[#0D2B45] font-sans" id="blog-section">
      
      {/* Reading Progress Indicator Bar for Long-form Articles */}
      {activeArticle && (
        <div 
          className="fixed top-0 left-0 right-0 h-[5px] bg-[#0D2B45]/25 z-[999999] pointer-events-none transition-all duration-300"
          id="blog-reading-progress-container"
        >
          <div 
            className="h-full bg-gradient-to-r from-[#C9A84C] via-amber-400 to-[#C9A84C] relative transition-all duration-100 ease-out"
            style={{ width: `${scrollProgress}%` }}
            id="blog-reading-progress-indicator-bar"
          >
            {/* Elegant glow effect on the lead edge of progress bar */}
            <div className="absolute right-0 top-0 bottom-0 w-3 bg-white blur-[2px] opacity-75" />
            
            {/* Discretely float status indicator tag */}
            <div className="absolute top-2 right-4 bg-[#0D2B45]/90 backdrop-blur-md text-[#E8D5A3] border border-[#C9A84C]/40 text-[9px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shadow-lg flex items-center gap-1.5 pointer-events-auto transition-transform hover:scale-105">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>
                {langMode === 'EN' ? 'REMAINING' : langMode === 'PT' ? 'RESTANTE' : 'PROGRESSION'} : {Math.round(scrollProgress)}%
              </span>
            </div>
          </div>
        </div>
      )}
      
      {/* Page Header banner */}
      <section className="bg-gradient-to-br from-[#0D2B45] to-[#1A4A6B] py-16 px-6 text-white text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#C9A84C_1.5px,transparent_1.5px)] [background-size:16px_16px]"></div>
        <div className="max-w-4xl mx-auto relative z-10">
          <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.2em]">Savoirs & Nouvelles</span>
          <h2 className="font-heading text-3xl md:text-5xl uppercase tracking-wider text-white mt-2">Dépêches & Blog d'Impact</h2>
          <div className="w-16 h-0.5 bg-[#C9A84C] mx-auto mt-4"></div>
        </div>
      </section>

      {/* Main Column Grid Section */}
      <div className="max-w-7xl mx-auto px-4 py-10">
        
        {/* Top Split Layout container (Left: Main columns / Right: Fixed content bar) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* ZONE PRINCIPALE - LEFT BLOCK */}
          <div className="lg:col-span-2 space-y-8">
            
            {activeArticle ? (
              <div className="space-y-6 animate-in fade-in duration-300">
                {/* Elegant Return Button to Feed */}
                <button 
                  onClick={() => {
                    setSelectedPost(null);
                    window.scrollTo({ top: 300, behavior: 'smooth' });
                  }}
                  className="group flex items-center gap-2 px-4 py-2 bg-white text-[#0D2B45] hover:bg-[#C9A84C]/10 border border-gray-200 hover:border-[#C9A84C]/45 rounded-xl font-mono text-[10px] uppercase font-extrabold tracking-wider transition-all cursor-pointer shadow-sm mb-2"
                >
                  <ArrowLeft className="w-3.5 h-3.5 text-[#C9A84C] group-hover:-translate-x-1 transition-transform" />
                  <span>Retour au fil des dépêches</span>
                </button>

                {/* 1. IMAGE PRINCIPALE DE L'ARTICLE (Red Outline Equivalent) */}
                <div className="relative rounded-2xl overflow-hidden shadow-md border border-[#C9A84C]/10 h-72 md:h-[420px] bg-slate-900 group">
                  <img 
                    src={activeArticle.image} 
                    alt={activeArticle.title} 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-102"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                  <span className="absolute top-4 left-4 bg-[#C9A84C] text-[#0D2B45] font-mono text-xs font-extrabold px-3 py-1 rounded shadow uppercase">
                    {getTranslatedText(activeArticle, activeArticle.category, 'category')}
                  </span>

                  {/* Absolute positioning of likes action on image */}
                  <button 
                    onClick={() => toggleLikePost(activeArticle.id, activeArticle.likes)}
                    className={`absolute bottom-4 right-4 p-3 rounded-full flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      likedPosts[activeArticle.id] 
                        ? 'bg-rose-600 text-white shadow-rose-600/30' 
                        : 'bg-white/90 text-gray-700 hover:bg-white hover:text-[#C9A84C]'
                    } shadow-md`}
                    title="Aimer cet article"
                  >
                    <Heart className={`w-4 h-4 ${likedPosts[activeArticle.id] ? 'fill-current' : ''}`} />
                    <span className="text-xs font-mono font-bold">{activeArticle.likes}</span>
                  </button>
                </div>

                {/* 2. CONTENUE DE L'ARTICLE (Blue Outline Equivalent) */}
                <article className="bg-white rounded-2xl border border-gray-100 p-6 md:p-8 shadow-sm text-left">
                  
                  {/* Meta headers and simulated API Translator */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 border-b border-gray-100 pb-5">
                    <div className="flex flex-wrap gap-4 items-center text-xs text-gray-500 font-mono">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-[#C9A84C]" />
                        <span>{activeArticle.date}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-[#C9A84C]" />
                        <span>Par : {activeArticle.author}</span>
                      </div>
                    </div>

                    {/* API Translator Panel */}
                    <div className="flex items-center gap-2 bg-slate-50 p-1.5 rounded-lg border border-gray-100 relative overflow-hidden shrink-0">
                      {isTranslating && (
                        <div className="absolute inset-0 bg-white/95 flex items-center justify-center gap-1.5 z-10">
                          <Loader2 className="w-3 h-3 text-[#C9A84C] animate-spin" />
                          <span className="text-[9px] font-mono font-bold text-[#0D2B45] uppercase tracking-wider">Traduction...</span>
                        </div>
                      )}
                      <Languages className="w-3.5 h-3.5 text-[#C9A84C] ml-1" />
                      <div className="flex gap-1">
                        {(['FR', 'EN', 'PT'] as const).map((lang) => (
                          <button
                            key={lang}
                            onClick={() => handleTranslate(lang)}
                            className={`px-2 py-0.5 text-[8px] font-mono font-bold rounded cursor-pointer transition-all ${
                              langMode === lang 
                                ? 'bg-[#0D2B45] text-[#E8D5A3] shadow-sm' 
                                : 'text-gray-600 hover:bg-white'
                            }`}
                          >
                            {lang === 'FR' ? '🇫🇷 FR' : lang === 'EN' ? '🇬🇧 EN' : '🇵🇹 PT'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Title & Body */}
                  <h3 className="font-heading text-xl md:text-3xl text-[#0D2B45] uppercase tracking-wide leading-tight mb-4">
                    {getTranslatedText(activeArticle, activeArticle.title, 'title')}
                  </h3>

                  {/* Underline helper */}
                  <div className="w-12 h-1 bg-[#C9A84C] mb-6"></div>

                  <div className="font-serif text-sm leading-relaxed text-gray-700 space-y-6">
                    <p className="text-base text-gray-900 font-medium font-sans border-l-4 border-[#C9A84C] pl-4 italic bg-slate-50/70 p-3 rounded-r-lg">
                      {getTranslatedText(activeArticle, activeArticle.excerpt, 'excerpt')}
                    </p>
                    <div className="whitespace-pre-line text-xs font-sans mt-4 text-justify text-gray-600">
                      {getTranslatedText(activeArticle, activeArticle.content, 'content')}
                    </div>
                  </div>

                  {/* Share Panel */}
                  <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center">
                    <div className="flex items-center gap-2 text-xs font-mono text-gray-500">
                      <Share2 className="w-4 h-4 text-[#C9A84C]" />
                      <span className="uppercase font-bold tracking-wider">Partager l’Impact :</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {['Facebook', 'WhatsApp', 'LinkedIn', 'Twitter'].map((platform) => {
                        const shareUrl = typeof window !== 'undefined' ? `${window.location.origin}/?view=blog&id=${activeArticle.id}` : 'https://marinefoundationglobal.org';
                        const shareText = `Marine Foundation Global - ${activeArticle.title}`;
                        let shareHref = '#';
                        if (platform === 'Facebook') {
                          shareHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`;
                        } else if (platform === 'WhatsApp') {
                          shareHref = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText + ' : ' + shareUrl)}`;
                        } else if (platform === 'LinkedIn') {
                          shareHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
                        } else if (platform === 'Twitter') {
                          shareHref = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`;
                        }
                        return (
                          <a
                            key={platform}
                            href={shareHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded bg-slate-50 border border-gray-200 text-[10px] text-gray-600 hover:border-[#C9A84C] hover:bg-slate-100 hover:text-[#C9A84C] shadow-sm transition-colors uppercase font-mono font-bold"
                          >
                            {platform}
                          </a>
                        );
                      })}
                    </div>
                  </div>
                </article>

                {/* Sub-section: Comments nested in active article */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm" id="comments-section">
                  <div className="flex items-center gap-2 text-[#0D2B45] mb-5 border-b border-gray-100 pb-4">
                    <MessageSquare className="w-5 h-5 text-[#C9A84C]" />
                    <h4 className="font-heading text-xs font-bold uppercase tracking-wider">
                      Témoignages du terrain ({blogComments.length})
                    </h4>
                  </div>

                  {/* Form */}
                  <form onSubmit={(e) => handlePostComment(e, activeArticle.id)} className="space-y-4 mb-6 bg-[#FAF9F5] p-4 rounded-xl border border-[#C9A84C]/15">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[9px] font-mono uppercase text-[#0D2B45] font-bold mb-1">Votre Nom / Institution</label>
                        <input 
                          type="text" 
                          placeholder="Ex: Fanta Ouattara"
                          required
                          value={commentName}
                          onChange={(e) => setCommentName(e.target.value)}
                          className="w-full bg-white border border-gray-200 rounded p-2 text-xs outline-none focus:border-[#C9A84C]"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[9px] font-mono uppercase text-[#0D2B45] font-bold mb-1">Votre message d'Impact</label>
                      <textarea 
                        rows={2}
                        placeholder="Exprimez votre soutien d'Afrique..."
                        required
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        className="w-full bg-white border border-gray-200 rounded p-2 text-xs outline-none focus:border-[#C9A84C]"
                      ></textarea>
                    </div>
                    <button
                      type="submit"
                      className="py-2 px-4 bg-[#0D2B45] hover:bg-[#1A4A6B] text-white rounded font-mono text-[9px] uppercase font-bold tracking-widest cursor-pointer flex items-center gap-1.5 transition-colors"
                    >
                      <span>Soumettre en temps réel</span>
                      <Send className="w-3 h-3 text-[#C9A84C]" />
                    </button>
                  </form>

                  {/* List with Realtime updates */}
                  <div className="space-y-3">
                    {blogComments.length > 0 ? (
                      blogComments.map((comm) => (
                        <div key={comm.id} className="p-3 bg-slate-50 border border-gray-100 rounded-lg space-y-1 animate-in fade-in duration-300">
                          <div className="flex justify-between items-center text-[9px] font-mono text-gray-400">
                            <span className="font-bold text-[#0D2B45] uppercase">{comm.author}</span>
                            <span>{comm.date}</span>
                          </div>
                          <p className="text-gray-600 text-[11px] leading-relaxed font-sans">{comm.text}</p>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-4 text-gray-400 text-[10px] font-mono">
                        Aucun témoignage publié pour le moment. Soyez la première voix d'encouragement !
                      </div>
                    )}
                  </div>
                </div>

                {/* 3. ARTICLES QUI POURRAIENT INTÉRESSER (Purple Outline Equivalent at Bottom) */}
                <div className="pt-8 border-t border-[#C9A84C]/15" id="related-articles-section">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                    <div>
                      <span className="text-xs font-mono font-bold text-[#C9A84C] uppercase tracking-widest block">Lectures d'Afrique</span>
                      <h4 className="font-heading text-lg font-bold text-[#0D2B45] uppercase tracking-wide">
                        Articles qui pourraient vous intéresser
                      </h4>
                    </div>

                    {/* Categories Scroll pills */}
                    <div className="flex flex-wrap gap-1">
                      {categories.map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setSelectedCategory(cat)}
                          className={`px-2 md:px-2.5 py-1 rounded text-[8px] md:text-[9px] font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                            selectedCategory === cat
                              ? 'bg-[#C9A84C] text-[#0D2B45]'
                              : 'bg-[#0D2B45]/5 text-gray-600 hover:bg-[#0D2B45]/10'
                          }`}
                        >
                          {cat === 'all' ? 'Toutes' : cat}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Horizontal card grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredPostsList
                      .filter(p => p.id !== activeArticle.id) // exclude current active
                      .slice(0, 4) // restrict to a maximum of 4 suggested articles
                      .map((post) => (
                        <div 
                          key={post.id} 
                          onClick={() => {
                            setSelectedPost(post);
                            window.scrollTo({ top: 300, behavior: 'smooth' });
                          }}
                          className="bg-white rounded-xl overflow-hidden border border-gray-100 hover:border-[#C9A84C]/35 hover:shadow-md transition-all duration-200 cursor-pointer flex flex-col justify-between p-4 group"
                        >
                          <div className="flex gap-3">
                            <div className="w-20 h-20 rounded-md overflow-hidden bg-slate-950 shrink-0">
                              <img 
                                src={post.image} 
                                alt={post.title} 
                                className="w-full h-full object-cover opacity-90 group-hover:scale-104 transition-transform" 
                                referrerPolicy="no-referrer"
                              />
                            </div>
                            <div className="text-left select-none">
                              <span className="text-[8px] font-mono font-bold text-[#C9A84C] uppercase tracking-wider block mb-1">
                                {post.category}
                              </span>
                              <h5 className="font-heading text-xs font-bold text-[#0D2B45] line-clamp-2 uppercase leading-snug tracking-tight group-hover:text-[#C9A84C] transition-colors">
                                {getTranslatedText(post, post.title, 'title')}
                              </h5>
                              <p className="text-[10px] text-gray-500 line-clamp-2 mt-1 leading-snug">
                                {getTranslatedText(post, post.excerpt, 'excerpt')}
                              </p>
                            </div>
                          </div>

                          <div className="mt-3 pt-2 border-t border-gray-50 flex justify-between items-center text-[9px] font-mono text-gray-400">
                            <span>{post.date}</span>
                            <span className="text-[#0D2B45] font-extrabold group-hover:underline uppercase tracking-wide">
                              Lire ›
                            </span>
                          </div>
                        </div>
                      ))}

                    {filteredPostsList.filter(p => p.id !== activeArticle.id).length === 0 && (
                      <div className="col-span-2 text-center py-8 bg-white border border-gray-100 rounded-xl">
                        <AlertCircle className="w-5 h-5 text-[#C9A84C] mx-auto mb-1" />
                        <p className="text-gray-500 text-[10px] font-mono">Aucun autre article ne correspond à votre filtre.</p>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            ) : (
              /* DUAL-COLUMN MAIN ARTICLE FEED VIEW COOPERATIVE GRAPHICS */
              <div className="space-y-6 animate-in fade-in duration-300">
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm text-left">
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                      <h3 className="font-heading text-xl font-bold text-[#0D2B45] uppercase tracking-wide">
                        Fil de Souveraineté & d'Impact
                      </h3>
                      <p className="text-xs text-gray-500 font-sans mt-1 leading-relaxed">
                        Explorez nos rapports officiels, témoignages de terrain et correspondances d'excellence maritime en Afrique de l'Ouest.
                      </p>
                    </div>
                    
                    {/* Search bar helper */}
                    <div className="relative w-full md:max-w-xs shrink-0">
                      <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-[#C9A84C]" />
                      <input
                        type="text"
                        placeholder="Rechercher des dépêches..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full bg-[#FAF9F5] border border-gray-200 text-xs py-2 pl-9 pr-4 rounded-lg outline-none focus:border-[#C9A84C] placeholder-gray-400 shadow-sm"
                      />
                    </div>
                  </div>

                  {/* Filter Categories pills */}
                  <div className="flex flex-wrap gap-1.5 mt-4 pt-4 border-t border-gray-50">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-3 py-1 bg-gray-100 hover:bg-[#C9A84C]/10 text-gray-600 hover:text-[#0D2B45] text-[9px] font-mono font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                          selectedCategory === cat
                            ? 'bg-[#C9A84C] text-[#0D2B45] font-extrabold shadow-sm'
                            : ''
                        }`}
                      >
                        {cat === 'all' ? 'Tous les articles' : cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Grid feed */}
                <div className="space-y-6">
                  {filteredPostsList.length > 0 ? (
                    filteredPostsList.map((post) => (
                      <div 
                        key={post.id}
                        className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:border-[#C9A84C]/35 hover:shadow-md transition-all duration-300 flex flex-col md:flex-row text-left group"
                      >
                        <div className="md:w-1/3 h-52 md:h-auto relative bg-slate-900 overflow-hidden shrink-0">
                          <img 
                            src={post.image} 
                            alt={post.title} 
                            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-104"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent pointer-events-none"></div>
                          <span className="absolute top-3 left-3 bg-[#0D2B45]/90 border border-[#C9A84C]/30 text-[#C9A84C] font-mono text-[8px] font-extrabold px-2.5 py-1 rounded shadow-sm uppercase tracking-wider">
                            {post.category}
                          </span>
                        </div>

                        <div className="p-5 flex flex-col justify-between flex-grow">
                          <div className="space-y-2">
                            <div className="flex items-center gap-3 text-[9px] font-mono text-gray-400">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3 h-3 text-[#C9A84C]" />
                                {post.date}
                              </span>
                              <span>•</span>
                              <span>{post.readTime || '5 min'}</span>
                            </div>

                            <h4 className="font-heading text-sm md:text-base font-bold text-[#0D2B45] group-hover:text-[#C9A84C] transition-colors uppercase leading-snug tracking-tight">
                              {getTranslatedText(post, post.title, 'title')}
                            </h4>

                            <p className="text-[11px] text-gray-600 line-clamp-3 leading-relaxed font-sans">
                              {getTranslatedText(post, post.excerpt, 'excerpt')}
                            </p>
                          </div>

                          <div className="mt-4 pt-3 border-t border-gray-50 flex justify-between items-center">
                            <div className="flex items-center gap-2 text-[10px] text-gray-500 font-mono">
                              <div className="w-6 h-6 rounded-full bg-slate-100 overflow-hidden border border-[#C9A84C]/25 font-sans">
                                <img 
                                  src={post.author === "Koura Niele Ouattara" ? presidentPortrait : fallbackPortrait} 
                                  alt={post.author}
                                  className="w-full h-full object-cover"
                                  onError={(e) => { (e.target as HTMLImageElement).src = fallbackPortrait; }}
                                />
                              </div>
                              <span className="uppercase tracking-wide font-medium">{post.author}</span>
                            </div>

                            <button 
                              onClick={() => {
                                setSelectedPost(post);
                                window.scrollTo({ top: 300, behavior: 'smooth' });
                              }}
                              className="px-3.5 py-1.5 bg-[#0D2B45] hover:bg-[#C9A84C] text-[#E8D5A3] hover:text-[#0D2B45] font-mono text-[9px] font-extrabold uppercase tracking-widest rounded border border-transparent transition-all duration-250 cursor-pointer shadow-sm"
                            >
                              Lire la dépêche
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="bg-white rounded-2xl p-12 text-center border border-gray-100">
                      <AlertCircle className="w-6 h-6 text-[#C9A84C] mx-auto mb-2" />
                      <h4 className="font-heading text-xs font-bold text-[#0D2B45] uppercase">Aucun article</h4>
                      <p className="text-[11px] text-gray-500 font-mono mt-1">Aucune dépêche d'impact ne correspond aux critères.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>


          {/* BARRE LATÉRALE (SIDEBAR) - RIGHT BLOCK (Sidebar fix equivalent) */}
          <div className="lg:col-span-1 space-y-6 lg:sticky lg:top-24">
            
            {/* CARD 1: Actualités en slide (Carrousel, Red Outline Sidebar Equivalent) */}
            <div className="bg-[#0D2B45] rounded-2xl p-5 border border-[#C9A84C]/30 text-white shadow-lg relative overflow-hidden text-left">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#C9A84C]/5 rounded-bl-[100px] pointer-events-none"></div>
              
              <div className="flex justify-between items-center mb-4">
                <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#C9A84C] flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-[#C9A84C] rounded-full animate-ping"></span>
                  Actualités en slide
                </span>
                
                {/* Manual slide indicators */}
                <div className="flex gap-1">
                  <button 
                    onClick={() => setActiveSlide(prev => (prev === 0 ? FOUNDATION_NEWS_SLIDES.length - 1 : prev - 1))}
                    className="p-1 rounded bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button 
                    onClick={() => setActiveSlide(prev => (prev + 1) % FOUNDATION_NEWS_SLIDES.length)}
                    className="p-1 rounded bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Slider content wrapper */}
              <div className="space-y-3 relative min-h-[220px] flex flex-col justify-between">
                <div>
                  <div className="w-full h-24 rounded-lg overflow-hidden mb-3 relative border border-white/5">
                    <img 
                      src={FOUNDATION_NEWS_SLIDES[activeSlide].image} 
                      alt={FOUNDATION_NEWS_SLIDES[activeSlide].title} 
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h4 className="font-heading text-xs font-extrabold uppercase text-white tracking-wide min-h-[32px] line-clamp-2">
                    {FOUNDATION_NEWS_SLIDES[activeSlide].title}
                  </h4>
                  <p className="text-[10px] text-gray-300 line-clamp-3 mt-1.5 leading-relaxed font-sans">
                    {FOUNDATION_NEWS_SLIDES[activeSlide].desc}
                  </p>
                </div>

                {/* Bottom Dot indicators */}
                <div className="flex gap-1.5 mt-2 justify-start">
                  {FOUNDATION_NEWS_SLIDES.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveSlide(idx)}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        activeSlide === idx ? 'w-5 bg-[#C9A84C]' : 'w-1.5 bg-white/20'
                      }`}
                    ></button>
                  ))}
                </div>
              </div>
            </div>


            {/* CARD 2: Pays membres d'activité en images (Blue Outline Sidebar Equivalent) */}
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm text-left">
              <span className="text-[9px] font-mono font-bold uppercase tracking-wider text-gray-400 block mb-1">
                La Coopération Panafricaine
              </span>
              <h4 className="font-heading text-xs font-bold uppercase text-[#0D2B45] tracking-wide mb-3">
                Pays membres actifs
              </h4>
              
              {/* Grid of flags and clean label tags */}
              <div className="grid grid-cols-2 gap-2">
                {ACTIVE_MEMBER_COUNTRIES.map((cty) => (
                  <div 
                    key={cty.name} 
                    className="p-2 border border-slate-100 rounded-lg bg-slate-50/50 hover:bg-[#C9A84C]/5 transition-colors flex flex-col items-center text-center h-[90px] justify-between"
                  >
                    <div className="w-8 h-5 rounded-sm overflow-hidden border border-gray-200/40 shadow-sm shrink-0">
                      <img 
                        src={cty.flag} 
                        alt={cty.name} 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="w-full truncate">
                      <span className="text-[9px] font-bold text-[#0D2B45] uppercase tracking-wide block truncate">{cty.name}</span>
                      <span className="text-[7.5px] text-gray-400 font-mono mt-0.5 block truncate leading-tight uppercase font-medium">{cty.label}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>


            {/* CARD 3: Post sur LinkedIn + Button follow (Blue Outline Sidebar Equivalent) */}
            <div className="space-y-3">
              <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm text-left">
                
                {/* LinkedIn Header */}
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-1 text-[#0077b5] font-mono text-[9px] font-bold uppercase">
                    <span className="bg-[#0077b5] text-white p-0.5 text-[8px] rounded font-sans font-bold uppercase">in</span>
                    <span>Flulux LinkedIn Direct</span>
                  </div>
                  <span className="text-[8px] font-mono bg-blue-50 text-[#0077b5] px-1.5 py-0.5 rounded font-extrabold">Dépêche Officielle</span>
                </div>

                {/* President profile header block */}
                <div className="flex gap-2.5 items-center mb-3">
                  <div className="w-9 h-9 rounded-full overflow-hidden shrink-0 border border-[#C9A84C]">
                    <img 
                      src={presidentPortrait} 
                      alt="Koura Niele Ouattara" 
                      className="w-full h-full object-cover" 
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = fallbackPortrait;
                      }}
                    />
                  </div>
                  <div className="text-left select-none">
                    <h5 className="text-[11px] font-bold text-[#0D2B45] leading-none uppercase">Koura Niele Ouattara</h5>
                    <p className="text-[8px] text-gray-500 font-mono mt-0.5 truncate max-w-[170px] leading-tight">Présidente Ouest-Afrique • Marine Foundation</p>
                    <span className="text-[7px] text-gray-400 font-mono block leading-none">Il y a 2 jours • MBD Dôme 🌐</span>
                  </div>
                </div>

                {/* Post copytext */}
                <p className="text-[10px] text-gray-600 leading-relaxed font-sans mb-3 text-justify">
                  Aujourd'hui, à la Marine Bank of Development (MBD), nous célébrons l'indépendance financière de 84 maraîchères de Gagnoa ! 🌾 Grâce au microcrédit d'Afrique et à l'Attestation Provisoire de Délimitation Foncière validée de 3.5 hectares, nous posons un jalon de souveraineté.
                </p>

                {/* Custom post image */}
                <div className="w-full h-28 rounded-lg overflow-hidden bg-slate-900 border border-slate-100 mb-3">
                  <img 
                    src="https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=80&w=400" 
                    alt="Women in agriculture" 
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Engagements action */}
                <div className="flex justify-between items-center pt-2 border-t border-gray-100 text-[9px] font-mono">
                  <button 
                    onClick={handleLinkedinLikeToggle}
                    className={`flex items-center gap-1.5 cursor-pointer p-1.5 rounded transition-colors ${
                      linkedinLiked ? 'text-[#0077b5] font-extrabold' : 'text-gray-500 hover:bg-slate-50'
                    }`}
                  >
                    <ThumbsUp className={`w-3 h-3 ${linkedinLiked ? 'fill-current' : ''}`} />
                    <span>{linkedinLikes} J'aime</span>
                  </button>
                  <span className="text-gray-400">12 commentaires</span>
                </div>
              </div>

              {/* Botton "Suivre" / "Nous suivre sur" button under LinkedIn Block */}
              <a 
                href="https://www.linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 bg-[#0077b5] hover:bg-[#005e8e] text-white font-mono text-[9px] uppercase font-bold tracking-widest rounded-xl transition-colors text-center shadow-sm flex items-center justify-center gap-1.5"
                id="linkedin-subscribe-btn"
              >
                <span>S'abonner sur LinkedIn</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>


            {/* CARD 4: Devenir bénévole (Orange Outline Sidebar Equivalent) */}
            <div className="bg-gradient-to-br from-[#FAF9F5] to-[#fcf5e3]/90 rounded-2xl p-5 border-2 border-dashed border-[#C9A84C]/45 text-left shadow-inner">
              <span className="text-[9px] font-mono font-bold text-[#C9A84C] uppercase tracking-wider block mb-1">
                Construire Demain Ensemble
              </span>
              <h4 className="font-heading text-xs font-black uppercase text-[#0D2B45] tracking-wide mb-2 leading-tight">
                Devenir Bénévole d'Impact
              </h4>
              <p className="text-[10px] text-gray-600 leading-relaxed font-sans mb-4 text-justify">
                Chaque jour, la fondation unit chercheurs, boursiers, tuteurs et experts pour faire rayonner la protection marine en Afrique. Cliquez pour rejoindre le réseau souverain ou consulter nos affectations.
              </p>

              {/* Redirection link to NGO Volunteers directory in the portal */}
              <button 
                onClick={() => {
                  if (setActiveView) {
                    setActiveView('portal');
                    setTimeout(() => {
                      const el = document.getElementById('beneficiary-portal');
                      if (el) el.scrollIntoView({ behavior: 'smooth' });
                    }, 100);
                  }
                }}
                className="w-full py-2.5 bg-[#C9A84C] hover:bg-[#b0923f] text-[#0D2B45] font-mono text-[9px] font-extrabold uppercase tracking-wide rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-sm border border-transparent hover:border-amber-600/10"
              >
                <Users className="w-3.5 h-3.5" />
                <span>Annuaire Complet des Bénévoles</span>
              </button>
            </div>

          </div>

        </div>

        {/* Global bottom-of-page Volunteer Callout Banner (En fin de page, Requirement 4) */}
        <div className="mt-16 bg-[#0D2B45] bg-[radial-gradient(#C9A84C_10%,transparent_100%)] bg-opacity-5 p-8 rounded-3xl border border-[#C9A84C]/20 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-32 h-32 bg-white/5 rounded-full filter blur-xl"></div>
          <div className="relative z-10 max-w-2xl mx-auto space-y-4">
            <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.2em] block">S'impliquer pour l'Afrique Maritime</span>
            <h3 className="font-heading text-xl md:text-2xl text-white uppercase tracking-wider">
              Ensemble, Bâtissons la Souveraineté de nos Océans
            </h3>
            <p className="text-gray-300 text-xs leading-relaxed max-w-lg mx-auto font-sans">
              Rejoignez nos agents locaux, formateurs et coordinateurs terrain. L'annuaire officiel liste plus de 120 membres certifiés œuvrant d'Abidjan à Dakar.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                onClick={() => {
                  if (setActiveView) {
                    try {
                      localStorage.setItem('mfg_portal_sec', 'volunteers');
                    } catch (_) {}
                    setActiveView('portal');
                    window.scrollTo({ top: 300, behavior: 'smooth' });
                  }
                }}
                className="px-6 py-2.5 bg-[#C9A84C] hover:bg-[#b0923f] text-[#0D2B45] font-mono text-[10px] font-extrabold uppercase tracking-widest rounded-xl transition-all shadow-md cursor-pointer"
              >
                Consulter l’Annuaire complet des Bénévoles 👥
              </button>
              <button
                onClick={() => {
                  if (setActiveView) {
                    try {
                      localStorage.setItem('mfg_portal_sec', 'beneficiaries');
                    } catch (_) {}
                    setActiveView('portal');
                    window.scrollTo({ top: 900, behavior: 'smooth' });
                  }
                }}
                className="px-6 py-2.5 bg-transparent border border-white/20 text-white hover:border-[#C9A84C] font-mono text-[10px] font-bold uppercase tracking-widest rounded-xl transition-all cursor-pointer"
              >
                Rejoindre le Mouvement en direct
              </button>
            </div>
          </div>
        </div>

        {/* Footer Newsletter Subscription Section */}
        <div className="mt-12 bg-[#0D2B45] text-white p-8 md:p-12 rounded-3xl border border-[#C9A84C]/30 shadow-2xl relative overflow-hidden text-left" id="blog-newsletter-footer">
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#C9A84C_1.5px,transparent_1.5px)] [background-size:16px_16px]"></div>
          <div className="absolute -right-16 -bottom-16 w-64 h-64 bg-[#C9A84C]/5 rounded-full pointer-events-none"></div>
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            <div className="lg:col-span-7">
              <span className="text-[#C9A84C] font-mono text-[10px] font-bold uppercase tracking-[0.25em] block mb-2">Restez Connecté</span>
              <h4 className="font-heading text-lg md:text-2xl font-bold uppercase tracking-wide text-[#E8D5A3]">
                {langMode === 'EN' ? 'Subscribe to our Souveraineté Newsletter' : langMode === 'PT' ? 'Inscreva-se na nossa Newsletter' : 'Abonnez-vous à notre Lettre d’Impact'}
              </h4>
              <p className="text-xs text-gray-300 max-w-xl mt-2 leading-relaxed">
                {langMode === 'EN' 
                  ? 'Get monthly dispatches, raw operational data, and direct updates on marine conservation and education in West Africa.' 
                  : langMode === 'PT' 
                    ? 'Receba boletins mensais, dados operacionais e atualizações diretas de conservação marinha e educação.' 
                    : 'Recevez nos analyses exclusives, nos registres d’opérations réels et suivez en direct la progression de nos dômes scolaires et énergétiques.'}
              </p>
            </div>
            <div className="lg:col-span-5 w-full">
              <div className="bg-[#0b2134] p-6 rounded-2xl border border-[#C9A84C]/25 shadow-inner">
                <NewsletterForm language={langMode} />
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
