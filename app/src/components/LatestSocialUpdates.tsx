import { useState } from 'react';
import { ThumbsUp, MessageSquare, Share2, RefreshCw, ExternalLink } from 'lucide-react';
import { TwitterIcon, LinkedinIcon, InstagramIcon } from '../icons/BrandIcons';

interface SocialPost {
  id: string;
  platform: 'linkedin' | 'twitter' | 'instagram';
  author: string;
  handle: string;
  avatar: string;
  content: string;
  mediaUrl?: string;
  timestamp: string;
  likes: number;
  comments: number;
  shares: number;
  tags: string[];
}

const INITIAL_SOCIAL_POSTS: SocialPost[] = [
  {
    id: 'sp1',
    platform: 'linkedin',
    author: 'Marine Foundation Global',
    handle: 'marine-foundation-global',
    avatar: '🌊',
    content: '🌍 [COOPÉRATIVE FCT] Revivez en images l’inauguration mémorable de la centrale d’agro-transformation de Yamoussoukro ! 500+ agricultrices accèdent désormais à des équipements de séchage et de mouture alimentés à 100% par des micro-systèmes solaires. C’est un jalon décisif pour l’autonomie industrielle locale en Côte d’Ivoire. #WomenEmpowerment #AgroTech #AfriqueDeLOuest',
    timestamp: 'Il y a 3 heures',
    likes: 247,
    comments: 42,
    shares: 89,
    tags: ['WomenEmpowerment', 'AgroTech', 'AfriqueDeLOuest']
  },
  {
    id: 'sp2',
    platform: 'twitter',
    author: 'Marine Foundation',
    handle: '@MarineFoundGbl',
    avatar: '🌐',
    content: '🎓 CFAE en Action ! 🚲 Distribution de 500 vélos renforcés et de casques réfléchissants aux collégiennes à Man. Notre objectif est clair : briser la barrière de la distance scolaire et garantir que chaque jeune fille puisse étudier en toute sécurité. 🔗 Découvrez les sourires de la relève locale ! #ChaqueFilleALEcole #Education #Man',
    timestamp: 'Il y a 6 heures',
    likes: 184,
    comments: 19,
    shares: 61,
    tags: ['ChaqueFilleALEcole', 'Education', 'Man']
  },
  {
    id: 'sp3',
    platform: 'instagram',
    author: 'marine.foundation.global',
    handle: '@marine.foundation.global',
    avatar: '📸',
    content: '🌊 Derrière chaque projet de la Marine Foundation Global se trouvent des récits inspirants de résilience et d’éducation de terrain. Aujourd’hui, gros plan sur le parcours d’Awa, présidente de la coopérative FCT qui cultive le manioc durable à Bouaké. Elle nous raconte son combat historique pour obtenir et sécuriser son acte foncier coutumier. Découvrez sa parole inspirante ! ✨👇 #DroitFoncier #FemmesAfricaines #Bouake',
    timestamp: 'Hier',
    likes: 412,
    comments: 58,
    shares: 32,
    tags: ['DroitFoncier', 'FemmesAfricaines', 'Bouake']
  },
  {
    id: 'sp4',
    platform: 'linkedin',
    author: 'Marine Foundation Global',
    handle: 'marine-foundation-global',
    avatar: '🌊',
    content: '📊 [EXCELLENCE & IMPACT] Publication officielle de notre Rapport d’Impact Consolidé 2025 audité par KPMG ! Un taux de réussite scolaire de 94 % chez nos boursières CFAE et 12,4M€ de microcrédits alloués en partenariat avec la Marine Bank of Development. L’excellence opérationnelle est notre signature absolue de redevabilité. #AuditedMetrics #SustainableAfrica #KPMG',
    timestamp: 'Il y a 2 jours',
    likes: 318,
    comments: 29,
    shares: 114,
    tags: ['AuditedMetrics', 'SustainableAfrica', 'KPMG']
  }
];

