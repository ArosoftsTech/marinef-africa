import { Search, RefreshCw, Edit, Trash2, X, Save, Image as ImageIcon, AlertTriangle } from 'lucide-react';
import type { AdminState } from './useAdminState';

function formatBytes(bytes: number): string {
  if (!bytes) return '—';
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

export default function AdminTabMedia({ s }: { s: AdminState }) {
  const t = s.themeMode;
  const inputCls = `w-full border rounded py-2 px-2.5 outline-none text-xs ${t === 'light' ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-gray-300 border-white/10'}`;
  const labelCls = `block text-[10px] font-mono uppercase mb-1 font-semibold ${t === 'light' ? 'text-slate-600' : 'text-gray-400'}`;
  const cardCls = `${t === 'light' ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/20 border-white/5'}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-in duration-300" id="media-editor">
      {/* ─── Left: Media Grid ─── */}
      <div className={`lg:col-span-12 xl:col-span-7 p-6 rounded-xl border space-y-4 ${cardCls}`}>
        <div className={`border-b pb-2 flex items-center justify-between gap-3 ${t === 'light' ? 'border-gray-150' : 'border-white/5'}`}>
          <div>
            <h4 className={`font-heading text-sm uppercase font-semibold ${t === 'light' ? 'text-indigo-900' : 'text-[#C9A84C]'}`}>Médiathèque</h4>
            <p className={`text-[10px] font-mono ${t === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>{s.mediaTotal} médias · Les uploads via les formulaires sont catalogués ici</p>
          </div>
          <button onClick={() => s.fetchMedia(s.mediaSearch, s.mediaFolder)}
            className="p-2 rounded-lg border border-[#C9A84C]/40 text-[#C9A84C] hover:bg-[#C9A84C]/10 transition-colors cursor-pointer" title="Rafraîchir">
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Search + folder filter */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" value={s.mediaSearch} placeholder="Rechercher un fichier ou un alt text…"
              onChange={e => s.setMediaSearch(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') s.fetchMedia(s.mediaSearch, s.mediaFolder); }}
              className={`${inputCls} pl-8`} />
          </div>
          <select value={s.mediaFolder} onChange={e => { s.setMediaFolder(e.target.value); s.fetchMedia(s.mediaSearch, e.target.value); }} className={`${inputCls} w-40`}>
            <option value="">Tous dossiers</option>
            <option value="medias">medias</option>
            <option value="slides">slides</option>
            <option value="blog">blog</option>
            <option value="members">members</option>
            <option value="partners">partners</option>
            <option value="timeline">timeline</option>
            <option value="testimonials">testimonials</option>
            <option value="settings">settings</option>
          </select>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-[520px] overflow-y-auto pr-1">
          {s.mediaList.map((m) => {
            const isSelected = s.selectedMediaToEdit?.id === m.id;
            const isImage = m.mime_type.startsWith('image/');
            const missingAlt = isImage && !m.alt_fr?.trim();
            return (
              <div key={m.id}
                className={`relative group rounded-xl border overflow-hidden cursor-pointer transition-all ${isSelected
                  ? 'border-[#C9A84C] ring-1 ring-[#C9A84C]'
                  : (t === 'light' ? 'border-gray-200 hover:border-[#C9A84C]/50' : 'border-white/5 hover:border-[#C9A84C]/50')}`}
                onClick={() => s.startEditMedia(m)}>
                <div className={`aspect-video flex items-center justify-center ${t === 'light' ? 'bg-slate-100' : 'bg-[#0d2134]'}`}>
                  {isImage ? (
                    <img src={m.url} alt={m.alt_fr || m.filename} className="w-full h-full object-cover" loading="lazy" />
                  ) : (
                    <div className="text-center p-2">
                      <ImageIcon className="w-8 h-8 mx-auto text-[#C9A84C]" />
                      <span className={`text-[9px] font-mono mt-1 block ${t === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>{m.mime_type}</span>
                    </div>
                  )}
                </div>
                <div className={`p-2 ${t === 'light' ? 'bg-white' : 'bg-[#0D2B45]'}`}>
                  <p className={`text-[10px] font-mono truncate ${t === 'light' ? 'text-slate-800' : 'text-gray-200'}`} title={m.filename}>{m.filename}</p>
                  <div className="flex items-center justify-between mt-0.5">
                    <span className="text-[8px] font-mono text-gray-500">{m.folder} · {formatBytes(m.size_bytes)}</span>
                    {missingAlt && (
                      <span title="Alt text manquant">
                        <AlertTriangle className="w-3 h-3 text-amber-500" />
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {s.mediaList.length === 0 && (
            <div className={`col-span-full text-center py-12 font-mono text-xs ${t === 'light' ? 'text-slate-500' : 'text-gray-500'}`}>
              <p className="text-lg mb-2">🖼️</p>
              <p>Aucun média catalogué pour le moment.</p>
              <p className="mt-1">Les fichiers uploadés via les formulaires admin apparaîtront ici.</p>
            </div>
          )}
        </div>
      </div>

      {/* ─── Right: Edit Panel ─── */}
      <div className={`lg:col-span-12 xl:col-span-5 p-6 rounded-xl border space-y-4 ${cardCls}`}>
        {s.selectedMediaToEdit ? (() => {
          const media = s.selectedMediaToEdit;
          return (
          <>
            <div className={`border-b pb-2 flex items-center justify-between ${t === 'light' ? 'border-gray-150' : 'border-white/5'}`}>
              <h4 className={`font-heading text-sm uppercase font-semibold ${t === 'light' ? 'text-slate-800' : 'text-white'}`}>Modifier le média</h4>
              <button onClick={s.resetMediaForm}
                className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Preview with focal point picker */}
            <div>
              <label className={labelCls}>Point focal (cliquez sur l'image)</label>
              <div className={`relative aspect-video rounded-lg overflow-hidden border ${t === 'light' ? 'border-gray-200' : 'border-white/10'}`}>
                {media.mime_type.startsWith('image/') ? (
                  <div className="w-full h-full relative cursor-crosshair"
                    onClick={(e) => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      s.setMediaFormFocalX(Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)));
                      s.setMediaFormFocalY(Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)));
                    }}>
                    <img src={media.url} alt={media.alt_fr || media.filename} className="w-full h-full object-cover" />
                    <div className="absolute w-6 h-6 -ml-3 -mt-3 rounded-full border-2 border-[#C9A84C] bg-[#C9A84C]/30 pointer-events-none"
                      style={{ left: `${s.mediaFormFocalX * 100}%`, top: `${s.mediaFormFocalY * 100}%` }} />
                  </div>
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <ImageIcon className="w-10 h-10 text-[#C9A84C]" />
                  </div>
                )}
              </div>
              <p className="text-[9px] font-mono text-gray-500 mt-1">
                Focal : X {(s.mediaFormFocalX * 100).toFixed(0)}% · Y {(s.mediaFormFocalY * 100).toFixed(0)}%
              </p>
            </div>

            <form onSubmit={s.handleSaveMedia} className="space-y-3 text-xs font-sans">
              <div>
                <label className={labelCls}>Texte alternatif (FR) *</label>
                <input type="text" value={s.mediaFormAltFr} onChange={e => s.setMediaFormAltFr(e.target.value)} className={inputCls}
                  placeholder="Description de l'image pour l'accessibilité" required />
              </div>
              <div>
                <label className={labelCls}>Alt text (EN)</label>
                <input type="text" value={s.mediaFormAltEn} onChange={e => s.setMediaFormAltEn(e.target.value)} className={inputCls} />
              </div>
              <div className={`p-2.5 rounded-lg text-[10px] font-mono ${t === 'light' ? 'bg-slate-50 text-slate-500' : 'bg-[#0d2134] text-gray-400'}`}>
                <p className="truncate">📁 {media.storage_path}</p>
                <p>{media.mime_type} · {formatBytes(media.size_bytes)}
                  {media.width ? ` · ${media.width}×${media.height}px` : ''}</p>
                {media.uploaded_by && <p>Par {media.uploaded_by}</p>}
              </div>
              <div className="flex gap-2 pt-1">
                <button type="submit" className="flex-grow py-3 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer hover:shadow-lg flex items-center justify-center gap-2">
                  <Save className="w-3.5 h-3.5" /> Enregistrer
                </button>
                <button type="button" onClick={() => s.handleDeleteMedia(media)}
                  className="px-4 py-3 bg-red-500/10 border border-red-500/30 text-red-400 rounded uppercase font-mono text-xs cursor-pointer hover:bg-red-500/20 flex items-center gap-1.5">
                  <Trash2 className="w-3.5 h-3.5" /> Supprimer
                </button>
              </div>
            </form>
          </>
          );
        })() : (
          <div className={`text-center py-16 font-mono text-xs ${t === 'light' ? 'text-slate-500' : 'text-gray-500'}`}>
            <p className="text-lg mb-2">🖼️</p>
            <p>Sélectionnez un média pour éditer son alt text</p>
            <p className="mt-1">et son point focal, ou pour le supprimer.</p>
            <div className={`mt-4 p-3 rounded-lg text-left ${t === 'light' ? 'bg-amber-50 text-amber-700' : 'bg-amber-500/10 text-amber-400'}`}>
              <p className="flex items-start gap-2"><AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>La suppression est protégée : un média encore utilisé dans le site ne peut pas être supprimé.</span></p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
