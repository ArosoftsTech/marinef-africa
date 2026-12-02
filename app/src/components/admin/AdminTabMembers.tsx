import { useState, useMemo } from 'react';
import { Search, Download, Users, Plus, Edit, Trash2, UserCheck, UserX, Shield, Briefcase, Activity } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { SafeChartContainer } from '../SafeChartContainer';
import DropZone from '../ui/DropZone';
import { isSupabaseImage } from '../../lib/upload';
import type { NgoMember } from '../../types';
import type { AdminState } from './useAdminState';
import { objectsToCsv, downloadCsv } from '../../lib/csv';

const COLORS = ['#1ABB9C', '#C9A84C', '#E74C3C', '#3498DB', '#9B59B6', '#F39C12', '#2ECC71'];

const CI_REGIONS = [
  'Agnéby-Tiassa', 'Bafing', 'Bagoué', 'Bélier', 'Béré', 'Boukani', 'Cavally',
  'Courté', 'Djuablin', 'Folon', 'Gbêkê', 'Gbôklé', 'Gôh', 'Gontougo',
  'Grands-Ponts', 'Guémon', 'Hambol', 'Haut-Sassandra', 'Iffou',
  'Indénié-Djuablin', 'Kabadougou', 'La Mé', 'Lôh-Djiboua', 'Marahoué',
  'Moronou', 'N\'Zi', 'Poro', 'San-Pédro', 'Sud-Comoé', 'Tchologo',
  'Tonkpi', 'Worodougou',
];

