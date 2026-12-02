import { Plus, Edit, Trash2, Upload, Loader2, Image, Layers, Eye, AlignLeft, BarChart3 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { SafeChartContainer } from '../SafeChartContainer';
import { isSupabaseImage } from '../../lib/upload';
import type { AdminState } from './useAdminState';
import DropZone from '../ui/DropZone';

export default function AdminTabSlides({ s }: { s: AdminState }) {
  const t = s.themeMode;
  const isLight = t === 'light';
  const cardBg = isLight ? 'bg-white' : 'bg-[#1A4A6B]/20';
  const mutedText = isLight ? 'text-gray-500' : 'text-gray-400';
  const gridColor = isLight ? '#f0f0f0' : '#2A3F54';

  const createDropZone = (imageUrl: string, onDropUrl: (url: string) => void, onClear: () => void) => (
    <DropZone
      id=""
      fileUrl={imageUrl}
      isUploading={s.isUploading}
      uploadProgress={s.slideUploadProgress}
      isSupabaseFile={isSupabaseImage(imageUrl)}
      themeMode={t}
      variant="full"
      emptyLabel="Glissez une image ici"
      onFile={(f) => s.uploadImageToSupabase(f, onDropUrl, 'slides', 'slide_')}
      onClear={onClear}
      onDelete={() => { if (imageUrl) s.deleteSupabaseImage(imageUrl); onClear(); }}
    />
  );

  // --- Chart data ---
  const slidesChartData = s.heroSlides.map((slide, i) => ({
    name: `#${i + 1}`,
    title: slide.title.length > 25 ? slide.title.slice(0, 25) + '…' : slide.title,
    Ordre: s.heroSlides.length - i, // Inverted for visual hierarchy
  }));

  const totalSlides = s.heroSlides.length;
  const hasDescriptions = s.heroSlides.filter(sl => sl.description?.trim()).length;
  const hasButtons = s.heroSlides.filter(sl => sl.primaryBtnText?.trim()).length;

  return (
    <div className="space-y-8 animate-in duration-300" id="hero-slideshow-manager">
      <div className={`p-6 rounded-xl border space-y-2 ${isLight ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#2A3F54]/40 border-white/5'}`}>
        <h4 className={`font-heading text-sm uppercase font-semibold flex items-center gap-2 ${isLight ? 'text-indigo-950' : 'text-[#C9A84C]'}`}><span className="text-lg">🖼️</span>Carrousel d'Images Hero & Messageries Principales</h4>
        <p className={`text-xs ${isLight ? 'text-slate-600' : 'text-gray-300'}`}>Administrez les images de fond du carrousel de la page d'accueil.</p>
      </div>

      {/* --- KPI Row --- */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className={`${cardBg} p-4 rounded-xl border ${isLight ? 'border-gray-200' : 'border-white/5'} flex items-center gap-4`}>
          <div className="p-3 rounded-lg bg-[#C9A84C]/10 text-[#C9A84C]"><Image className="w-5 h-5" /></div>
          <div><p className={`text-[9px] font-mono uppercase ${mutedText}`}>Total Slides</p><p className="text-xl font-bold">{totalSlides}</p></div>
        </div>
        <div className={`${cardBg} p-4 rounded-xl border ${isLight ? 'border-gray-200' : 'border-white/5'} flex items-center gap-4`}>
          <div className="p-3 rounded-lg bg-[#1ABB9C]/10 text-[#1ABB9C]"><Eye className="w-5 h-5" /></div>
          <div><p className={`text-[9px] font-mono uppercase ${mutedText}`}>Avec Description</p><p className="text-xl font-bold">{hasDescriptions}</p></div>
        </div>
        <div className={`${cardBg} p-4 rounded-xl border ${isLight ? 'border-gray-200' : 'border-white/5'} flex items-center gap-4`}>
          <div className="p-3 rounded-lg bg-violet-500/10 text-violet-500"><Layers className="w-5 h-5" /></div>
          <div><p className={`text-[9px] font-mono uppercase ${mutedText}`}>Avec Bouton</p><p className="text-xl font-bold">{hasButtons}</p></div>
        </div>
        <div className={`${cardBg} p-4 rounded-xl border ${isLight ? 'border-gray-200' : 'border-white/5'} flex items-center gap-4`}>
          <div className="p-3 rounded-lg bg-amber-500/10 text-amber-500"><AlignLeft className="w-5 h-5" /></div>
          <div><p className={`text-[9px] font-mono uppercase ${mutedText}`}>Position Max</p><p className="text-xl font-bold">#{totalSlides}</p></div>
        </div>
      </div>

      {/* --- Chart --- */}
      {slidesChartData.length > 0 && (
        <div className={`${cardBg} p-5 rounded-xl border ${isLight ? 'border-gray-200 shadow-sm' : 'border-white/5'}`}>
          <h4 className={`font-heading text-[10px] font-bold uppercase tracking-wider mb-4 flex items-center gap-2 ${isLight ? 'text-slate-700' : 'text-[#C9A84C]'}`}>
            <BarChart3 className="w-4 h-4 text-[#C9A84C]" /> Ordre d'Affichage des Slides
          </h4>
          <SafeChartContainer className="h-48 min-h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={slidesChartData} layout="vertical" margin={{ top: 5, right: 10, left: 30, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis type="number" tick={{ fontSize: 11 }} domain={[0, totalSlides]} hide />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={40} />
                <Tooltip formatter={(value: any, name: any, props: any) => [`Position #${(totalSlides - value) + 1}: ${props.payload.title}`, 'Slide']} />
                <Bar dataKey="Ordre" radius={[0, 4, 4, 0]} fill="#C9A84C" />
              </BarChart>
            </ResponsiveContainer>
          </SafeChartContainer>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className={`lg:col-span-12 xl:col-span-6 p-6 rounded-xl border space-y-4 ${isLight ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/20 border-white/5'}`}>
          <div className={`flex justify-between items-center border-b pb-2 ${isLight ? 'border-gray-150' : 'border-white/5'}`}>
            <h4 className={`font-heading text-xs font-bold uppercase tracking-wider ${isLight ? 'text-indigo-900' : 'text-[#C9A84C]'}`}>Diapositives Actives ({s.heroSlides.length})</h4>
            <button onClick={() => { s.setIsCreatingSlide(true); s.setSelectedSlideToEdit(null); }}
              className="py-1 px-2.5 bg-[#1ABB9C] text-[#0D2B45] hover:bg-emerald-400 font-mono text-[9px] uppercase font-bold rounded cursor-pointer flex items-center gap-1">
              <Plus className="w-3 h-3" /> Nouveau Slide</button>
          </div>
          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-1">
            {s.heroSlides.map((slide, index) => (
              <div key={slide.id} className={`p-4 border rounded-xl flex items-start gap-4 justify-between ${isLight ? 'bg-slate-50 border-gray-200' : 'bg-[#0d2134]/90 border-white/5'}`}>
                <div className="w-20 h-14 rounded-lg bg-black/40 overflow-hidden shrink-0 border border-white/10">
                  <img src={slide.imageUrl} alt={slide.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" /></div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-[9px] px-1.5 py-0.5 bg-[#C9A84C]/10 text-[#C9A84C] rounded border border-[#C9A84C]/20 uppercase">Position #{index + 1}</span>
                    <span className={`text-[9px] font-mono italic truncate max-w-[120px] ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>{slide.subtitle}</span></div>
                  <h5 className={`font-heading text-xs font-semibold truncate uppercase ${isLight ? 'text-slate-900' : 'text-white'}`}>{slide.title}</h5>
                  <p className={`text-[10px] truncate mt-1 ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>"{slide.description}"</p>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <button onClick={() => { s.setSelectedSlideToEdit(slide); s.setIsCreatingSlide(false); }} className="text-[#1ABB9C] hover:text-emerald-400 p-1 cursor-pointer"><Edit className="w-3.5 h-3.5" /></button>
                  <button onClick={() => s.handleDeleteSlide(slide.id)} className="text-rose-400 hover:text-rose-300 p-1 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className={`lg:col-span-12 xl:col-span-6 p-6 rounded-xl border space-y-4 ${isLight ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/25 border-white/5'}`}>
          {s.selectedSlideToEdit ? (
            <form onSubmit={s.handleSaveSlideEdits} className="space-y-4 text-xs font-sans">
              <h4 className={`font-heading text-xs font-bold uppercase flex items-center gap-2 border-b pb-2 mb-4 ${isLight ? 'border-gray-150 text-slate-800' : 'border-white/5 text-white'}`}><Edit className="w-4 h-4 text-[#1ABB9C]" />Édition : "{s.selectedSlideToEdit.title}"</h4>
              {/* Image URL + Upload depuis le disque (édition) */}
              <div><label className={`block text-[10px] font-mono uppercase mb-1 font-bold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>Image URL *</label>
                <div className="flex items-center gap-2">
                  <input type="text" required value={s.selectedSlideToEdit.imageUrl || ''} onChange={e => s.setSelectedSlideToEdit({ ...s.selectedSlideToEdit!, imageUrl: e.target.value })}
                    className={`flex-1 border rounded py-2 px-2.5 outline-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-white border-white/10'}`} />
                  <input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" id="edit-slide-upload" className="hidden"
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) s.uploadImageToSupabase(file, (url) => s.setSelectedSlideToEdit({ ...s.selectedSlideToEdit!, imageUrl: url }), 'slides', 'slide_');
                    }} />
                  <label htmlFor="edit-slide-upload"
                    className={`flex items-center gap-1.5 px-3 py-2 rounded cursor-pointer text-[10px] font-mono font-bold uppercase tracking-wider transition-all border shrink-0 ${s.isUploading ? 'opacity-50 pointer-events-none' : ''} ${isLight ? 'border-gray-300 text-slate-600 hover:bg-gray-100' : 'border-white/20 text-gray-300 hover:bg-white/5'}`}>
                    {s.isUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                    {s.isUploading ? `${s.slideUploadProgress}%` : 'Upload'}
                  </label>
                </div>
                {createDropZone(
                  s.selectedSlideToEdit.imageUrl || '',
                  (url) => s.setSelectedSlideToEdit({ ...s.selectedSlideToEdit!, imageUrl: url }),
                  () => s.setSelectedSlideToEdit({ ...s.selectedSlideToEdit!, imageUrl: '' })
                )}
              </div>
              {[{ label: 'Titre Display *', key: 'title', req: true }, { label: 'Baseline / Subtitle *', key: 'subtitle', req: true }].map(f => (
                <div key={f.key}><label className={`block text-[10px] font-mono uppercase mb-1 font-bold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>{f.label}</label>
                  <input type="text" required={f.req} value={(s.selectedSlideToEdit as any)[f.key] || ''} onChange={e => s.setSelectedSlideToEdit({ ...s.selectedSlideToEdit!, [f.key]: e.target.value })}
                    className={`w-full border rounded py-2 px-2.5 outline-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-white border-white/10'}`} /></div>
              ))}
              <div><label className={`block text-[10px] font-mono uppercase mb-1 font-bold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>Description</label>
                <textarea rows={2} value={s.selectedSlideToEdit.description || ''} onChange={e => s.setSelectedSlideToEdit({ ...s.selectedSlideToEdit!, description: e.target.value })}
                  className={`w-full border rounded py-2 px-2.5 outline-none resize-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-white border-white/10'}`} /></div>
              <div className="grid grid-cols-2 gap-3">
                {[{ label: 'Bouton Primaire', key: 'primaryBtnText' }, { label: 'Bouton Secondaire', key: 'secondaryBtnText' }].map(f => (
                  <div key={f.key}><label className={`block text-[10px] font-mono uppercase mb-1 font-bold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>{f.label}</label>
                    <input type="text" value={(s.selectedSlideToEdit as any)[f.key] || ''} onChange={e => s.setSelectedSlideToEdit({ ...s.selectedSlideToEdit!, [f.key]: e.target.value })}
                      className={`w-full border rounded py-2 px-2.5 outline-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-white border-white/10'}`} /></div>
                ))}
              </div>
              <div className="flex gap-2"><button type="submit" className="flex-grow py-2.5 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer hover:shadow-lg">Enregistrer ⚡</button>
                <button type="button" onClick={() => s.setSelectedSlideToEdit(null)}
                  className={`px-4 py-2.5 rounded uppercase font-mono text-xs ${isLight ? 'bg-gray-100 text-slate-700' : 'bg-[#0d2134] text-white border border-white/10 hover:text-red-400'}`}>Annuler</button></div>
            </form>
          ) : s.isCreatingSlide ? (
            <form onSubmit={s.handleCreateSlide} className="space-y-4 text-xs font-sans">
              <h4 className={`font-heading text-xs font-bold uppercase flex items-center gap-2 border-b pb-2 mb-4 ${isLight ? 'border-gray-150 text-slate-800' : 'border-white/5 text-white'}`}><Plus className="w-4 h-4 text-[#1ABB9C]" />Créer une Nouvelle Diapositive</h4>
              {/* Image URL avec upload depuis le disque */}
              <div><label className={`block text-[10px] font-mono uppercase mb-1 font-bold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>Image URL de Fond *</label>
                <div className="flex items-center gap-2">
                  <input type="text" required placeholder="https://images.unsplash.com/..." value={s.slideImageUrl} onChange={e => s.setSlideImageUrl(e.target.value)}
                    className={`flex-1 border rounded py-2 px-2.5 outline-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-gray-100 border-white/10'}`} />
                  <input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" id="create-slide-upload" className="hidden"
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) s.uploadImageToSupabase(file, (url) => s.setSlideImageUrl(url), 'slides', 'slide_');
                    }} />
                  <label htmlFor="create-slide-upload"
                    className={`flex items-center gap-1.5 px-3 py-2 rounded cursor-pointer text-[10px] font-mono font-bold uppercase tracking-wider transition-all border shrink-0 ${s.isUploading ? 'opacity-50 pointer-events-none' : ''} ${isLight ? 'border-gray-300 text-slate-600 hover:bg-gray-100' : 'border-white/20 text-gray-300 hover:bg-white/5'}`}>
                    {s.isUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                    {s.isUploading ? `${s.slideUploadProgress}%` : 'Upload'}
                  </label>
                </div>
                {createDropZone(
                  s.slideImageUrl,
                  (url) => s.setSlideImageUrl(url),
                  () => s.setSlideImageUrl('')
                )}
              </div>
              {[{ label: 'Titre Display Hero *', key: 'title', val: s.slideTitle, set: s.setSlideTitle, ph: 'Ex: Solidarité Alimentaire Africa', req: true },
                { label: 'Localisation / Sous-titre', key: 'sub', val: s.slideSubtitle, set: s.setSlideSubtitle, ph: 'Ex: Bouaké, Côte d\'Ivoire', req: false }].map(f => (
                <div key={f.key}><label className={`block text-[10px] font-mono uppercase mb-1 font-bold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>{f.label}</label>
                  <input type="text" required={f.req} placeholder={f.ph} value={f.val} onChange={e => f.set(e.target.value)}
                    className={`w-full border rounded py-2 px-2.5 outline-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-gray-100 border-white/10'}`} /></div>
              ))}
              <div><label className={`block text-[10px] font-mono uppercase mb-1 font-bold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>Description</label>
                <textarea rows={2} placeholder="Message philosophique..." value={s.slideDescription} onChange={e => s.setSlideDescription(e.target.value)}
                  className={`w-full border rounded py-2 px-2.5 outline-none resize-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-white border-white/10'}`} /></div>
              <div className="grid grid-cols-2 gap-3">
                {[{ label: 'Label Bouton Primaire', val: s.slidePrimaryBtn, set: s.setSlidePrimaryBtn }, { label: 'Label Bouton Secondaire', val: s.slideSecondaryBtn, set: s.setSlideSecondaryBtn }].map(f => (
                  <div key={f.label}><label className={`block text-[10px] font-mono uppercase mb-1 font-bold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>{f.label}</label>
                    <input type="text" value={f.val} onChange={e => f.set(e.target.value)}
                      className={`w-full border rounded py-2 px-2.5 outline-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-white border-white/10'}`} /></div>
                ))}
              </div>
              <div className="flex gap-2"><button type="submit" className="flex-grow py-2.5 bg-[#C9A84C] text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer hover:shadow-lg">Créer et Publier ⚡</button>
                <button type="button" onClick={() => s.setIsCreatingSlide(false)}
                  className={`px-4 py-2.5 rounded uppercase font-mono text-xs ${isLight ? 'bg-gray-100 text-slate-700' : 'bg-[#0d2134] text-white border border-white/10 hover:text-red-400'}`}>Annuler</button></div>
            </form>
          ) : <div className={`text-center py-20 font-mono text-xs space-y-3 ${isLight ? 'text-slate-500' : 'text-gray-400'}`}><p>💡 Conseil Éditorial :</p>
            <p className="max-w-xs mx-auto leading-relaxed text-[11px]">Sélectionnez une diapositive à gauche pour la modifier, ou cliquez sur "Nouveau Slide" pour en créer une.</p></div>}
        </div>
      </div>
    </div>
  );
}
