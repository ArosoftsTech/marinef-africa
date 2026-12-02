import { Compass, FileText, Landmark } from 'lucide-react';
import type { AppLanguageUpper } from '../../lib/i18n';
import type { Project, BlogPost, EntityProfile } from '../../types';

interface SearchResultsData {
  projects: Project[];
  posts: BlogPost[];
  entities: EntityProfile[];
}

export default function SearchPanel({
  searchQuery,
  searchResults,
  totalResultsCount,
  language,
  onSelectProject,
  onSelectPost,
  onSelectEntity,
  onClose,
}: {
  searchQuery: string;
  searchResults: SearchResultsData;
  totalResultsCount: number;
  language: AppLanguageUpper;
  onSelectProject: (project: Project) => void;
  onSelectPost: (post: BlogPost) => void;
  onSelectEntity: (entity: EntityProfile) => void;
  onClose: () => void;
}) {
  if (!searchQuery.trim()) return null;

  return (
    <div className="bg-[#0D2B45] border-2 border-[#C9A84C] rounded-xl shadow-2xl z-[100] max-h-96 overflow-y-auto overflow-x-hidden p-3 font-sans animate-in fade-in slide-in-from-top-2 duration-150">
      <div className="flex justify-between items-center pb-2 border-b border-white/10 mb-2">
        <span className="text-[10px] font-semibold font-mono text-[#C9A84C] uppercase tracking-wide">
          {language === 'EN' ? 'Search Results' : 'Résultats de recherche'} ({totalResultsCount})
        </span>
        <button
          onClick={onClose}
          className="text-[9px] font-mono text-gray-400 hover:text-white cursor-pointer"
        >
          Fermer ✕
        </button>
      </div>

      {totalResultsCount === 0 ? (
        <div className="py-6 text-center text-xs text-gray-400 font-mono">
          Aucun résultat trouvé pour &ldquo;{searchQuery}&rdquo;
        </div>
      ) : (
        <div className="space-y-4">
          {searchResults.entities.length > 0 && (
            <div>
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1.5 font-mono border-l-2 border-[#C9A84C] pl-1 text-teal-400">
                🏢 Organes &amp; Entités ({searchResults.entities.length})
              </span>
              <div className="space-y-1 text-left">
                {searchResults.entities.map(ent => (
                  <button
                    key={ent.id}
                    onClick={() => onSelectEntity(ent)}
                    className="w-full text-left p-2 rounded hover:bg-[#1A4A6B]/50 transition-colors flex items-center justify-between group cursor-pointer"
                  >
                    <div className="min-w-0 pr-2">
                      <span className="text-xs font-bold text-white uppercase tracking-wider group-hover:text-[#C9A84C] transition-colors">{ent.acronym} — {ent.name}</span>
                      <p className="text-[10px] text-gray-300 truncate mt-0.5 leading-relaxed font-sans">{ent.desc}</p>
                    </div>
                    <Compass className="w-3.5 h-3.5 text-gray-400 shrink-0 group-hover:text-[#C9A84C] transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {searchResults.projects.length > 0 && (
            <div>
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1.5 font-mono border-l-2 border-[#C9A84C] pl-1 text-[#C9A84C]">
                📊 Programmes &amp; Projets ({searchResults.projects.length})
              </span>
              <div className="space-y-1 text-left">
                {searchResults.projects.map(p => (
                  <button
                    key={p.id}
                    onClick={() => onSelectProject(p)}
                    className="w-full text-left p-2 rounded hover:bg-[#1A4A6B]/50 transition-colors flex items-center justify-between group cursor-pointer"
                  >
                    <div className="min-w-0 pr-2">
                      <span className="text-xs font-bold text-white uppercase tracking-wider group-hover:text-[#C9A84C] transition-colors">PROJET {p.name} — {p.title}</span>
                      <p className="text-[10px] text-gray-300 truncate mt-0.5 leading-relaxed font-sans">{p.category} · {p.sponsor}</p>
                    </div>
                    <Landmark className="w-3.5 h-3.5 text-gray-400 shrink-0 group-hover:text-[#C9A84C] transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {searchResults.posts.length > 0 && (
            <div>
              <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest block mb-1.5 font-mono border-l-2 border-[#C9A84C] pl-1 text-[#C9A84C]">
                📰 Actualités ({searchResults.posts.length})
              </span>
              <div className="space-y-1 text-left">
                {searchResults.posts.map(post => (
                  <button
                    key={post.id}
                    onClick={() => onSelectPost(post)}
                    className="w-full text-left p-2 rounded hover:bg-[#1A4A6B]/50 transition-colors flex items-center justify-between group cursor-pointer"
                  >
                    <div className="min-w-0 pr-2">
                      <span className="text-xs font-bold text-white uppercase tracking-wider group-hover:text-[#C9A84C] transition-colors">{post.title}</span>
                      <p className="text-[10px] text-gray-300 truncate mt-0.5 leading-relaxed font-sans">{post.category} · {post.author}</p>
                    </div>
                    <FileText className="w-3.5 h-3.5 text-gray-400 shrink-0 group-hover:text-[#C9A84C] transition-colors" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
