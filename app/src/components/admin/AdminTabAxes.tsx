import { Edit, Trash2, Plus, X, Shield, HeartPulse, GraduationCap, TrendingUp, Leaf } from 'lucide-react';
import type { AdminState } from './useAdminState';

/** Icônes autorisées pour les axes (mêmes noms que la table mission_axes.icon) */
const AXE_ICONS: Record<string, React.ElementType> = {
  Shield,
  HeartPulse,
  GraduationCap,
  TrendingUp,
  Leaf,
};

const AXE_CATEGORIES: { value: string; label: string }[] = [
  { value: 'hebergement', label: 'Héberger' },
  { value: 'soigner', label: 'Soigner' },
  { value: 'instruire', label: 'Instruire' },
  { value: 'entreprendre', label: 'Entreprendre' },
  { value: 'preserver', label: 'Préserver' },
];

const STATUS_OPTIONS: { value: 'draft' | 'published' | 'archived'; label: string }[] = [
  { value: 'draft', label: 'Brouillon' },
  { value: 'published', label: 'Publié' },
  { value: 'archived', label: 'Archivé' },
];

export default function AdminTabAxes({ s }: { s: AdminState }) {
  const t = s.themeMode;
  const inputCls = `w-full border rounded py-2 px-2.5 outline-none text-xs ${t === 'light' ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-gray-300 border-white/10'}`;
  const labelCls = `block text-[10px] font-mono uppercase mb-1 font-semibold ${t === 'light' ? 'text-slate-600' : 'text-gray-400'}`;
  const cardCls = `${t === 'light' ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/20 border-white/5'}`;

  const renderIcon = (iconName: string) => {
    const Icon = AXE_ICONS[iconName] || Shield;
    return <Icon className="w-4 h-4 text-[#C9A84C]" />;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-in duration-300" id="axes-editor">
      {/* ─── Left: Axes List ─── */}
      <div className={`lg:col-span-12 xl:col-span-5 p-6 rounded-xl border space-y-4 ${cardCls}`}>
        <div className={`border-b pb-2 flex items-center justify-between ${t === 'light' ? 'border-gray-150' : 'border-white/5'}`}>
          <div>
            <h4 className={`font-heading text-sm uppercase font-semibold ${t === 'light' ? 'text-indigo-900' : 'text-[#C9A84C]'}`}>Axes d'Action</h4>
            <p className={`text-[10px] font-mono ${t === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>{s.axesList.length} axes · Gérer, ajouter ou supprimer</p>
          </div>
          <button onClick={() => { s.setSelectedAxeToEdit(null); s.setIsCreatingAxe(true); s.resetAxeForm(); }}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#C9A84C] hover:bg-[#E8D5A3] text-[#0D2B45] rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Ajouter
          </button>
        </div>

        <div className="max-h-[450px] overflow-y-auto space-y-2 pr-2">
          {s.axesList.map((axe) => {
            const isSelected = s.selectedAxeToEdit?.id === axe.id;
            return (
              <div key={axe.id}
                className={`group flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${isSelected ? (t === 'light' ? 'bg-indigo-50 border-[#1ABB9C]' : 'bg-[#1A4A6B] border-[#C9A84C]') : (t === 'light' ? 'bg-slate-50 border-gray-200 hover:border-[#1ABB9C]/50' : 'bg-[#0d2134]/90 border-white/5 hover:border-[#C9A84C]/50')}`}
                onClick={() => { s.setSelectedAxeToEdit(axe); s.setIsCreatingAxe(false); }}>
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className={`p-2 rounded-lg shrink-0 ${t === 'light' ? 'bg-white border border-gray-200' : 'bg-[#0D2B45] border border-white/10'}`}>
                    {renderIcon(axe.icon)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className={`font-heading text-xs font-semibold uppercase ${t === 'light' ? 'text-slate-900' : 'text-white'}`}>{axe.title_fr}</h4>
                      {axe.status !== 'published' && (
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono uppercase font-bold ${axe.status === 'draft' ? 'bg-amber-500/20 text-amber-500' : 'bg-gray-500/20 text-gray-400'}`}>
                          {axe.status === 'draft' ? 'Brouillon' : 'Archivé'}
                        </span>
                      )}
                    </div>
                    <p className="text-[9px] text-gray-500 font-sans mt-1 truncate">{axe.description_fr}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={(e) => { e.stopPropagation(); s.setSelectedAxeToEdit(axe); s.setIsCreatingAxe(false); }}
                    className="p-1.5 rounded hover:bg-[#C9A84C]/20 text-gray-400 hover:text-[#C9A84C] transition-colors cursor-pointer" title="Modifier">
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); s.handleDeleteAxe(axe.id); }}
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
        {s.isCreatingAxe ? (
          <>
            <div className={`border-b pb-2 flex items-center justify-between ${t === 'light' ? 'border-gray-150' : 'border-white/5'}`}>
              <h4 className={`font-heading text-sm uppercase font-semibold ${t === 'light' ? 'text-slate-800' : 'text-white'}`}>Ajouter un axe d'action</h4>
              <button onClick={() => { s.setIsCreatingAxe(false); s.resetAxeForm(); }}
                className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={s.handleCreateAxe} className="space-y-4 text-xs font-sans">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Catégorie *</label>
                  <select value={s.axeFormCategory} onChange={e => s.setAxeFormCategory(e.target.value as typeof s.axeFormCategory)} className={inputCls}>
                    {AXE_CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Statut</label>
                  <select value={s.axeFormStatus} onChange={e => s.setAxeFormStatus(e.target.value as typeof s.axeFormStatus)} className={inputCls}>
                    {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Titre (FR) *</label>
                  <input type="text" value={s.axeFormTitleFr} onChange={e => s.setAxeFormTitleFr(e.target.value)} className={inputCls} placeholder="Ex: Héberger" required />
                </div>
                <div>
                  <label className={labelCls}>Title (EN)</label>
                  <input type="text" value={s.axeFormTitleEn} onChange={e => s.setAxeFormTitleEn(e.target.value)} className={inputCls} placeholder="Ex: Housing" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Description (FR)</label>
                  <textarea rows={4} value={s.axeFormDescFr} onChange={e => s.setAxeFormDescFr(e.target.value)}
                    className={`${inputCls} resize-none`} placeholder="Décrivez la mission de cet axe..." />
                </div>
                <div>
                  <label className={labelCls}>Description (EN)</label>
                  <textarea rows={4} value={s.axeFormDescEn} onChange={e => s.setAxeFormDescEn(e.target.value)}
                    className={`${inputCls} resize-none`} placeholder="Describe this axis mission..." />
                </div>
              </div>
              <div>
                <label className={labelCls}>Icône</label>
                <div className="flex gap-2 flex-wrap">
                  {Object.entries(AXE_ICONS).map(([name, Icon]) => (
                    <button type="button" key={name} onClick={() => s.setAxeFormIcon(name)}
                      className={`p-2.5 rounded-lg border transition-all cursor-pointer ${s.axeFormIcon === name
                        ? 'bg-[#C9A84C]/20 border-[#C9A84C] text-[#C9A84C]'
                        : (t === 'light' ? 'bg-slate-50 border-gray-200 text-slate-500 hover:border-[#C9A84C]/50' : 'bg-[#0d2134] border-white/10 text-gray-400 hover:border-[#C9A84C]/50')}`}
                      title={name}>
                      <Icon className="w-4 h-4" />
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-grow py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer hover:shadow-lg hover:from-emerald-600 hover:to-emerald-700">
                  <Plus className="w-3.5 h-3.5 inline mr-1 -mt-0.5" /> Ajouter l'axe d'action
                </button>
                <button type="button" onClick={() => { s.setIsCreatingAxe(false); s.resetAxeForm(); }}
                  className={`px-4 py-3 rounded uppercase font-mono text-xs cursor-pointer ${t === 'light' ? 'bg-gray-100 text-slate-700' : 'bg-[#0d2134] text-gray-400 hover:text-red-400'}`}>Annuler</button>
              </div>
            </form>
          </>
        ) : s.selectedAxeToEdit ? (
          <>
            <div className={`border-b pb-2 flex items-center justify-between ${t === 'light' ? 'border-gray-150' : 'border-white/5'}`}>
              <h4 className={`font-heading text-sm uppercase font-semibold ${t === 'light' ? 'text-slate-800' : 'text-white'}`}>Modifier : {s.selectedAxeToEdit.title_fr}</h4>
              <button onClick={() => s.setSelectedAxeToEdit(null)}
                className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={s.handleSaveAxeEdits} className="space-y-4 text-xs font-sans">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Catégorie</label>
                  <select value={s.axeFormCategory} onChange={e => s.setAxeFormCategory(e.target.value as typeof s.axeFormCategory)} className={inputCls}>
                    {AXE_CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Statut</label>
                  <select value={s.axeFormStatus} onChange={e => s.setAxeFormStatus(e.target.value as typeof s.axeFormStatus)} className={inputCls}>
                    {STATUS_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Titre (FR)</label>
                  <input type="text" value={s.axeFormTitleFr} onChange={e => s.setAxeFormTitleFr(e.target.value)} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Title (EN)</label>
                  <input type="text" value={s.axeFormTitleEn} onChange={e => s.setAxeFormTitleEn(e.target.value)} className={inputCls} />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Description (FR)</label>
                  <textarea rows={4} value={s.axeFormDescFr} onChange={e => s.setAxeFormDescFr(e.target.value)}
                    className={`${inputCls} resize-none`} />
                </div>
                <div>
                  <label className={labelCls}>Description (EN)</label>
                  <textarea rows={4} value={s.axeFormDescEn} onChange={e => s.setAxeFormDescEn(e.target.value)}
                    className={`${inputCls} resize-none`} />
                </div>
              </div>
              <div>
                <label className={labelCls}>Icône</label>
                <div className="flex gap-2 flex-wrap">
                  {Object.entries(AXE_ICONS).map(([name, Icon]) => (
                    <button type="button" key={name} onClick={() => s.setAxeFormIcon(name)}
                      className={`p-2.5 rounded-lg border transition-all cursor-pointer ${s.axeFormIcon === name
                        ? 'bg-[#C9A84C]/20 border-[#C9A84C] text-[#C9A84C]'
                        : (t === 'light' ? 'bg-slate-50 border-gray-200 text-slate-500 hover:border-[#C9A84C]/50' : 'bg-[#0d2134] border-white/10 text-gray-400 hover:border-[#C9A84C]/50')}`}
                      title={name}>
                      <Icon className="w-4 h-4" />
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="flex-grow py-3 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer hover:shadow-lg">Enregistrer</button>
                <button type="button" onClick={() => s.setSelectedAxeToEdit(null)}
                  className={`px-4 py-3 rounded uppercase font-mono text-xs cursor-pointer ${t === 'light' ? 'bg-gray-100 text-slate-700' : 'bg-[#0d2134] text-gray-400 hover:text-red-400'}`}>Annuler</button>
              </div>
            </form>
          </>
        ) : (
          <div className={`text-center py-16 font-mono text-xs ${t === 'light' ? 'text-slate-500' : 'text-gray-500'}`}>
            <p className="text-lg mb-2">🧭</p>
            <p>Sélectionnez un axe pour le modifier</p>
            <p className="mt-1">ou cliquez sur <strong>« Ajouter »</strong> pour créer un nouvel axe d'action.</p>
          </div>
        )}
      </div>
    </div>
  );
}
