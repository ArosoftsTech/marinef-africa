import { Edit, Trash2, Plus, X, Quote } from 'lucide-react';
import DropZone from '../ui/DropZone';
import { isSupabaseImage } from '../../lib/upload';
import type { AdminState } from './useAdminState';

const STATUS_OPTIONS: { value: 'draft' | 'published' | 'archived'; label: string }[] = [
  { value: 'draft', label: 'Brouillon' },
  { value: 'published', label: 'Publié' },
  { value: 'archived', label: 'Archivé' },
];

export default function AdminTabTestimonials({ s }: { s: AdminState }) {
  const t = s.themeMode;
  const inputCls = `w-full border rounded py-2 px-2.5 outline-none text-xs ${t === 'light' ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-gray-300 border-white/10'}`;
  const labelCls = `block text-[10px] font-mono uppercase mb-1 font-semibold ${t === 'light' ? 'text-slate-600' : 'text-gray-400'}`;
  const cardCls = `${t === 'light' ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/20 border-white/5'}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-in duration-300" id="testimonials-editor">
      {/* ─── Left: Testimonials List ─── */}
      <div className={`lg:col-span-12 xl:col-span-5 p-6 rounded-xl border space-y-4 ${cardCls}`}>
        <div className={`border-b pb-2 flex items-center justify-between ${t === 'light' ? 'border-gray-150' : 'border-white/5'}`}>
          <div>
            <h4 className={`font-heading text-sm uppercase font-semibold ${t === 'light' ? 'text-indigo-900' : 'text-[#C9A84C]'}`}>Témoignages</h4>
            <p className={`text-[10px] font-mono ${t === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>{s.testimonialsList.length} témoignages · Gérer, ajouter ou supprimer</p>
          </div>
          <button onClick={() => { s.setSelectedTestimonialToEdit(null); s.setIsCreatingTestimonial(true); s.resetTestimonialForm(); }}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#C9A84C] hover:bg-[#E8D5A3] text-[#0D2B45] rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Ajouter
          </button>
        </div>

        <div className="max-h-[450px] overflow-y-auto space-y-2 pr-2">
          {s.testimonialsList.map((tm) => {
            const isSelected = s.selectedTestimonialToEdit?.id === tm.id;
            return (
              <div key={tm.id}
                className={`group flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${isSelected ? (t === 'light' ? 'bg-indigo-50 border-[#1ABB9C]' : 'bg-[#1A4A6B] border-[#C9A84C]') : (t === 'light' ? 'bg-slate-50 border-gray-200 hover:border-[#1ABB9C]/50' : 'bg-[#0d2134]/90 border-white/5 hover:border-[#C9A84C]/50')}`}
                onClick={() => s.startEditTestimonial(tm)}>
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  {tm.photo_url ? (
                    <img src={tm.photo_url} alt={tm.name} className="w-9 h-9 rounded-full object-cover shrink-0 border border-[#C9A84C]/30" />
                  ) : (
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${t === 'light' ? 'bg-white border border-gray-200' : 'bg-[#0D2B45] border border-white/10'}`}>
                      <Quote className="w-4 h-4 text-[#C9A84C]" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className={`font-heading text-xs font-semibold uppercase truncate ${t === 'light' ? 'text-slate-900' : 'text-white'}`}>{tm.name}</h4>
                      {tm.status !== 'published' && (
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono uppercase font-bold shrink-0 ${tm.status === 'draft' ? 'bg-amber-500/20 text-amber-500' : 'bg-gray-500/20 text-gray-400'}`}>
                          {tm.status === 'draft' ? 'Brouillon' : 'Archivé'}
                        </span>
                      )}
                    </div>
                    <p className="text-[9px] text-gray-500 font-sans mt-1 truncate">{tm.role} · « {tm.quote_fr} »</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={(e) => { e.stopPropagation(); s.startEditTestimonial(tm); }}
                    className="p-1.5 rounded hover:bg-[#C9A84C]/20 text-gray-400 hover:text-[#C9A84C] transition-colors cursor-pointer" title="Modifier">
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); s.handleDeleteTestimonial(tm.id); }}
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
        {s.isCreatingTestimonial ? (
          <>
            <div className={`border-b pb-2 flex items-center justify-between ${t === 'light' ? 'border-gray-150' : 'border-white/5'}`}>
              <h4 className={`font-heading text-sm uppercase font-semibold ${t === 'light' ? 'text-slate-800' : 'text-white'}`}>Ajouter un témoignage</h4>
              <button onClick={() => { s.setIsCreatingTestimonial(false); s.resetTestimonialForm(); }}
                className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={s.handleCreateTestimonial} className="space-y-4 text-xs font-sans">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className={labelCls}>Nom *</label>
                  <input type="text" value={s.testimonialFormName} onChange={e => s.setTestimonialFormName(e.target.value)} className={inputCls} placeholder="Ex: Awa Sangaré" required />
                </div>
                <div className="md:col-span-2">
                  <label className={labelCls}>Rôle / Fonction</label>
                  <input type="text" value={s.testimonialFormRole} onChange={e => s.setTestimonialFormRole(e.target.value)} className={inputCls} placeholder="Ex: Présidente Co-op Maraîchère d'Anono" />
                </div>
              </div>
              <div>
                <label className={labelCls}>Citation (FR) *</label>
                <textarea rows={4} value={s.testimonialFormQuoteFr} onChange={e => s.setTestimonialFormQuoteFr(e.target.value)}
                  className={`${inputCls} resize-none`} placeholder="Le témoignage en français..." required />
              </div>
              <div>
                <label className={labelCls}>Quote (EN)</label>
                <textarea rows={4} value={s.testimonialFormQuoteEn} onChange={e => s.setTestimonialFormQuoteEn(e.target.value)}
                  className={`${inputCls} resize-none`} placeholder="The testimonial in English..." />
              </div>
              <div>
                <label className={labelCls}>Photo</label>
                <DropZone
                  id="tm-create-photo-upload"
                  fileUrl={s.testimonialFormPhoto}
                  isUploading={s.isUploading}
                  uploadProgress={s.uploadProgress}
                  isSupabaseFile={isSupabaseImage(s.testimonialFormPhoto)}
                  themeMode={t}
                  variant="full"
                  emptyLabel="Glissez une photo du bénéficiaire"
                  acceptedFormats="PNG, JPEG, WebP"
                  onFile={(f) => s.uploadImageToSupabase(f, (url) => s.setTestimonialFormPhoto(url), 'testimonials', 'testimonial_')}
                  onDelete={() => { s.deleteSupabaseImage(s.testimonialFormPhoto); s.setTestimonialFormPhoto(''); }}
                />
              </div>
              <div>
                <label className={labelCls}>Statut</label>
                <select value={s.testimonialFormStatus} onChange={e => s.setTestimonialFormStatus(e.target.value as typeof s.testimonialFormStatus)} className={inputCls}>
                  {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-grow py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer hover:shadow-lg hover:from-emerald-600 hover:to-emerald-700">
                  <Plus className="w-3.5 h-3.5 inline mr-1 -mt-0.5" /> Ajouter le témoignage
                </button>
                <button type="button" onClick={() => { s.setIsCreatingTestimonial(false); s.resetTestimonialForm(); }}
                  className={`px-4 py-3 rounded uppercase font-mono text-xs cursor-pointer ${t === 'light' ? 'bg-gray-100 text-slate-700' : 'bg-[#0d2134] text-gray-400 hover:text-red-400'}`}>Annuler</button>
              </div>
            </form>
          </>
        ) : s.selectedTestimonialToEdit ? (
          <>
            <div className={`border-b pb-2 flex items-center justify-between ${t === 'light' ? 'border-gray-150' : 'border-white/5'}`}>
              <h4 className={`font-heading text-sm uppercase font-semibold ${t === 'light' ? 'text-slate-800' : 'text-white'}`}>Modifier : {s.selectedTestimonialToEdit.name}</h4>
              <button onClick={() => s.setSelectedTestimonialToEdit(null)}
                className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={s.handleSaveTestimonialEdits} className="space-y-4 text-xs font-sans">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className={labelCls}>Nom</label>
                  <input type="text" value={s.testimonialFormName} onChange={e => s.setTestimonialFormName(e.target.value)} className={inputCls} />
                </div>
                <div className="md:col-span-2">
                  <label className={labelCls}>Rôle / Fonction</label>
                  <input type="text" value={s.testimonialFormRole} onChange={e => s.setTestimonialFormRole(e.target.value)} className={inputCls} />
                </div>
              </div>
              <div>
                <label className={labelCls}>Citation (FR)</label>
                <textarea rows={4} value={s.testimonialFormQuoteFr} onChange={e => s.setTestimonialFormQuoteFr(e.target.value)}
                  className={`${inputCls} resize-none`} />
              </div>
              <div>
                <label className={labelCls}>Quote (EN)</label>
                <textarea rows={4} value={s.testimonialFormQuoteEn} onChange={e => s.setTestimonialFormQuoteEn(e.target.value)}
                  className={`${inputCls} resize-none`} />
              </div>
              <div>
                <label className={labelCls}>Photo</label>
                <DropZone
                  id="tm-edit-photo-upload"
                  fileUrl={s.testimonialFormPhoto}
                  isUploading={s.isUploading}
                  uploadProgress={s.uploadProgress}
                  isSupabaseFile={isSupabaseImage(s.testimonialFormPhoto)}
                  themeMode={t}
                  variant="full"
                  emptyLabel="Glissez une photo du bénéficiaire"
                  acceptedFormats="PNG, JPEG, WebP"
                  onFile={(f) => s.uploadImageToSupabase(f, (url) => s.setTestimonialFormPhoto(url), 'testimonials', 'testimonial_')}
                  onDelete={() => { s.deleteSupabaseImage(s.testimonialFormPhoto); s.setTestimonialFormPhoto(''); }}
                />
              </div>
              <div>
                <label className={labelCls}>Statut</label>
                <select value={s.testimonialFormStatus} onChange={e => s.setTestimonialFormStatus(e.target.value as typeof s.testimonialFormStatus)} className={inputCls}>
                  {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="flex-grow py-3 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer hover:shadow-lg">Enregistrer</button>
                <button type="button" onClick={() => s.setSelectedTestimonialToEdit(null)}
                  className={`px-4 py-3 rounded uppercase font-mono text-xs cursor-pointer ${t === 'light' ? 'bg-gray-100 text-slate-700' : 'bg-[#0d2134] text-gray-400 hover:text-red-400'}`}>Annuler</button>
              </div>
            </form>
          </>
        ) : (
          <div className={`text-center py-16 font-mono text-xs ${t === 'light' ? 'text-slate-500' : 'text-gray-500'}`}>
            <p className="text-lg mb-2">💬</p>
            <p>Sélectionnez un témoignage pour le modifier</p>
            <p className="mt-1">ou cliquez sur <strong>« Ajouter »</strong> pour créer un nouveau témoignage.</p>
          </div>
        )}
      </div>
    </div>
  );
}