export default function LatestSocialUpdates() {
  const [posts, setPosts] = useState<SocialPost[]>(INITIAL_SOCIAL_POSTS);
  const [platformFilter, setPlatformFilter] = useState<'all' | 'linkedin' | 'twitter' | 'instagram'>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({});
  const [activeShareMenu, setActiveShareMenu] = useState<string | null>(null);

  const handleShareClick = (id: string) => {
    setActiveShareMenu(prev => prev === id ? null : id);
    setPosts(prev => prev.map(post => {
      if (post.id === id) {
        return {
          ...post,
          shares: post.shares + 1
        };
      }
      return post;
    }));
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      // Simulate real-time updates: increment values slightly or reorder posts
      const updatedPosts = posts.map(post => ({
        ...post,
        likes: post.likes + Math.floor(Math.random() * 5),
        comments: post.comments + Math.floor(Math.random() * 2)
      }));
      setPosts(updatedPosts);
      setIsRefreshing(false);
    }, 800);
  };

  const handleLike = (id: string) => {
    const wasLiked = likedPosts[id];
    setLikedPosts(prev => ({ ...prev, [id]: !wasLiked }));
    setPosts(prev => prev.map(post => {
      if (post.id === id) {
        return {
          ...post,
          likes: wasLiked ? post.likes - 1 : post.likes + 1
        };
      }
      return post;
    }));
  };

  const filteredPosts = posts.filter(post => {
    if (platformFilter === 'all') return true;
    return post.platform === platformFilter;
  });

  return (
    <section className="bg-slate-50 py-16 px-6 border-y border-gray-100" id="latest-social-feed">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-10 text-left">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.2em]">Flux d'Engagement Direct</span>
            </div>
            <h3 className="font-heading text-2xl md:text-3xl text-[#0D2B45] font-semibold uppercase tracking-wider">
              En Direct de nos Réseaux Sociaux
            </h3>
            <div className="w-12 h-1 bg-[#C9A84C] mt-3"></div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="p-2.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-gray-500 hover:text-[#0D2B45] transition-all cursor-pointer shadow-sm shrink-0 disabled:opacity-50"
              title="Actualiser les messages"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-[#C9A84C]' : ''}`} />
            </button>

            <div className="flex bg-white p-1 rounded-xl border border-gray-100 shadow-sm overflow-x-auto w-full sm:w-auto gap-1">
              {(['all', 'linkedin', 'twitter', 'instagram'] as const).map((plat) => (
                <button
                  key={plat}
                  onClick={() => setPlatformFilter(plat)}
                  className={`px-3 py-1.5 text-[10px] font-mono font-bold uppercase rounded-lg cursor-pointer transition-all ${
                    platformFilter === plat
                      ? 'bg-[#0D2B45] text-[#E8D5A3]'
                      : 'text-gray-500 hover:text-gray-900 bg-transparent'
                  }`}
                >
                  {plat === 'all' && 'Tous'}
                  {plat === 'linkedin' && 'LinkedIn'}
                  {plat === 'twitter' && 'Twitter'}
                  {plat === 'instagram' && 'Instagram'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 text-left">
          {filteredPosts.map((post) => (
            <div 
              key={post.id}
              className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-[#1A4A6B]/10 flex items-center justify-center text-sm border border-[#C9A84C]/25">
                      {post.avatar}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold font-sans text-gray-900 leading-none mb-0.5">{post.author}</h4>
                      <span className="text-[10px] text-gray-400 font-mono">{post.handle}</span>
                    </div>
                  </div>

                  <span className="shrink-0 p-1 rounded-lg">
                    {post.platform === 'linkedin' && <LinkedinIcon className="w-4 h-4 text-[#0077b5]" />}
                    {post.platform === 'twitter' && <TwitterIcon className="w-4 h-4 text-[#1da1f2]" />}
                    {post.platform === 'instagram' && <InstagramIcon className="w-4 h-4 text-[#e1306c]" />}
                  </span>
                </div>

                <p className="text-xs text-gray-600 leading-relaxed font-sans line-clamp-6 mb-4 whitespace-normal">
                  {post.content}
                </p>

                <div className="flex flex-wrap gap-1.5 mb-4">
                  {post.tags.map((tag) => (
                    <span key={tag} className="text-[8px] font-mono font-bold text-[#C9A84C] bg-slate-50 border border-gray-100 px-1.5 py-0.5 rounded uppercase">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100">
                <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 mb-2">
                  <span>{post.timestamp}</span>
                  <a 
                    href={`https://social.marine-foundation-global.org/${post.platform}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-[#0D2B45] font-black hover:text-[#C9A84C] transition-all uppercase tracking-wide text-[9px]"
                  >
                    <span>Lien</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                </div>
                
                <div className="flex items-center justify-between text-gray-500 font-mono text-xs pt-1">
                  <button 
                    onClick={() => handleLike(post.id)}
                    className={`flex items-center gap-1.5 bg-transparent border-none cursor-pointer p-1 rounded hover:bg-gray-50 transition-colors ${
                      likedPosts[post.id] ? 'text-red-500 font-bold' : ''
                    }`}
                  >
                    <ThumbsUp className={`w-3.5 h-3.5 ${likedPosts[post.id] ? 'fill-current' : ''}`} />
                    <span>{post.likes}</span>
                  </button>

                  <div className="flex items-center gap-1.5 p-1">
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>{post.comments}</span>
                  </div>

                  <div className="relative">
                    <button 
                      onClick={() => handleShareClick(post.id)}
                      className="flex items-center gap-1.5 p-1 hover:bg-gray-50 rounded transition-colors text-gray-500 hover:text-[#C9A84C] cursor-pointer bg-transparent border-none text-xs"
                      title="Partager ce post"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>{post.shares}</span>
                    </button>

                    {activeShareMenu === post.id && (
                      <div className="absolute bottom-full right-0 mb-2 bg-[#0D2B45] border border-[#C9A84C]/40 py-2 px-1.5 rounded-lg shadow-xl flex flex-col gap-1 z-10 w-[110px] animate-in fade-in-50 slide-in-from-bottom-2 duration-150">
                        {['Facebook', 'WhatsApp', 'LinkedIn', 'Twitter'].map((platform) => {
                          const shareUrl = typeof window !== 'undefined' ? window.location.href : 'https://marinefoundationglobal.org';
                          const shareText = `Marine Foundation Global : ${post.content.substring(0, 40)}...`;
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
                              className="px-2 py-1 text-left text-[9px] text-gray-200 hover:text-[#C9A84C] hover:bg-white/5 transition-colors uppercase font-mono font-bold block"
                              onClick={() => {
                                setTimeout(() => setActiveShareMenu(null), 300);
                              }}
                            >
                              {platform}
                            </a>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
