import { Edit, Trash2, Plus, X } from 'lucide-react';
import DropZone from '../ui/DropZone';
import { isSupabaseImage } from '../../lib/upload';
import type { AdminState } from './useAdminState';
import type { GovernanceCouncilMember } from '../../types';

export default function AdminTabGovernanceCouncil({ s }: { s: AdminState }) {
  const t = s.themeMode;
  const inputCls = `w-full border rounded py-2 px-2.5 outline-none text-xs ${t === 'light' ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-gray-300 border-white/10'}`;
  const labelCls = `block text-[10px] font-mono uppercase mb-1 font-semibold ${t === 'light' ? 'text-slate-600' : 'text-gray-400'}`;
  const cardCls = `${t === 'light' ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/20 border-white/5'}`;
  const textareaCls = `w-full border rounded py-2 px-2.5 outline-none text-xs resize-none ${t === 'light' ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-gray-300 border-white/10'}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-in duration-300" id="governance-council-editor">
      {/* ─── Left: Members List ─── */}
      <div className={`lg:col-span-12 xl:col-span-5 p-6 rounded-xl border space-y-4 ${cardCls}`}>
        <div className={`border-b pb-2 flex items-center justify-between ${t === 'light' ? 'border-gray-150' : 'border-white/5'}`}>
          <div>
            <h4 className={`font-heading text-sm uppercase font-semibold ${t === 'light' ? 'text-indigo-900' : 'text-[#C9A84C]'}`}>Conseil de Gouvernance</h4>
            <p className={`text-[10px] font-mono ${t === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>{s.councilList.length} membres · Gérer, ajouter ou supprimer</p>
          </div>
          <button onClick={() => { s.setSelectedCouncilToEdit(null); s.setIsCreatingCouncil(true); s.resetCouncilForm(); }}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#C9A84C] hover:bg-[#E8D5A3] text-[#0D2B45] rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Ajouter
          </button>
        </div>

        <div className="max-h-[450px] overflow-y-auto space-y-2 pr-2">
          {s.councilList.sort((a, b) => a.sortOrder - b.sortOrder).map(member => {
            const isSelected = s.selectedCouncilToEdit?.id === member.id;
            return (
              <div key={member.id}
                className={`group flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${isSelected ? (t === 'light' ? 'bg-indigo-50 border-[#1ABB9C]' : 'bg-[#1A4A6B] border-[#C9A84C]') : (t === 'light' ? 'bg-slate-50 border-gray-200 hover:border-[#1ABB9C]/50' : 'bg-[#0d2134]/90 border-white/5 hover:border-[#C9A84C]/50')}`}
                onClick={() => { s.setSelectedCouncilToEdit(member); s.setIsCreatingCouncil(false); }}>
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold shrink-0 overflow-hidden ${member.photo ? '' : (t === 'light' ? 'bg-[#C9A84C]/20 text-[#C9A84C]' : 'bg-[#C9A84C]/30 text-[#E8D5A3]')}`}>
                    {member.photo ? (
                      <img src={member.photo} alt={member.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      member.name.charAt(0)
                    )}
                  </div>
                  <div className="min-w-0">
                    <h4 className={`font-heading text-xs font-semibold truncate ${t === 'light' ? 'text-slate-900' : 'text-white'}`}>{member.name}</h4>
                    <p className="text-[9px] text-gray-500 font-sans truncate">{member.title}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={(e) => { e.stopPropagation(); s.setSelectedCouncilToEdit(member); s.setIsCreatingCouncil(false); }}
                    className="p-1.5 rounded hover:bg-[#C9A84C]/20 text-gray-400 hover:text-[#C9A84C] transition-colors cursor-pointer" title="Modifier">
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); s.handleDeleteCouncil(member.id); }}
                    className="p-1.5 rounded hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-colors cursor-pointer" title="Supprimer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
          {s.councilList.length === 0 && (
            <div className={`text-center py-8 font-mono text-xs ${t === 'light' ? 'text-slate-500' : 'text-gray-500'}`}>
              <p className="text-lg mb-2">🏛️</p>
              <p>Aucun membre dans le conseil de gouvernance.</p>
              <p className="mt-1">Cliquez sur <strong>« Ajouter »</strong> pour commencer.</p>
            </div>
          )}
        </div>
      </div>

      {/* ─── Right: Create / Edit Form ─── */}
      <div className={`lg:col-span-12 xl:col-span-7 p-6 rounded-xl border space-y-4 ${cardCls}`}>
        {s.isCreatingCouncil ? (
          <>
            <div className={`border-b pb-2 flex items-center justify-between ${t === 'light' ? 'border-gray-150' : 'border-white/5'}`}>
              <h4 className={`font-heading text-sm uppercase font-semibold ${t === 'light' ? 'text-slate-800' : 'text-white'}`}>Ajouter un membre au conseil</h4>
              <button onClick={() => { s.setIsCreatingCouncil(false); s.resetCouncilForm(); }}
                className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={s.handleCreateCouncil} className="space-y-4 text-xs font-sans">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Nom complet *</label>
                  <input type="text" value={s.councilFormName} onChange={e => s.setCouncilFormName(e.target.value)} className={inputCls} placeholder="Ex: Koura Niele Ouattara" required />
                </div>
                <div>
                  <label className={labelCls}>Titre / Fonction *</label>
                  <input type="text" value={s.councilFormTitle} onChange={e => s.setCouncilFormTitle(e.target.value)} className={inputCls} placeholder="Ex: Présidente Déléguée Afrique" required />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Email</label>
                  <input type="email" value={s.councilFormEmail} onChange={e => s.setCouncilFormEmail(e.target.value)} className={inputCls} placeholder="email@marinefoundation.org" />
                </div>
                <div>
                  <label className={labelCls}>Téléphone</label>
                  <input type="text" value={s.councilFormPhone} onChange={e => s.setCouncilFormPhone(e.target.value)} className={inputCls} placeholder="+225 00 00 00 00" />
                </div>
              </div>
              <div>
                <label className={labelCls}>Biographie</label>
                <textarea value={s.councilFormBio} onChange={e => s.setCouncilFormBio(e.target.value)} className={textareaCls} rows={3} placeholder="Parcours, expertise, rôle au sein du conseil..." />
              </div>
              <div>
                <label className={labelCls}>Photo</label>
                <DropZone
                  id="gc-photo-upload"
                  fileUrl={s.councilFormPhoto}
                  isUploading={s.isUploading}
                  uploadProgress={s.uploadProgress}
                  isSupabaseFile={isSupabaseImage(s.councilFormPhoto)}
                  themeMode={t}
                  variant="horizontal"
                  emptyLabel="Cliquez ou glissez-déposez une photo"
                  acceptedFormats="PNG, JPEG, WebP"
                  onFile={(f) => s.uploadImageToSupabase(f, (url) => s.setCouncilFormPhoto(url), 'governance', 'gc_')}
                  onDelete={() => { s.deleteSupabaseImage(s.councilFormPhoto); s.setCouncilFormPhoto(''); }}
                  onClear={() => s.setCouncilFormPhoto('')}
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="submit" className="flex-grow py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer hover:shadow-lg hover:from-emerald-600 hover:to-emerald-700">
                  <Plus className="w-3.5 h-3.5 inline mr-1 -mt-0.5" /> Ajouter au conseil
                </button>
                <button type="button" onClick={() => { s.setIsCreatingCouncil(false); s.resetCouncilForm(); }}
                  className={`px-4 py-3 rounded uppercase font-mono text-xs cursor-pointer ${t === 'light' ? 'bg-gray-100 text-slate-700' : 'bg-[#0d2134] text-gray-400 hover:text-red-400'}`}>Annuler</button>
              </div>
            </form>
          </>
        ) : s.selectedCouncilToEdit ? (
          <>
            <div className={`border-b pb-2 flex items-center justify-between ${t === 'light' ? 'border-gray-150' : 'border-white/5'}`}>
              <h4 className={`font-heading text-sm uppercase font-semibold ${t === 'light' ? 'text-slate-800' : 'text-white'}`}>Modifier : {s.selectedCouncilToEdit.name}</h4>
              <button onClick={() => s.setSelectedCouncilToEdit(null)}
                className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={s.handleSaveCouncilEdits} className="space-y-4 text-xs font-sans">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Nom complet</label>
                  <input type="text" value={s.selectedCouncilToEdit.name} onChange={e => s.setSelectedCouncilToEdit({ ...(s.selectedCouncilToEdit as GovernanceCouncilMember), name: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Titre / Fonction</label>
                  <input type="text" value={s.selectedCouncilToEdit.title} onChange={e => s.setSelectedCouncilToEdit({ ...(s.selectedCouncilToEdit as GovernanceCouncilMember), title: e.target.value })} className={inputCls} />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Email</label>
                  <input type="email" value={s.selectedCouncilToEdit.email ?? ''} onChange={e => s.setSelectedCouncilToEdit({ ...(s.selectedCouncilToEdit as GovernanceCouncilMember), email: e.target.value })} className={inputCls} />
                </div>
                <div>
                  <label className={labelCls}>Téléphone</label>
                  <input type="text" value={s.selectedCouncilToEdit.phone ?? ''} onChange={e => s.setSelectedCouncilToEdit({ ...(s.selectedCouncilToEdit as GovernanceCouncilMember), phone: e.target.value })} className={inputCls} />
                </div>
              </div>
              <div>
                <label className={labelCls}>Biographie</label>
                <textarea value={s.selectedCouncilToEdit.bio} onChange={e => s.setSelectedCouncilToEdit({ ...(s.selectedCouncilToEdit as GovernanceCouncilMember), bio: e.target.value })} className={textareaCls} rows={3} />
              </div>
              <div>
                <label className={labelCls}>Photo</label>
                <DropZone
                  id="gc-edit-photo-upload"
                  fileUrl={s.selectedCouncilToEdit.photo}
                  isUploading={s.isUploading}
                  uploadProgress={s.uploadProgress}
                  isSupabaseFile={isSupabaseImage(s.selectedCouncilToEdit.photo || '')}
                  themeMode={t}
                  variant="horizontal"
                  emptyLabel="Cliquez ou glissez-déposez une photo"
                  acceptedFormats="PNG, JPEG, WebP"
                  onFile={(f) => s.uploadImageToSupabase(f, (url) => s.setSelectedCouncilToEdit({ ...s.selectedCouncilToEdit!, photo: url }), 'governance', 'gc_')}
                  onDelete={() => { const photo = s.selectedCouncilToEdit!.photo; if (photo) { s.deleteSupabaseImage(photo); s.setSelectedCouncilToEdit({ ...s.selectedCouncilToEdit!, photo: undefined }); } }}
                />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="flex-grow py-3 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer hover:shadow-lg">Enregistrer 🏛️</button>
                <button type="button" onClick={() => s.setSelectedCouncilToEdit(null)}
                  className={`px-4 py-3 rounded uppercase font-mono text-xs cursor-pointer ${t === 'light' ? 'bg-gray-100 text-slate-700' : 'bg-[#0d2134] text-gray-400 hover:text-red-400'}`}>Annuler</button>
              </div>
            </form>
          </>
        ) : (
          <div className={`text-center py-16 font-mono text-xs ${t === 'light' ? 'text-slate-500' : 'text-gray-500'}`}>
            <p className="text-lg mb-2">🏛️</p>
            <p>Sélectionnez un membre pour le modifier</p>
            <p className="mt-1">ou cliquez sur <strong>« Ajouter »</strong> pour créer un nouveau membre du conseil de gouvernance.</p>
          </div>
        )}
      </div>
    </div>
  );
}
