import { useState, useMemo } from 'react';
import { Search, Globe, Plus, Edit, Trash2, MapPin, Users, UserCheck, UserX, Award, BarChart3 } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { SafeChartContainer } from '../SafeChartContainer';
import DropZone from '../ui/DropZone';
import { isSupabaseImage } from '../../lib/upload';
import type { CountryLeader } from '../../types';
import type { AdminState } from './useAdminState';

const COLORS = ['#C9A84C', '#E74C3C', '#1ABB9C', '#3498DB', '#9B59B6', '#F39C12'];

export default function AdminTabLeaders({ s }: { s: AdminState }) {
  const t = s.themeMode;
  const isLight = t === 'light';
  const cardBg = isLight ? 'bg-white' : 'bg-[#1A4A6B]/20';
  const mutedText = isLight ? 'text-gray-500' : 'text-gray-400';
  const gridColor = isLight ? '#f0f0f0' : '#2A3F54';

  const [searchQuery, setSearchQuery] = useState('');

  const filteredLeaders = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return s.countryLeaders;
    return s.countryLeaders.filter(l =>
      l.name?.toLowerCase().includes(q) ||
      l.country?.toLowerCase().includes(q) ||
      l.email?.toLowerCase().includes(q) ||
      l.phone?.toLowerCase().includes(q)
    );
  }, [s.countryLeaders, searchQuery]);

  // --- Chart data ---
  const statusData = useMemo(() => {
    const active = s.countryLeaders.filter(l => l.status === 'active').length;
    const suspended = s.countryLeaders.filter(l => l.status === 'suspended').length;
    return [
      { name: 'Mandat Actif', value: active },
      { name: 'Suspendu', value: suspended },
    ];
  }, [s.countryLeaders]);

  const countryData = useMemo(() => {
    const map: Record<string, number> = {};
    s.countryLeaders.forEach(l => {
      const c = l.country || 'Inconnu';
      map[c] = (map[c] || 0) + 1;
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);
  }, [s.countryLeaders]);

  const totalLeaders = s.countryLeaders.length;
  const activeLeaders = s.countryLeaders.filter(l => l.status === 'active').length;
  const uniqueCountries = new Set(s.countryLeaders.map(l => l.country)).size;

  return (
    <div className="space-y-8 animate-in duration-300" id="country-leaders-management">
      <div className={`p-6 rounded-xl border relative overflow-hidden space-y-3 ${isLight ? 'bg-white border-[#1ABB9C]/40 shadow-sm' : 'bg-gradient-to-r from-[#0d2134] to-[#1A4A6B]/30 border-[#1ABB9C]/30'}`}>
        <div className="absolute right-0 top-0 opacity-10 pointer-events-none transform translate-x-12 -translate-y-6"><Globe className="w-56 h-56 text-[#1ABB9C]" /></div>
        <div className="flex items-center gap-2"><span className="px-2 py-0.5 bg-[#1ABB9C]/20 text-[#1ABB9C] font-mono text-[9px] uppercase font-bold rounded border border-[#1ABB9C]/30">AUTORITÉ SUPRANATIONALE CONSOLIDÉE</span><span className="w-2 h-2 rounded-full bg-orange-500 inline-block" /><span className="text-[10px] text-gray-400 font-mono">Central Hub: Abidjan, Côte d'Ivoire</span></div>
        <h4 className={`font-heading text-lg uppercase font-bold tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>Côte d'Ivoire Hub Central · Direction des Dirigeants Nationaux</h4>
        <p className={`text-xs max-w-3xl leading-relaxed ${mutedText}`}>La Côte d'Ivoire supervise et mandate directement les dirigeants des délégations (Sénégal, Guinée, Mali, Gabon...) d'après la charte signée à Abidjan.</p>
      </div>

      {/* --- KPI Row --- */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className={`${cardBg} p-4 rounded-xl border ${isLight ? 'border-gray-200' : 'border-white/5'} flex items-center gap-4`}>
          <div className="p-3 rounded-lg bg-[#C9A84C]/10 text-[#C9A84C]"><Users className="w-5 h-5" /></div>
          <div><p className={`text-[9px] font-mono uppercase ${mutedText}`}>Total Dirigeants</p><p className="text-xl font-bold">{totalLeaders}</p></div>
        </div>
        <div className={`${cardBg} p-4 rounded-xl border ${isLight ? 'border-gray-200' : 'border-white/5'} flex items-center gap-4`}>
          <div className="p-3 rounded-lg bg-emerald-500/10 text-emerald-500"><UserCheck className="w-5 h-5" /></div>
          <div><p className={`text-[9px] font-mono uppercase ${mutedText}`}>Mandats Actifs</p><p className="text-xl font-bold">{activeLeaders}</p></div>
        </div>
        <div className={`${cardBg} p-4 rounded-xl border ${isLight ? 'border-gray-200' : 'border-white/5'} flex items-center gap-4`}>
          <div className="p-3 rounded-lg bg-rose-500/10 text-rose-500"><UserX className="w-5 h-5" /></div>
          <div><p className={`text-[9px] font-mono uppercase ${mutedText}`}>Suspendus</p><p className="text-xl font-bold">{totalLeaders - activeLeaders}</p></div>
        </div>
        <div className={`${cardBg} p-4 rounded-xl border ${isLight ? 'border-gray-200' : 'border-white/5'} flex items-center gap-4`}>
          <div className="p-3 rounded-lg bg-[#1ABB9C]/10 text-[#1ABB9C]"><MapPin className="w-5 h-5" /></div>
          <div><p className={`text-[9px] font-mono uppercase ${mutedText}`}>Pays Délégation</p><p className="text-xl font-bold">{uniqueCountries}</p></div>
        </div>
      </div>

      {/* --- Charts Row --- */}
      {statusData.length > 0 && countryData.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* PieChart: Statut des Mandats */}
          <div className={`${cardBg} p-5 rounded-xl border ${isLight ? 'border-gray-200 shadow-sm' : 'border-white/5'}`}>
            <h4 className={`font-heading text-[10px] font-bold uppercase tracking-wider mb-4 flex items-center gap-2 ${isLight ? 'text-slate-700' : 'text-[#C9A84C]'}`}>
              <Award className="w-4 h-4 text-[#C9A84C]" /> Statut des Mandats
            </h4>
            <SafeChartContainer className="h-48 min-h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}>
                    {statusData.map((_, i) => <Cell key={i} fill={i === 0 ? '#1ABB9C' : '#E74C3C'} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </SafeChartContainer>
          </div>

          {/* BarChart: Dirigeants par Pays */}
          <div className={`${cardBg} p-5 rounded-xl border ${isLight ? 'border-gray-200 shadow-sm' : 'border-white/5'}`}>
            <h4 className={`font-heading text-[10px] font-bold uppercase tracking-wider mb-4 flex items-center gap-2 ${isLight ? 'text-slate-700' : 'text-[#C9A84C]'}`}>
              <BarChart3 className="w-4 h-4 text-[#C9A84C]" /> Dirigeants par Pays
            </h4>
            <SafeChartContainer className="h-48 min-h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={countryData} layout="vertical" margin={{ top: 5, right: 5, left: 60, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={80} />
                  <Tooltip />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {countryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </SafeChartContainer>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className={`lg:col-span-12 xl:col-span-7 p-6 rounded-xl border space-y-4 ${isLight ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/20 border-white/5'}`}>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-gray-200/40 pb-2">
            <h4 className={`font-heading text-xs font-bold uppercase tracking-wider ${isLight ? 'text-slate-800' : 'text-[#C9A84C]'}`}>Délégations sous Tutelle d'Abidjan ({s.countryLeaders.length})</h4>
            <button onClick={() => { s.setIsCreatingLeader(true); s.setSelectedLeaderToEdit(null); }} className="py-1 px-2.5 bg-[#C9A84C] text-[#0D2B45] hover:bg-amber-400 font-mono text-[9px] uppercase font-bold rounded cursor-pointer flex items-center gap-1 shrink-0"><Plus className="w-3 h-3" /> Nouveau Dirigeant</button>
          </div>
          {/* Barre de recherche */}
          <div className="relative">
            <Search className={`absolute left-3 top-2.5 w-4 h-4 ${isLight ? 'text-gray-400' : 'text-gray-500'}`} />
            <input
              type="text"
              placeholder="Rechercher par nom, pays, email..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className={`w-full text-xs py-2 pl-9 pr-4 rounded outline-none border ${isLight ? 'bg-slate-50 text-slate-900 border-gray-300 focus:border-[#C9A84C]' : 'bg-[#0D2B45] text-white border-white/5 focus:border-[#C9A84C]'}`}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className={`absolute right-2 top-2 text-[10px] px-1.5 py-0.5 rounded cursor-pointer ${isLight ? 'text-gray-400 hover:text-gray-600' : 'text-gray-500 hover:text-gray-300'}`}
              >✕</button>
            )}
          </div>
          <div className="space-y-4">
            {filteredLeaders.map(leader => (
              <div key={leader.id} className={`p-4 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-4 ${isLight ? 'bg-slate-50 border-gray-200 hover:border-[#1ABB9C]/30' : 'bg-[#0d2134]/90 border-white/5 hover:border-[#1ABB9C]/30'}`}>
                <div className="flex items-start gap-3.5">
                  <div className="p-2.5 bg-[#1ABB9C]/10 text-[#1ABB9C] rounded-lg shrink-0 border border-[#1ABB9C]/25 font-bold font-mono text-sm uppercase">{leader.country.slice(0, 2)}</div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1"><span className="font-mono text-[9px] px-2 py-0.5 bg-orange-500/10 text-orange-600 rounded border border-orange-500/20 uppercase font-bold">Délégation {leader.country}</span><span className={`text-[8px] font-mono ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>Coordonné par <span className="font-bold text-[#1ABB9C]">Hub Ivoirien ✔</span></span></div>
                    <h5 className={`font-heading text-sm font-bold uppercase tracking-wide ${isLight ? 'text-slate-900' : 'text-white'}`}>{leader.name}</h5>
                    <p className={`text-[10px] font-mono mt-1 ${isLight ? 'text-gray-600' : 'text-gray-400'}`}>{leader.email} {leader.phone ? `· ${leader.phone}` : ''}</p>
                  </div>
                </div>
                <div className="flex md:flex-col items-center md:items-end justify-between md:justify-center gap-3 shrink-0">
                  <span className={`font-mono text-[9px] px-2 py-0.5 rounded font-bold uppercase ${leader.status === 'active' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>{leader.status === 'active' ? 'Mandat Actif' : 'Suspendu'}</span>
                  <div className="flex items-center gap-2.5">
                    <button onClick={() => { s.setSelectedLeaderToEdit(leader); s.setLeaderFormName(leader.name); s.setLeaderFormCountry(leader.country); s.setLeaderFormEmail(leader.email); s.setLeaderFormPhone(leader.phone || ''); s.setLeaderFormStatus(leader.status); s.setIsCreatingLeader(false); }} className="text-[#1ABB9C] hover:text-emerald-400 p-1 cursor-pointer"><Edit className="w-3.5 h-3.5" /></button>
                    <button onClick={() => s.handleDeleteLeader(leader.id)} className="text-rose-400 hover:text-rose-300 p-1 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              </div>
            ))}
            {filteredLeaders.length === 0 && (
              <div className="text-center py-6 text-gray-500 text-xs font-mono">
                {searchQuery ? 'Aucun dirigeant ne correspond à votre recherche.' : 'Aucun dirigeant enregistré.'}
              </div>
            )}
          </div>
        </div>
        <div className={`lg:col-span-12 xl:col-span-5 p-6 rounded-xl border space-y-4 ${isLight ? 'bg-white border-gray-200' : 'bg-[#1A4A6B]/25 border-white/5'}`}>
          {s.selectedLeaderToEdit ? (
            <form onSubmit={s.handleSaveLeaderEdits} className="space-y-4 text-xs font-sans">
              <h4 className={`font-heading text-xs font-bold uppercase flex items-center gap-2 border-b border-gray-200/40 pb-2 mb-4 ${isLight ? 'text-slate-900' : 'text-white'}`}><Edit className="w-4 h-4 text-[#C9A84C]" />Mandature : "{s.selectedLeaderToEdit.name}"</h4>
              <div><label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Nom de l'Ambassadeur *</label>
                <input type="text" required value={s.selectedLeaderToEdit.name} onChange={e => s.setSelectedLeaderToEdit({ ...s.selectedLeaderToEdit!, name: e.target.value })} className={`w-full border rounded py-2 px-2.5 outline-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} /></div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Photo</label>
                <DropZone
                  id="leader-edit-photo-upload"
                  fileUrl={s.selectedLeaderToEdit.photo}
                  isUploading={s.isUploading}
                  uploadProgress={s.uploadProgress}
                  isSupabaseFile={isSupabaseImage(s.selectedLeaderToEdit.photo || '')}
                  themeMode={t}
                  variant="horizontal"
                  emptyLabel="Cliquez ou glissez-déposez une photo"
                  acceptedFormats="PNG, JPEG, WebP"
                  onFile={(f) => s.uploadImageToSupabase(f, (url) => s.setSelectedLeaderToEdit({ ...s.selectedLeaderToEdit!, photo: url }), 'leaders', 'leader_')}
                  onDelete={() => {
                    const photo = s.selectedLeaderToEdit!.photo;
                    if (photo) { s.deleteSupabaseImage(photo); s.setSelectedLeaderToEdit({ ...s.selectedLeaderToEdit!, photo: undefined }); }
                  }}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-[10px] font-mono uppercase text-[#C9A84C] mb-1 font-bold">Territoire Mandaté *</label>
                  <input type="text" required value={s.selectedLeaderToEdit.country} onChange={e => s.setSelectedLeaderToEdit({ ...s.selectedLeaderToEdit!, country: e.target.value })} className={`w-full border rounded py-2 px-2.5 outline-none font-bold ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} /></div>
                <div><label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Statut Mandat</label>
                  <select value={s.selectedLeaderToEdit.status} onChange={e => { const v = e.target.value as CountryLeader['status']; s.setSelectedLeaderToEdit({ ...s.selectedLeaderToEdit!, status: v }); }} className={`w-full border rounded py-2 px-2 outline-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-850' : 'bg-[#0D2B45] border-white/10 text-[#1ABB9C]'}`}>
                    <option value="active">Actif sous Tutelle d'Abidjan</option><option value="suspended">Délégation Suspendue</option></select></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Email de Liaison *</label>
                  <input type="email" required value={s.selectedLeaderToEdit.email} onChange={e => s.setSelectedLeaderToEdit({ ...s.selectedLeaderToEdit!, email: e.target.value })} className={`w-full border rounded py-2 px-2 outline-none font-mono ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} /></div>
                <div><label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Coordonnées Téléphoniques</label>
                  <input type="text" value={s.selectedLeaderToEdit.phone || ''} onChange={e => s.setSelectedLeaderToEdit({ ...s.selectedLeaderToEdit!, phone: e.target.value })} className={`w-full border rounded py-2 px-2 outline-none font-mono ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} /></div>
              </div>
              <div className="p-3.5 bg-orange-500/10 border border-orange-500/25 rounded-md font-mono text-[9px] text-orange-600 leading-normal">🚨 AVERTISSEMENT : Toute modification sera validée sous l'en-tête du Hub d'Abidjan.</div>
              <div className="flex gap-2"><button type="submit" className="flex-grow py-2.5 bg-gradient-to-r from-[#C9A84C] to-amber-500 text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer hover:shadow-lg">Enregistrer et Sceller ⚡</button>
                <button type="button" onClick={() => s.setSelectedLeaderToEdit(null)} className={`px-4 py-2.5 border rounded uppercase font-mono text-xs ${isLight ? 'bg-white text-gray-800 border-gray-300' : 'bg-[#0d2134] text-white border-white/10 hover:text-red-400'}`}>Annuler</button></div>
            </form>
          ) : s.isCreatingLeader ? (
            <form onSubmit={s.handleCreateLeader} className="space-y-4 text-xs font-sans">
              <h4 className={`font-heading text-xs font-bold uppercase flex items-center gap-2 border-b border-gray-200/40 pb-2 mb-4 ${isLight ? 'text-slate-900' : 'text-white'}`}><Plus className="w-4 h-4 text-[#C9A84C]" />Créer une Délégation Nationale</h4>
              <div><label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Nom de l'Ambassadeur désigné *</label>
                <input type="text" required placeholder="Ex: M. Ousmane Diop" value={s.leaderFormName} onChange={e => s.setLeaderFormName(e.target.value)} className={`w-full border rounded py-2 px-2.5 outline-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} /></div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Photo</label>
                <DropZone
                  id="leader-create-photo-upload"
                  fileUrl={s.leaderFormPhoto}
                  isUploading={s.isUploading}
                  uploadProgress={s.uploadProgress}
                  isSupabaseFile={isSupabaseImage(s.leaderFormPhoto)}
                  themeMode={t}
                  variant="horizontal"
                  emptyLabel="Cliquez ou glissez-déposez une photo"
                  acceptedFormats="PNG, JPEG, WebP"
                  onFile={(f) => s.uploadImageToSupabase(f, (url) => s.setLeaderFormPhoto(url), 'leaders', 'leader_')}
                  onDelete={() => { s.deleteSupabaseImage(s.leaderFormPhoto); s.setLeaderFormPhoto(''); }}
                  onClear={() => s.setLeaderFormPhoto('')}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-[10px] font-mono uppercase text-[#C9A84C] mb-1 font-bold">Pays Mandaté *</label>
                  <input type="text" required placeholder="Ex: Sénégal, Guinée..." value={s.leaderFormCountry} onChange={e => s.setLeaderFormCountry(e.target.value)} className={`w-full border rounded py-2 px-2.5 outline-none font-bold ${isLight ? 'bg-slate-50 border-gray-300 text-slate-800' : 'bg-[#0D2B45] text-white border-white/10'}`} /></div>
                <div><label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Tutelle d'Autorité</label>
                  <input type="text" disabled value="Hub Abidjan, Côte d'Ivoire ✔" className="w-full border rounded py-2 px-2 bg-emerald-500/5 text-emerald-500 border-emerald-500/20 font-mono text-[10px] uppercase font-bold text-center outline-none" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Email *</label>
                  <input type="email" required placeholder="dakar@marinefoundation.org" value={s.leaderFormEmail} onChange={e => s.setLeaderFormEmail(e.target.value)} className={`w-full border rounded py-2 px-2 outline-none font-mono ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} /></div>
                <div><label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Téléphone</label>
                  <input type="text" placeholder="+221 77 123 45 67" value={s.leaderFormPhone} onChange={e => s.setLeaderFormPhone(e.target.value)} className={`w-full border rounded py-2 px-2 outline-none font-mono ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} /></div>
              </div>
              <div className="flex gap-2"><button type="submit" className="flex-grow py-3 bg-[#C9A84C] text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer hover:shadow-lg">Enregistrer et Placer sous mandat d'Abidjan ⚡</button>
                <button type="button" onClick={() => s.setIsCreatingLeader(false)} className={`px-4 py-3 border rounded uppercase font-mono text-xs ${isLight ? 'bg-white text-gray-800 border-gray-300' : 'bg-[#0d2134] text-white border-white/10 hover:text-red-400'}`}>Annuler</button></div>
            </form>
          ) : <div className="text-center py-20 text-gray-400 font-mono text-xs space-y-3"><p className="text-[#C9A84C] font-bold">Tutelle Régionale Supranationale :</p><p className="max-w-xs mx-auto leading-relaxed text-[11px]">Sélectionnez un leader à gauche ou cliquez sur "Nouveau Dirigeant".</p><div className="pt-2"><button onClick={() => s.setIsCreatingLeader(true)} className="py-1.5 px-4 bg-[#C9A84C]/10 text-[#C9A84C] border border-[#C9A84C]/20 hover:bg-[#C9A84C]/20 font-mono text-[10px] uppercase font-bold rounded cursor-pointer">+ Ajouter une délégation</button></div></div>}
        </div>
      </div>
    </div>
  );
}