export default function AdminTabMembers({ s }: { s: AdminState }) {
  const t = s.themeMode;
  const isLight = t === 'light';
  const cardBg = isLight ? 'bg-white' : 'bg-[#1A4A6B]/20';
  const mutedText = isLight ? 'text-gray-500' : 'text-gray-400';
  const gridColor = isLight ? '#f0f0f0' : '#2A3F54';

  const [searchQuery, setSearchQuery] = useState('');

  const handleExportCsv = () => {
    const csv = objectsToCsv(filteredMembers, {
      name: 'Nom',
      email: 'Email',
      phone: 'Téléphone',
      role: 'Rôle',
      region: 'Région',
      organization: 'Affiliation',
      status: 'Statut',
      registeredDate: 'Enregistré le',
    });
    downloadCsv(csv, `membres_mf_${new Date().toISOString().slice(0, 10)}.csv`);
  };

  const filteredMembers = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return s.ngoMembers.filter((m: any) => m.role !== 'cooperative');
    return s.ngoMembers.filter((m: any) =>
      m.role !== 'cooperative' && (
        m.name?.toLowerCase().includes(q) ||
        m.email?.toLowerCase().includes(q) ||
        m.organization?.toLowerCase().includes(q) ||
        m.role?.toLowerCase().includes(q) ||
        m.phone?.toLowerCase().includes(q) ||
        m.region?.toLowerCase().includes(q)
      )
    );
  }, [s.ngoMembers, searchQuery]);

  // --- Chart data ---
  const roleData = useMemo(() => {
    const map: Record<string, number> = {};
    s.ngoMembers.forEach((m: any) => {
      const role = m.role || 'unknown';
      map[role] = (map[role] || 0) + 1;
    });
    const labels: Record<string, string> = {
      moderator: 'Modérateurs',
      agent: 'Agents Terrain',
      member: 'Membres ONG',
      president: 'Présidents',
      investigator: 'Enquêteurs',
      leadership: 'Direction',
      cooperative: 'Coopératives',
      diplomate: 'Diplômates',
      representant_region: 'Rep Région',
    };
    return Object.entries(map).map(([key, value]) => ({ name: labels[key] || key, value }));
  }, [s.ngoMembers]);

  const statusData = useMemo(() => {
    const active = s.ngoMembers.filter((m: any) => m.status === 'active').length;
    const inactive = s.ngoMembers.filter((m: any) => m.status === 'inactive').length;
    return [
      { name: 'Actifs', value: active },
      { name: 'Inactifs', value: inactive },
    ];
  }, [s.ngoMembers]);

  const totalMembers = s.ngoMembers.length;
  const activeMembers = s.ngoMembers.filter((m: any) => m.status === 'active').length;
  const uniqueRoles = new Set(s.ngoMembers.map((m: any) => m.role)).size;

  return (
    <div className="space-y-8 animate-in duration-300" id="members-backoffice">
      <div className={`p-6 rounded-xl border space-y-2 ${isLight ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#2A3F54]/40 border-white/5'}`}>
        <h4 className={`font-heading text-sm uppercase font-semibold flex items-center gap-2 ${isLight ? 'text-indigo-900' : 'text-[#C9A84C]'}`}><Users className="w-5 h-5 text-[#1ABB9C]" />Gestion des Membres, Agents & Collèges d'Impact</h4>
        <p className={`text-xs ${mutedText}`}>Gérez les droits d'accès des modérateurs, agents de terrain, diplomates, représentants régionaux, membres honorifiques et présidents de coopératives.</p>
      </div>

      {/* --- KPI Row --- */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className={`${cardBg} p-4 rounded-xl border ${isLight ? 'border-gray-200' : 'border-white/5'} flex items-center gap-4`}>
          <div className="p-3 rounded-lg bg-[#1ABB9C]/10 text-[#1ABB9C]"><Users className="w-5 h-5" /></div>
          <div><p className={`text-[9px] font-mono uppercase ${mutedText}`}>Total Membres</p><p className="text-xl font-bold">{totalMembers}</p></div>
        </div>
        <div className={`${cardBg} p-4 rounded-xl border ${isLight ? 'border-gray-200' : 'border-white/5'} flex items-center gap-4`}>
          <div className="p-3 rounded-lg bg-emerald-500/10 text-emerald-500"><UserCheck className="w-5 h-5" /></div>
          <div><p className={`text-[9px] font-mono uppercase ${mutedText}`}>Actifs</p><p className="text-xl font-bold">{activeMembers}</p></div>
        </div>
        <div className={`${cardBg} p-4 rounded-xl border ${isLight ? 'border-gray-200' : 'border-white/5'} flex items-center gap-4`}>
          <div className="p-3 rounded-lg bg-rose-500/10 text-rose-500"><UserX className="w-5 h-5" /></div>
          <div><p className={`text-[9px] font-mono uppercase ${mutedText}`}>Inactifs</p><p className="text-xl font-bold">{totalMembers - activeMembers}</p></div>
        </div>
        <div className={`${cardBg} p-4 rounded-xl border ${isLight ? 'border-gray-200' : 'border-white/5'} flex items-center gap-4`}>
          <div className="p-3 rounded-lg bg-[#C9A84C]/10 text-[#C9A84C]"><Shield className="w-5 h-5" /></div>
          <div><p className={`text-[9px] font-mono uppercase ${mutedText}`}>Rôles Distincts</p><p className="text-xl font-bold">{uniqueRoles}</p></div>
        </div>
      </div>

      {/* --- Charts Row --- */}
      {roleData.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* PieChart: Répartition par Rôle */}
          <div className={`${cardBg} p-5 rounded-xl border ${isLight ? 'border-gray-200 shadow-sm' : 'border-white/5'}`}>
            <h4 className={`font-heading text-[10px] font-bold uppercase tracking-wider mb-4 flex items-center gap-2 ${isLight ? 'text-slate-700' : 'text-[#C9A84C]'}`}>
              <Briefcase className="w-4 h-4 text-[#1ABB9C]" /> Répartition par Rôle
            </h4>
            <SafeChartContainer className="h-48 min-h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={roleData} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}>
                    {roleData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </SafeChartContainer>
          </div>

          {/* BarChart: Répartition par Statut */}
          <div className={`${cardBg} p-5 rounded-xl border ${isLight ? 'border-gray-200 shadow-sm' : 'border-white/5'}`}>
            <h4 className={`font-heading text-[10px] font-bold uppercase tracking-wider mb-4 flex items-center gap-2 ${isLight ? 'text-slate-700' : 'text-[#C9A84C]'}`}>
              <Activity className="w-4 h-4 text-[#1ABB9C]" /> Statuts
            </h4>
            <SafeChartContainer className="h-48 min-h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {statusData.map((_, i) => <Cell key={i} fill={i === 0 ? '#1ABB9C' : '#E74C3C'} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </SafeChartContainer>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className={`lg:col-span-7 p-6 rounded-xl border space-y-4 ${isLight ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/20 border-white/5'}`}>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-gray-200/40 pb-2">
            <h4 className={`font-heading text-xs font-bold uppercase tracking-wider ${isLight ? 'text-slate-800' : 'text-[#C9A84C]'}`}>Membres d'Honneur & Organes Actifs ({s.ngoMembers.filter((m: any) => m.role !== 'cooperative').length})</h4>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={handleExportCsv}
                disabled={filteredMembers.length === 0}
                className={`flex items-center gap-1.5 py-1 px-2 rounded text-[9px] font-mono font-bold uppercase tracking-wider cursor-pointer border transition-all ${
                  filteredMembers.length === 0
                    ? 'opacity-40 cursor-not-allowed'
                    : isLight
                      ? 'bg-[#1ABB9C]/10 text-[#1ABB9C] border-[#1ABB9C]/30 hover:bg-[#1ABB9C]/20'
                      : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20'
                }`}
              >
                <Download className="w-3 h-3" /> CSV
              </button>
              <button onClick={() => { s.setIsCreatingMember(true); s.setSelectedMemberToEdit(null); }} className="py-1 px-2.5 bg-[#1ABB9C] text-[#0D2B45] hover:bg-emerald-400 font-mono text-[9px] uppercase font-bold rounded cursor-pointer flex items-center gap-1"><Plus className="w-3 h-3" /> Nouveau Membre</button>
            </div>
          </div>
          {/* Barre de recherche */}
          <div className="relative">
            <Search className={`absolute left-3 top-2.5 w-4 h-4 ${isLight ? 'text-gray-400' : 'text-gray-500'}`} />
            <input
              type="text"
              placeholder="Rechercher par nom, email, rôle, organisation..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className={`w-full text-xs py-2 pl-9 pr-4 rounded outline-none border ${isLight ? 'bg-slate-50 text-slate-900 border-gray-300 focus:border-[#1ABB9C]' : 'bg-[#0D2B45] text-white border-white/5 focus:border-[#1ABB9C]'}`}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className={`absolute right-2 top-2 text-[10px] px-1.5 py-0.5 rounded cursor-pointer ${isLight ? 'text-gray-400 hover:text-gray-600' : 'text-gray-500 hover:text-gray-300'}`}
              >✕</button>
            )}
          </div>
          <div className="space-y-3 max-h-[550px] overflow-y-auto pr-1">
            {filteredMembers.map(member => (
              <div key={member.id} className={`p-4 rounded-xl border flex items-start gap-4 justify-between ${isLight ? 'bg-slate-50 border-gray-200 hover:border-slate-400' : 'bg-[#0d2134]/90 border-white/5 hover:border-[#C9A84C]/30'}`}>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className={`font-mono text-[9px] px-2 py-0.5 rounded-full border font-bold uppercase ${member.role === 'moderator' ? 'bg-pink-500/10 text-pink-500 border-pink-500/20' : member.role === 'agent' ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : member.role === 'president' ? 'bg-yellow-500/10 text-yellow-600 border-yellow-500/10' : member.role === 'diplomate' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : member.role === 'representant_region' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' : 'bg-violet-500/10 text-violet-500 border-violet-500/20'}`}>{member.role === 'moderator' ? 'Modérateur' : member.role === 'agent' ? 'Agent de Terrain' : member.role === 'president' ? 'Président' : member.role === 'diplomate' ? 'Diplômate' : member.role === 'representant_region' ? 'Rep Région' : 'Membre ONG'}</span>
                    <span className={`text-[9px] font-mono ${isLight ? 'text-gray-500' : 'text-gray-400'}`}>Enregistré le {member.registeredDate}</span>
                    <span className={`font-mono text-[9px] font-bold ${member.status === 'active' ? 'text-emerald-400' : 'text-rose-400'}`}>● {member.status === 'active' ? 'ACTIF' : 'INACTIF'}</span>
                  </div>
                  <h5 className={`font-heading text-sm font-semibold uppercase ${isLight ? 'text-slate-900' : 'text-white'}`}>{member.name}</h5>
                  <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-[10px] text-gray-500 font-mono">
                    <div><span className="text-gray-400">Email:</span> <span className={isLight ? 'text-slate-800' : 'text-gray-300'}>{member.email}</span></div>
                    {member.phone && <div><span className="text-gray-400">Tél:</span> <span className={isLight ? 'text-slate-800' : 'text-gray-300'}>{member.phone}</span></div>}
                    {member.organization && <div className="sm:col-span-2 mt-1"><span className="text-gray-400">Affiliation:</span> <span className={`${isLight ? 'text-slate-800' : 'text-gray-300'} font-sans font-bold`}>{member.organization}</span></div>}
                    {member.region && <div className="sm:col-span-2"><span className="text-gray-400">Région:</span> <span className={isLight ? 'text-slate-800' : 'text-gray-300'}>{member.region}</span></div>}
                  </div>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  <button onClick={() => { s.setSelectedMemberToEdit(member); s.setMemberFormName(member.name); s.setMemberFormRole(member.role); s.setMemberFormEmail(member.email); s.setMemberFormPhone(member.phone || ''); s.setMemberFormOrg(member.organization || ''); s.setMemberFormStatus(member.status); s.setMemberFormRegion(member.region || ''); s.setIsCreatingMember(false); }} className="text-[#1ABB9C] hover:text-emerald-400 p-1 cursor-pointer"><Edit className="w-3.5 h-3.5" /></button>
                  <button onClick={() => s.handleDeleteMember(member.id)} className="text-rose-400 hover:text-rose-300 p-1 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))}
            {filteredMembers.length === 0 && (
              <div className="text-center py-6 text-gray-500 text-xs font-mono">
                {searchQuery ? 'Aucun membre ne correspond à votre recherche.' : 'Aucun membre enregistré.'}
              </div>
            )}
          </div>
        </div>
        <div className={`lg:col-span-5 p-6 rounded-xl border space-y-4 ${isLight ? 'bg-white border-gray-200' : 'bg-[#1A4A6B]/25 border-white/5'}`}>
          {s.selectedMemberToEdit ? (
            <form onSubmit={s.handleSaveMemberEdits} className="space-y-4 text-xs font-sans">
              <h4 className={`font-heading text-xs font-bold uppercase flex items-center gap-2 border-b border-gray-200/40 pb-2 mb-4 ${isLight ? 'text-slate-900' : 'text-white'}`}><Edit className="w-4 h-4 text-[#1ABB9C]" />Édition : "{s.selectedMemberToEdit.name}"</h4>
              <div><label className={`block text-[10px] font-mono uppercase mb-1 font-bold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>Nom Complet *</label>
                <input type="text" required value={s.selectedMemberToEdit.name} onChange={e => s.setSelectedMemberToEdit({ ...s.selectedMemberToEdit!, name: e.target.value })} className={`w-full border rounded py-2 px-2.5 outline-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} /></div>
              <div>
                <label className={`block text-[10px] font-mono uppercase mb-1 font-bold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>Photo</label>
                <DropZone
                  id="member-edit-photo-upload"
                  fileUrl={s.selectedMemberToEdit.photo}
                  isUploading={s.isUploading}
                  uploadProgress={s.uploadProgress}
                  isSupabaseFile={isSupabaseImage(s.selectedMemberToEdit.photo || '')}
                  themeMode={t}
                  variant="horizontal"
                  emptyLabel="Cliquez ou glissez-déposez une photo"
                  acceptedFormats="PNG, JPEG, WebP"
                  onFile={(f) => s.uploadImageToSupabase(f, (url) => s.setSelectedMemberToEdit({ ...s.selectedMemberToEdit!, photo: url }), 'members', 'member_')}
                  onDelete={() => {
                    const photo = s.selectedMemberToEdit!.photo;
                    if (photo) { s.deleteSupabaseImage(photo); s.setSelectedMemberToEdit({ ...s.selectedMemberToEdit!, photo: undefined }); }
                  }}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className={`block text-[10px] font-mono uppercase mb-1 font-bold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>Rôle</label>
                  <select value={s.selectedMemberToEdit.role} onChange={e => { const v = e.target.value as NgoMember['role']; s.setSelectedMemberToEdit({ ...s.selectedMemberToEdit!, role: v }); }} className={`w-full border rounded py-2 px-2 outline-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-800' : 'bg-[#0D2B45] text-[#C9A84C] border-white/10'}`}>
                    <option value="moderator">Modérateur</option><option value="leadership">Direction</option><option value="agent">Agent de Terrain</option><option value="investigator">Enquêteur</option><option value="member">Membre ONG</option><option value="cooperative">Coopérative</option><option value="president">Président</option><option value="diplomate">Diplômate</option><option value="representant_region">Rep Région</option></select></div>
                <div><label className={`block text-[10px] font-mono uppercase mb-1 font-bold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>Statut</label>
                  <select value={s.selectedMemberToEdit.status} onChange={e => { const v = e.target.value as NgoMember['status']; s.setSelectedMemberToEdit({ ...s.selectedMemberToEdit!, status: v }); }} className={`w-full border rounded py-2 px-2 outline-none font-mono ${isLight ? 'bg-slate-50 border-gray-300 text-slate-800' : 'bg-[#0D2B45] text-[#1ABB9C] border-white/10'}`}>
                    <option value="active">Actif</option><option value="inactive">Inactif</option></select></div>
              </div>
              {s.selectedMemberToEdit.role === 'representant_region' && (
                <div><label className={`block text-[10px] font-mono uppercase mb-1 font-bold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>Région de Côte d'Ivoire *</label>
                  <select value={s.selectedMemberToEdit.region || ''} onChange={e => s.setSelectedMemberToEdit({ ...s.selectedMemberToEdit!, region: e.target.value })} required className={`w-full border rounded py-2 px-2 outline-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`}>
                    <option value="">Sélectionner une région...</option>
                    {CI_REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
                  </select></div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div><label className={`block text-[10px] font-mono uppercase mb-1 font-bold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>Email *</label>
                  <input type="email" required value={s.selectedMemberToEdit.email} onChange={e => s.setSelectedMemberToEdit({ ...s.selectedMemberToEdit!, email: e.target.value })} className={`w-full border rounded py-2 px-2 outline-none font-mono ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} /></div>
                <div><label className={`block text-[10px] font-mono uppercase mb-1 font-bold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>Téléphone</label>
                  <input type="text" value={s.selectedMemberToEdit.phone || ''} onChange={e => s.setSelectedMemberToEdit({ ...s.selectedMemberToEdit!, phone: e.target.value })} className={`w-full border rounded py-2 px-2 outline-none font-mono ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} /></div>
              </div>
              <div><label className={`block text-[10px] font-mono uppercase mb-1 font-bold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>Structure / Affiliation</label>
                <input type="text" value={s.selectedMemberToEdit.organization || ''} onChange={e => s.setSelectedMemberToEdit({ ...s.selectedMemberToEdit!, organization: e.target.value })} className={`w-full border rounded py-2 px-2.5 outline-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} /></div>
              <div className="flex gap-2"><button type="submit" className="flex-grow py-2.5 bg-gradient-to-r from-[#1ABB9C] to-emerald-400 text-white font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer hover:shadow-lg">Enregistrer ⚡</button>
                <button type="button" onClick={() => s.setSelectedMemberToEdit(null)} className={`px-4 py-2.5 border rounded uppercase font-mono text-xs ${isLight ? 'bg-white text-gray-800' : 'bg-[#0d2134] text-white border-white/10 hover:text-red-400'}`}>Annuler</button></div>
            </form>
          ) : s.isCreatingMember ? (
            <form onSubmit={s.handleCreateMember} className="space-y-4 text-xs font-sans">
              <h4 className={`font-heading text-xs font-bold uppercase flex items-center gap-2 border-b border-gray-200/40 pb-2 mb-4 ${isLight ? 'text-slate-900' : 'text-white'}`}><Plus className="w-4 h-4 text-[#1ABB9C]" />Inscrire un Nouveau Membre</h4>
              <div><label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Nom Complet *</label>
                <input type="text" required placeholder="Ex: Madame Soro Salimata" value={s.memberFormName} onChange={e => s.setMemberFormName(e.target.value)} className={`w-full border rounded py-2 px-2.5 outline-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} /></div>
              <div>
                <label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Photo</label>
                <DropZone
                  id="member-create-photo-upload"
                  fileUrl={s.memberFormPhoto}
                  isUploading={s.isUploading}
                  uploadProgress={s.uploadProgress}
                  isSupabaseFile={isSupabaseImage(s.memberFormPhoto)}
                  themeMode={t}
                  variant="horizontal"
                  emptyLabel="Cliquez ou glissez-déposez une photo"
                  acceptedFormats="PNG, JPEG, WebP"
                  onFile={(f) => s.uploadImageToSupabase(f, (url) => s.setMemberFormPhoto(url), 'members', 'member_')}
                  onDelete={() => { s.deleteSupabaseImage(s.memberFormPhoto); s.setMemberFormPhoto(''); }}
                  onClear={() => s.setMemberFormPhoto('')}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Rôle</label>
                  <select value={s.memberFormRole} onChange={e => s.setMemberFormRole(e.target.value)} className={`w-full border rounded py-2 px-2 outline-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-800' : 'bg-[#0D2B45] border-white/10 text-white'}`}>
                    <option value="moderator">Modérateur</option><option value="agent">Agent Terrain</option><option value="member">Membre ONG</option><option value="cooperative">Coopérative</option><option value="president">Président</option><option value="diplomate">Diplômate</option><option value="representant_region">Rep Région</option></select></div>
                <div><label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Statut</label>
                  <select value={s.memberFormStatus} onChange={e => s.setMemberFormStatus(e.target.value)} className={`w-full border rounded py-2 px-2 outline-none font-mono ${isLight ? 'bg-slate-50 border-gray-300 text-slate-805' : 'bg-[#0D2B45] border-white/10 text-white'}`}>
                    <option value="active">Actif ✔</option><option value="inactive">Suspendu ✘</option></select></div>
              </div>
              {s.memberFormRole === 'representant_region' && (
                <div><label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Région de Côte d'Ivoire *</label>
                  <select value={s.memberFormRegion} onChange={e => s.setMemberFormRegion(e.target.value)} required className={`w-full border rounded py-2 px-2 outline-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`}>
                    <option value="">Sélectionner une région...</option>
                    {CI_REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
                  </select></div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Email *</label>
                  <input type="email" required placeholder="contact@liaison.org" value={s.memberFormEmail} onChange={e => s.setMemberFormEmail(e.target.value)} className={`w-full border rounded py-2 px-2 outline-none font-mono ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} /></div>
                <div><label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Téléphone</label>
                  <input type="text" placeholder="+225 07 ..." value={s.memberFormPhone} onChange={e => s.setMemberFormPhone(e.target.value)} className={`w-full border rounded py-2 px-2 outline-none font-mono ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} /></div>
              </div>
              <div><label className="block text-[10px] font-mono uppercase text-gray-400 mb-1 font-bold">Affiliation / Structure</label>
                <input type="text" placeholder="Ex: Coopérative de Bouaké" value={s.memberFormOrg} onChange={e => s.setMemberFormOrg(e.target.value)} className={`w-full border rounded py-2 px-2.5 outline-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] border-white/10 text-white'}`} /></div>
              <div className="flex gap-2"><button type="submit" className="flex-grow py-3 bg-gradient-to-r from-[#1ABB9C] to-emerald-400 text-white font-mono text-xs font-bold uppercase tracking-widest rounded cursor-pointer hover:shadow-xl">Enregistrer le Membre ⚡</button>
                <button type="button" onClick={() => s.setIsCreatingMember(false)} className={`px-4 py-3 border rounded uppercase font-mono text-xs ${isLight ? 'bg-white text-gray-800 border-gray-300' : 'bg-[#0d2134] text-white border-white/10'}`}>Annuler</button></div>
            </form>
          ) : <div className="text-center py-20 text-gray-400 font-mono text-xs space-y-3"><p className="text-[#1ABB9C] font-bold">Espace Membres :</p><p className="max-w-xs mx-auto leading-relaxed text-[11px]">Sélectionnez un membre pour éditer son profil, ou cliquez sur "Nouveau Membre" pour inscrire un collaborateur.</p></div>}
        </div>
      </div>
    </div>
  );
}
