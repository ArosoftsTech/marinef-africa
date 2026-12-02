import { useState, useMemo } from 'react';
import { Search, Landmark, Plus, Edit, Trash2 } from 'lucide-react';
import DropZone from '../ui/DropZone';
import { isSupabaseImage } from '../../lib/upload';
import type { NgoMember } from '../../types';
import type { AdminState } from './useAdminState';

export default function AdminTabCooperatives({ s }: { s: AdminState }) {
  const t = s.themeMode;
  const [searchQuery, setSearchQuery] = useState('');

  const cooperatives = useMemo(() =>
    s.ngoMembers.filter((m: any) => m.role === 'cooperative'),
    [s.ngoMembers]
  );

  const filteredCooperatives = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return cooperatives;
    return cooperatives.filter(c =>
      c.name?.toLowerCase().includes(q) ||
      c.email?.toLowerCase().includes(q) ||
      c.organization?.toLowerCase().includes(q) ||
      c.phone?.toLowerCase().includes(q)
    );
  }, [cooperatives, searchQuery]);

  return (
    <div className="space-y-8 animate-in duration-300" id="cooperatives-management">
      <div className={`p-6 rounded-xl border space-y-2 ${t === 'light' ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#2A3F54]/40 border-white/5'}`}>
        <h4 className={`font-heading text-sm uppercase font-semibold flex items-center gap-2 ${t === 'light' ? 'text-indigo-900' : 'text-[#C9A84C]'}`}><Landmark className="w-5 h-5 text-[#1ABB9C]" />Coopératives d'Impact MBD (Marine Bank of Development)</h4>
        <p className={`text-xs ${t === 'light' ? 'text-gray-600' : 'text-gray-300'}`}>Gérez les coopératives agricoles et vivrières conventionnées par la Marine Foundation Global en Côte d'Ivoire.</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className={`lg:col-span-7 p-6 rounded-xl border space-y-4 ${t === 'light' ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/20 border-white/5'}`}>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-gray-200/40 pb-2">
            <h4 className={`font-heading text-xs font-bold uppercase tracking-wider ${t === 'light' ? 'text-slate-800' : 'text-[#C9A84C]'}`}>Coopératives Conventionnées ({cooperatives.length})</h4>
            <button onClick={() => { s.setIsCreatingCooperative(true); s.setSelectedCooperativeToEdit(null); s.setCoopFormName(''); s.setCoopFormEmail(''); s.setCoopFormPhone(''); s.setCoopFormOrg(''); s.setCoopFormStatus('active'); }} className="py-1 px-2.5 bg-[#1ABB9C] text-[#0D2B45] hover:bg-emerald-400 font-mono text-[9px] uppercase font-bold rounded cursor-pointer flex items-center gap-1 shrink-0"><Plus className="w-3 h-3" /> Nouvelle Coopérative</button>
          </div>
          {/* Barre de recherche */}
          <div className="relative">
            <Search className={`absolute left-3 top-2.5 w-4 h-4 ${t === 'light' ? 'text-gray-400' : 'text-gray-500'}`} />
            <input
              type="text"
              placeholder="Rechercher par nom, email, zone..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className={`w-full text-xs py-2 pl-9 pr-4 rounded outline-none border ${t === 'light' ? 'bg-slate-50 text-slate-900 border-gray-300 focus:border-[#1ABB9C]' : 'bg-[#0D2B45] text-white border-white/5 focus:border-[#1ABB9C]'}`}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className={`absolute right-2 top-2 text-[10px] px-1.5 py-0.5 rounded cursor-pointer ${t === 'light' ? 'text-gray-400 hover:text-gray-600' : 'text-gray-500 hover:text-gray-300'}`}
              >✕</button>
            )}
          </div>
          <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
            {filteredCooperatives.map(coop => (
              <div key={coop.id} className={`p-4 rounded-xl border flex items-start gap-4 justify-between ${t === 'light' ? 'bg-slate-50 border-gray-200 hover:border-slate-400' : 'bg-[#0d2134]/90 border-white/5 hover:border-[#C9A84C]/30'}`}>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className="font-mono text-[9px] px-2 py-0.5 rounded-full border font-bold uppercase bg-amber-500/10 text-amber-500 border-amber-500/20">Coopérative d'Impact</span>
                    <span className={`text-[9px] font-mono ${t === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>Intégrée le {coop.registeredDate}</span>
                    <span className={`font-mono text-[9px] font-bold ${coop.status === 'active' ? 'text-emerald-400' : 'text-rose-400'}`}>● {coop.status === 'active' ? 'ACTIF / ACCRÉDITÉ' : 'INACTIF'}</span>
                  </div>
                  <h5 className={`font-heading text-sm font-semibold uppercase ${t === 'light' ? 'text-slate-900' : 'text-white'}`}>{coop.name}</h5>
                  <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-[10px] text-gray-500 font-mono">
                    <div><span className="text-gray-400">Email:</span> <span className={t === 'light' ? 'text-slate-800' : 'text-gray-300'}>{coop.email}</span></div>
                    {coop.phone && <div><span className="text-gray-400">Tél:</span> <span className={t === 'light' ? 'text-slate-800' : 'text-gray-300'}>{coop.phone}</span></div>}
                    {coop.organization && <div className="sm:col-span-2 mt-1"><span className="text-gray-400">Zone:</span> <span className={`${t === 'light' ? 'text-slate-800' : 'text-gray-300'} font-sans font-bold`}>{coop.organization}</span></div>}
                  </div>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <button onClick={() => { s.setSelectedCooperativeToEdit(coop); s.setIsCreatingCooperative(false); }} className="text-[#1ABB9C] hover:text-emerald-400 p-1 cursor-pointer"><Edit className="w-3.5 h-3.5" /></button>
                  <button onClick={() => s.handleDeleteCooperative(coop.id)} className="text-rose-400 hover:text-rose-300 p-1 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))}
            {filteredCooperatives.length === 0 && (
              <div className="text-center py-6 text-gray-500 text-xs font-mono">
                {searchQuery ? 'Aucune coopérative ne correspond à votre recherche.' : 'Aucune coopérative conventionnée pour le moment.'}
              </div>
            )}
          </div>
        </div>
        <div className={`lg:col-span-5 p-6 rounded-xl border space-y-4 ${t === 'light' ? 'bg-white border-gray-200' : 'bg-[#1A4A6B]/25 border-white/5'}`}>
          {s.selectedCooperativeToEdit ? (
            <form onSubmit={s.handleSaveCooperativeEdits} className="space-y-4 text-xs font-sans">
              <h4 className={`font-heading text-xs font-bold uppercase flex items-center gap-2 border-b border-gray-200/40 pb-2 mb-4 ${t === 'light' ? 'text-slate-900' : 'text-white'}`}><Edit className="w-4 h-4 text-[#1ABB9C]" />Modification : "{s.selectedCooperativeToEdit.name}"</h4>
              <div><label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Raison Sociale *</label>
                <input type="text" required value={s.selectedCooperativeToEdit.name} onChange={e => s.setSelectedCooperativeToEdit({ ...s.selectedCooperativeToEdit!, name: e.target.value })} className={`w-full border rounded py-2 px-2.5 outline-none ${t === 'light' ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} /></div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Logo</label>
                <DropZone
                  id="coop-edit-photo-upload"
                  fileUrl={s.selectedCooperativeToEdit.photo}
                  isUploading={s.isUploading}
                  uploadProgress={s.uploadProgress}
                  isSupabaseFile={isSupabaseImage(s.selectedCooperativeToEdit.photo || '')}
                  themeMode={t}
                  variant="horizontal"
                  emptyLabel="Cliquez ou glissez-déposez un logo"
                  acceptedFormats="PNG, JPEG, WebP"
                  onFile={(f) => s.uploadImageToSupabase(f, (url) => s.setSelectedCooperativeToEdit({ ...s.selectedCooperativeToEdit!, photo: url }), 'members', 'coop_')}
                  onDelete={() => {
                    const photo = s.selectedCooperativeToEdit!.photo;
                    if (photo) { s.deleteSupabaseImage(photo); s.setSelectedCooperativeToEdit({ ...s.selectedCooperativeToEdit!, photo: undefined }); }
                  }}
                />
              </div>
              <div><label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Statut légal</label>
                <select value={s.selectedCooperativeToEdit.status} onChange={e => { const v = e.target.value as NgoMember['status']; s.setSelectedCooperativeToEdit({ ...s.selectedCooperativeToEdit!, status: v }); }} className={`w-full border rounded py-2 px-2 outline-none font-mono ${t === 'light' ? 'bg-slate-50 border-gray-300 text-slate-800' : 'bg-[#0D2B45] text-emerald-400 border-white/10'}`}>
                  <option value="active">Réseau Actif & Agréé</option><option value="inactive">Accréditation Suspendue</option></select></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-[10px] font-mono uppercase text-[#94a3b8] mb-1 font-bold">Email *</label>
                  <input type="email" required value={s.selectedCooperativeToEdit.email} onChange={e => s.setSelectedCooperativeToEdit({ ...s.selectedCooperativeToEdit!, email: e.target.value })} className={`w-full border rounded py-2 px-2 outline-none font-mono ${t === 'light' ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} /></div>
                <div><label className="block text-[10px] font-mono uppercase text-[#94a3b8] mb-1 font-bold">Téléphone</label>
                  <input type="text" value={s.selectedCooperativeToEdit.phone || ''} onChange={e => s.setSelectedCooperativeToEdit({ ...s.selectedCooperativeToEdit!, phone: e.target.value })} className={`w-full border rounded py-2 px-2 outline-none font-mono ${t === 'light' ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} /></div>
              </div>
              <div><label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Zone d'Origine</label>
                <input type="text" value={s.selectedCooperativeToEdit.organization || ''} onChange={e => s.setSelectedCooperativeToEdit({ ...s.selectedCooperativeToEdit!, organization: e.target.value })} placeholder="Ex: Région du Gbêkê, Bouaké" className={`w-full border rounded py-2 px-2.5 outline-none ${t === 'light' ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} /></div>
              <div className="flex gap-2"><button type="submit" className="flex-grow py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer hover:shadow-lg">Sauvegarder l'Agrément ⚡</button>
                <button type="button" onClick={() => s.setSelectedCooperativeToEdit(null)} className={`px-4 py-2.5 border rounded uppercase font-mono text-xs ${t === 'light' ? 'bg-white text-gray-800' : 'bg-[#0d2134] text-white border-white/10 hover:text-red-400'}`}>Annuler</button></div>
            </form>
          ) : s.isCreatingCooperative ? (
            <form onSubmit={s.handleCreateCooperative} className="space-y-4 text-xs font-sans">
              <h4 className={`font-heading text-xs font-bold uppercase flex items-center gap-2 border-b border-gray-200/40 pb-2 mb-4 ${t === 'light' ? 'text-slate-900' : 'text-white'}`}><Plus className="w-4 h-4 text-[#1ABB9C]" />Création d'une Nouvelle Coopérative</h4>
              <div><label className="block text-[10px] font-mono uppercase text-[#94a3b8] mb-1 font-bold">Raison Sociale *</label>
                <input type="text" required value={s.coopFormName} onChange={e => s.setCoopFormName(e.target.value)} placeholder="Ex: Coopérative Paysanne de Cocoa Soubré" className={`w-full border rounded py-2 px-2.5 outline-none ${t === 'light' ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} /></div>
              <div><label className="block text-[10px] font-mono uppercase text-[#94a3b8] mb-1 font-bold">Email *</label>
                <input type="email" required value={s.coopFormEmail} onChange={e => s.setCoopFormEmail(e.target.value)} placeholder="contact@soubre_coop.org" className={`w-full border rounded py-2 px-2 outline-none font-mono ${t === 'light' ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} /></div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-[#94a3b8] mb-1 font-bold">Logo</label>
                <DropZone
                  id="coop-create-photo-upload"
                  fileUrl={s.coopFormPhoto}
                  isUploading={s.isUploading}
                  uploadProgress={s.uploadProgress}
                  isSupabaseFile={isSupabaseImage(s.coopFormPhoto)}
                  themeMode={t}
                  variant="horizontal"
                  emptyLabel="Cliquez ou glissez-déposez un logo"
                  acceptedFormats="PNG, JPEG, WebP"
                  onFile={(f) => s.uploadImageToSupabase(f, (url) => s.setCoopFormPhoto(url), 'members', 'coop_')}
                  onDelete={() => { s.deleteSupabaseImage(s.coopFormPhoto); s.setCoopFormPhoto(''); }}
                  onClear={() => s.setCoopFormPhoto('')}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Téléphone</label>
                  <input type="text" value={s.coopFormPhone} onChange={e => s.setCoopFormPhone(e.target.value)} placeholder="+225 07 88 99 22" className={`w-full border rounded py-2 px-2 outline-none font-mono ${t === 'light' ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} /></div>
                <div><label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Statut</label>
                  <select value={s.coopFormStatus} onChange={e => s.setCoopFormStatus(e.target.value)} className={`w-full border rounded py-2 px-2 outline-none font-mono ${t === 'light' ? 'bg-slate-50 border-gray-300 text-slate-800' : 'bg-[#0D2B45] text-[#1ABB9C] border-white/10'}`}>
                    <option value="active">Réseau Actif</option><option value="inactive">Réseau Inactif</option></select></div>
              </div>
              <div><label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Zone de Production</label>
                <input type="text" value={s.coopFormOrg} onChange={e => s.setCoopFormOrg(e.target.value)} placeholder="Ex: District de la Marahoué, Côte d'Ivoire" className={`w-full border rounded py-2 px-2.5 outline-none ${t === 'light' ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} /></div>
              <div className="flex gap-2"><button type="submit" className="flex-grow py-3 bg-[#1ABB9C] text-[#0D2B45] hover:bg-[#1ABB9C]/90 font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer">Enregistrer la Coopérative 🚜</button>
                <button type="button" onClick={() => s.setIsCreatingCooperative(false)} className={`px-4 py-3 border rounded uppercase font-mono text-xs ${t === 'light' ? 'bg-white text-gray-800 border-gray-300' : 'bg-[#0d2134] text-white border-white/10 hover:text-red-400'}`}>Annuler</button></div>
            </form>
          ) : <div className="text-center py-20 text-gray-400 font-mono text-xs space-y-3"><p className="text-emerald-400 font-bold">Gouvernance des filières paysannes :</p><p className="max-w-xs mx-auto leading-relaxed text-[11px]">Sélectionnez une coopérative ou cliquez sur "Nouvelle Coopérative".</p><div className="pt-2"><button onClick={() => s.setIsCreatingCooperative(true)} className="py-1.5 px-4 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 font-mono text-[10px] uppercase font-bold rounded cursor-pointer">+ Coopérer Directement</button></div></div>}
        </div>
      </div>
    </div>
  );
}
