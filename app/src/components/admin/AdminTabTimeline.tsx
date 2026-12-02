import { Edit, Trash2, Plus, X } from 'lucide-react';
import DropZone from '../ui/DropZone';
import { isSupabaseImage } from '../../lib/upload';
import type { AdminState } from './useAdminState';
import type { TimelineEvent } from '../../types';

export default function AdminTabTimeline({ s }: { s: AdminState }) {
  const t = s.themeMode;
  const inputCls = `w-full border rounded py-2 px-2.5 outline-none text-xs ${t === 'light' ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-gray-300 border-white/10'}`;
  const labelCls = `block text-[10px] font-mono uppercase mb-1 font-semibold ${t === 'light' ? 'text-slate-600' : 'text-gray-400'}`;
  const cardCls = `${t === 'light' ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/20 border-white/5'}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-in duration-300" id="timeline-editor">
      {/* ─── Left: Event List ─── */}
      <div className={`lg:col-span-12 xl:col-span-5 p-6 rounded-xl border space-y-4 ${cardCls}`}>
        <div className={`border-b pb-2 flex items-center justify-between ${t === 'light' ? 'border-gray-150' : 'border-white/5'}`}>
          <div>
            <h4 className={`font-heading text-sm uppercase font-semibold ${t === 'light' ? 'text-indigo-900' : 'text-[#C9A84C]'}`}>Ligne de Vie de la Fondation</h4>
            <p className={`text-[10px] font-mono ${t === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>{s.timelineList.length} événements · Gérer, ajouter ou supprimer</p>
          </div>
          <button onClick={() => { s.setSelectedTimelineToEdit(null); s.setIsCreatingTimeline(true); s.resetTimelineForm(); }}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#C9A84C] hover:bg-[#E8D5A3] text-[#0D2B45] rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Ajouter
          </button>
        </div>

        <div className="max-h-[450px] overflow-y-auto space-y-2 pr-2">
          {s.timelineList.map((event, idx) => {
            const isSelected = s.selectedTimelineToEdit?.id === event.id;
            return (
              <div key={event.id}
                className={`group flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${isSelected ? (t === 'light' ? 'bg-indigo-50 border-[#1ABB9C]' : 'bg-[#1A4A6B] border-[#C9A84C]') : (t === 'light' ? 'bg-slate-50 border-gray-200 hover:border-[#1ABB9C]/50' : 'bg-[#0d2134]/90 border-white/5 hover:border-[#C9A84C]/50')}`}
                onClick={() => { s.setSelectedTimelineToEdit(event); s.setIsCreatingTimeline(false); }}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[#C9A84C] font-mono text-xs font-bold">{event.year}</span>
                    <h4 className={`font-heading text-xs font-semibold uppercase ${t === 'light' ? 'text-slate-900' : 'text-white'}`}>{event.title}</h4>
                  </div>
                  <p className="text-[9px] text-gray-500 font-sans mt-1 truncate">{event.description}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={(e) => { e.stopPropagation(); s.setSelectedTimelineToEdit(event); s.setIsCreatingTimeline(false); }}
                    className="p-1.5 rounded hover:bg-[#C9A84C]/20 text-gray-400 hover:text-[#C9A84C] transition-colors cursor-pointer" title="Modifier">
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); s.handleDeleteTimeline(event.id); }}
                    className="p-1.5 rounded hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-colors cursor-pointer" title="Supprimer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ─── Right: Create / Edit Form ─── */}
      <div className={`lg:col-span-12 xl:col-span-7 p-6 rounded-xl border space-y-4 ${cardCls}`}>
        {s.isCreatingTimeline ? (
          <>
            <div className={`border-b pb-2 flex items-center justify-between ${t === 'light' ? 'border-gray-150' : 'border-white/5'}`}>
              <h4 className={`font-heading text-sm uppercase font-semibold ${t === 'light' ? 'text-slate-800' : 'text-white'}`}>Ajouter un événement</h4>
              <button onClick={() => { s.setIsCreatingTimeline(false); s.resetTimelineForm(); }}
                className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={s.handleCreateTimeline} className="space-y-4 text-xs font-sans">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className={labelCls}>Année *</label>
                  <input type="text" value={s.timelineFormYear} onChange={e => s.setTimelineFormYear(e.target.value)} className={inputCls} placeholder="Ex: 2024" required />
                </div>
                <div className="md:col-span-2">
                  <label className={labelCls}>Titre *</label>
                  <input type="text" value={s.timelineFormTitle} onChange={e => s.setTimelineFormTitle(e.target.value)} className={inputCls} placeholder="Ex: Ouverture du hub Abidjan" required />
                </div>
              </div>
              <div>
                <label className={labelCls}>Description</label>
                <textarea rows={4} value={s.timelineFormDescription} onChange={e => s.setTimelineFormDescription(e.target.value)}
                  className={`${inputCls} resize-none`} placeholder="Décrivez l'événement marquant..." />
              </div>
              <div>
                <label className={labelCls}>Image</label>
                <DropZone
                  id="tl-create-image-upload"
                  fileUrl={s.timelineFormImage}
                  isUploading={s.isUploading}
                  uploadProgress={s.uploadProgress}
                  isSupabaseFile={isSupabaseImage(s.timelineFormImage)}
                  themeMode={t}
                  variant="full"
                  emptyLabel="Glissez une image illustrative"
                  acceptedFormats="PNG, JPEG, WebP"
                  onFile={(f) => s.uploadImageToSupabase(f, (url) => s.setTimelineFormImage(url), 'timeline', 'timeline_')}
                  onDelete={() => { s.deleteSupabaseImage(s.timelineFormImage); s.setTimelineFormImage(''); }}
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-grow py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer hover:shadow-lg hover:from-emerald-600 hover:to-emerald-700">
                  <Plus className="w-3.5 h-3.5 inline mr-1 -mt-0.5" /> Ajouter à la ligne de vie
                </button>
                <button type="button" onClick={() => { s.setIsCreatingTimeline(false); s.resetTimelineForm(); }}
                  className={`px-4 py-3 rounded uppercase font-mono text-xs cursor-pointer ${t === 'light' ? 'bg-gray-100 text-slate-700' : 'bg-[#0d2134] text-gray-400 hover:text-red-400'}`}>Annuler</button>
              </div>
            </form>
          </>
        ) : s.selectedTimelineToEdit ? (
          <>
            <div className={`border-b pb-2 flex items-center justify-between ${t === 'light' ? 'border-gray-150' : 'border-white/5'}`}>
              <h4 className={`font-heading text-sm uppercase font-semibold ${t === 'light' ? 'text-slate-800' : 'text-white'}`}>Modifier : {s.selectedTimelineToEdit.title}</h4>
              <button onClick={() => s.setSelectedTimelineToEdit(null)}
                className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={s.handleSaveTimelineEdits} className="space-y-4 text-xs font-sans">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className={labelCls}>Année</label>
                  <input type="text" value={s.selectedTimelineToEdit.year} onChange={e => s.setSelectedTimelineToEdit({ ...(s.selectedTimelineToEdit as TimelineEvent), year: e.target.value })}
                    className={inputCls} />
                </div>
                <div className="md:col-span-2">
                  <label className={labelCls}>Titre</label>
                  <input type="text" value={s.selectedTimelineToEdit.title} onChange={e => s.setSelectedTimelineToEdit({ ...(s.selectedTimelineToEdit as TimelineEvent), title: e.target.value })}
                    className={inputCls} />
                </div>
              </div>
              <div>
                <label className={labelCls}>Description</label>
                <textarea rows={4} value={s.selectedTimelineToEdit.description} onChange={e => s.setSelectedTimelineToEdit({ ...(s.selectedTimelineToEdit as TimelineEvent), description: e.target.value })}
                  className={`${inputCls} resize-none`} />
              </div>
              <div>
                <label className={labelCls}>Image</label>
                <DropZone
                  id="tl-edit-image-upload"
                  fileUrl={s.selectedTimelineToEdit.image}
                  isUploading={s.isUploading}
                  uploadProgress={s.uploadProgress}
                  isSupabaseFile={isSupabaseImage(s.selectedTimelineToEdit.image || '')}
                  themeMode={t}
                  variant="full"
                  emptyLabel="Glissez une image illustrative"
                  acceptedFormats="PNG, JPEG, WebP"
                  onFile={(f) => s.uploadImageToSupabase(f, (url) => s.setSelectedTimelineToEdit({ ...(s.selectedTimelineToEdit as TimelineEvent), image: url }), 'timeline', 'timeline_')}
                  onDelete={() => {
                    const img = (s.selectedTimelineToEdit as TimelineEvent).image;
                    if (img) { s.deleteSupabaseImage(img); s.setSelectedTimelineToEdit({ ...(s.selectedTimelineToEdit as TimelineEvent), image: undefined }); }
                  }}
                />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="flex-grow py-3 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer hover:shadow-lg">Enregistrer 📅</button>
                <button type="button" onClick={() => s.setSelectedTimelineToEdit(null)}
                  className={`px-4 py-3 rounded uppercase font-mono text-xs cursor-pointer ${t === 'light' ? 'bg-gray-100 text-slate-700' : 'bg-[#0d2134] text-gray-400 hover:text-red-400'}`}>Annuler</button>
              </div>
            </form>
          </>
        ) : (
          <div className={`text-center py-16 font-mono text-xs ${t === 'light' ? 'text-slate-500' : 'text-gray-500'}`}>
            <p className="text-lg mb-2">📅</p>
            <p>Sélectionnez un événement pour le modifier</p>
            <p className="mt-1">ou cliquez sur <strong>« Ajouter »</strong> pour créer une nouvelle étape dans la ligne de vie.</p>
          </div>
        )}
      </div>
    </div>
  );
}
