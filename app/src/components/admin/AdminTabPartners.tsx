import { Trash2, Edit, Users, Building2, Megaphone, PieChart as PieChartIcon } from 'lucide-react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { SafeChartContainer } from '../SafeChartContainer';
import { isSupabaseImage, deleteFromSupabase } from '../../lib/upload';
import type { AdminState } from './useAdminState';
import DropZone from '../ui/DropZone';

const COLORS = ['#1ABB9C', '#C9A84C', '#3498DB', '#E74C3C', '#9B59B6', '#F39C12'];

export default function AdminTabPartners({ s }: { s: AdminState }) {
  const t = s.themeMode;
  const isLight = t === 'light';
  const cardBg = isLight ? 'bg-white' : 'bg-[#1A4A6B]/20';
  const mutedText = isLight ? 'text-gray-500' : 'text-gray-400';
  const gridColor = isLight ? '#f0f0f0' : '#2A3F54';

  // --- Chart data ---
  const typeData = (() => {
    const map: Record<string, number> = {};
    s.partnersList.forEach(p => {
      const type = p.type || 'unknown';
      map[type] = (map[type] || 0) + 1;
    });
    const labels: Record<string, string> = {
      institutionnel: 'Institutionnel',
      financier: 'Financier',
      technique: 'Technique',
      media: 'Média',
    };
    const data = Object.entries(map).map(([key, value]) => ({ name: labels[key] || key, value }));
    return data;
  })();

  const totalPartners = s.partnersList.length;
  const totalPending = s.pendingPartners.length;
  const typeCount = Object.keys(typeData).length;

  return (
    <div className="space-y-8 animate-in duration-300" id="partners-moderator">
      {/* Pending requests */}
      <div className={`p-6 rounded-xl border space-y-4 ${isLight ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/20 border-[#C9A84C]/20'}`}>
        <div className={`flex justify-between items-center border-b pb-2 ${isLight ? 'border-gray-150' : 'border-white/5'}`}>
          <h4 className={`font-heading text-sm uppercase font-semibold ${isLight ? 'text-indigo-950' : 'text-[#C9A84C]'}`}>Demandes de Cooptations en Attente</h4>
          <span className="text-[10px] font-mono text-amber-500 font-bold uppercase">{s.pendingPartners.length} Demandes</span>
        </div>
        {s.pendingPartners.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {s.pendingPartners.map(item => (
              <div key={item.id} className={`p-4 rounded-xl border space-y-3.5 text-xs ${isLight ? 'bg-slate-50 border-gray-200' : 'bg-[#0d2134]/90 border-white/10'}`}>
                <div className={`flex justify-between items-start gap-2 border-b pb-2 ${isLight ? 'border-gray-200' : 'border-white/5'}`}>
                  <div><strong className={`uppercase font-heading block text-[13px] ${isLight ? 'text-slate-900' : 'text-white'}`}>{item.company}</strong>
                    <span className="text-[9px] font-mono text-gray-500">Dossier par {item.contact} · {item.date}</span></div>
                  <span className="px-2 py-0.5 rounded bg-[#C9A84C]/20 text-[#C9A84C] font-mono text-[9px] uppercase font-bold shrink-0">{item.type}</span>
                </div>
                <p className={`font-serif italic text-[11px] leading-relaxed ${isLight ? 'text-slate-700' : 'text-gray-300'}`}>« {item.msg} »</p>
                <div className={`flex gap-2 justify-end pt-2 border-t font-mono text-[9px] ${isLight ? 'border-gray-200' : 'border-white/5'}`}>
                  <button onClick={() => s.handleModeratePartner(item.id, 'decline')} className="px-2.5 py-1.5 bg-rose-500/10 text-rose-500 hover:bg-rose-500/20 font-bold uppercase rounded cursor-pointer">Décliner</button>
                  <button onClick={() => s.handleModeratePartner(item.id, 'approve')} className="px-3.5 py-1.5 bg-emerald-500 text-white font-bold uppercase rounded cursor-pointer hover:shadow-md">Valider et Coopter ✔</button>
                </div>
              </div>
            ))}
          </div>
        ) : <div className="text-center py-6 text-gray-400 font-mono text-xs">Aucun dossier en attente.</div>}
      </div>

      {/* --- KPI Row --- */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className={`${cardBg} p-4 rounded-xl border ${isLight ? 'border-gray-200' : 'border-white/5'} flex items-center gap-4`}>
          <div className="p-3 rounded-lg bg-[#1ABB9C]/10 text-[#1ABB9C]"><Users className="w-5 h-5" /></div>
          <div><p className={`text-[9px] font-mono uppercase ${mutedText}`}>Partenaires</p><p className="text-xl font-bold">{totalPartners}</p></div>
        </div>
        <div className={`${cardBg} p-4 rounded-xl border ${isLight ? 'border-gray-200' : 'border-white/5'} flex items-center gap-4`}>
          <div className="p-3 rounded-lg bg-[#C9A84C]/10 text-[#C9A84C]"><PieChartIcon className="w-5 h-5" /></div>
          <div><p className={`text-[9px] font-mono uppercase ${mutedText}`}>Types</p><p className="text-xl font-bold">{typeCount}</p></div>
        </div>
        <div className={`${cardBg} p-4 rounded-xl border ${isLight ? 'border-gray-200' : 'border-white/5'} flex items-center gap-4`}>
          <div className="p-3 rounded-lg bg-amber-500/10 text-amber-500"><Megaphone className="w-5 h-5" /></div>
          <div><p className={`text-[9px] font-mono uppercase ${mutedText}`}>En Attente</p><p className="text-xl font-bold">{totalPending}</p></div>
        </div>
        <div className={`${cardBg} p-4 rounded-xl border ${isLight ? 'border-gray-200' : 'border-white/5'} flex items-center gap-4`}>
          <div className="p-3 rounded-lg bg-violet-500/10 text-violet-500"><Building2 className="w-5 h-5" /></div>
          <div><p className={`text-[9px] font-mono uppercase ${mutedText}`}>Institutionnels</p><p className="text-xl font-bold">{(s.partnersList.filter(p => p.type === 'institutionnel').length)}</p></div>
        </div>
      </div>

      {/* --- Charts Row --- */}
      {typeData.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* PieChart: Répartition par Type */}
          <div className={`${cardBg} p-5 rounded-xl border ${isLight ? 'border-gray-200 shadow-sm' : 'border-white/5'}`}>
            <h4 className={`font-heading text-[10px] font-bold uppercase tracking-wider mb-4 flex items-center gap-2 ${isLight ? 'text-slate-700' : 'text-[#C9A84C]'}`}>
              <PieChartIcon className="w-4 h-4 text-[#C9A84C]" /> Répartition par Type
            </h4>
            <SafeChartContainer className="h-48 min-h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={typeData} cx="50%" cy="50%" outerRadius={70} dataKey="value" label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}>
                    {typeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </SafeChartContainer>
          </div>

          {/* BarChart: Partenaires par Type */}
          <div className={`${cardBg} p-5 rounded-xl border ${isLight ? 'border-gray-200 shadow-sm' : 'border-white/5'}`}>
            <h4 className={`font-heading text-[10px] font-bold uppercase tracking-wider mb-4 flex items-center gap-2 ${isLight ? 'text-slate-700' : 'text-[#C9A84C]'}`}>
              <Building2 className="w-4 h-4 text-[#C9A84C]" /> Partenaires par Type
            </h4>
            <SafeChartContainer className="h-48 min-h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={typeData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {typeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </SafeChartContainer>
          </div>
        </div>
      )}

      {/* Partners list + Form side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Accredited partners list */}
        <div className={`lg:col-span-12 xl:col-span-7 p-6 rounded-xl border space-y-4 ${isLight ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/20 border-white/5'}`}>
          <h4 className={`font-heading text-xs font-bold uppercase tracking-wider border-b pb-2 ${isLight ? 'border-gray-150 text-indigo-900' : 'border-white/5 text-[#C9A84C]'}`}>Liste des Partenaires Accrédités</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {s.partnersList.map(p => (
              <div key={p.id} className={`p-3 border rounded-xl flex items-center gap-3 justify-between ${isLight ? 'bg-slate-50 border-gray-200' : 'bg-[#0d2134]/90 border-white/5'}`}>
                <div className="flex items-center gap-2.5 min-w-0">
                  {p.logo ? (
                    <img src={p.logo} alt="Logo" className="w-8 h-8 rounded-full border border-white/10 object-cover shrink-0" referrerPolicy="no-referrer" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-[#C9A84C]/20 flex items-center justify-center text-[#C9A84C] font-mono text-[10px] font-bold shrink-0">
                      {p.name.charAt(0)}
                    </div>
                  )}
                  <div className="min-w-0"><h5 className={`font-heading text-xs font-semibold truncate uppercase ${isLight ? 'text-slate-900' : 'text-white'}`}>{p.name}</h5>
                    <span className="text-[9px] text-[#C9A84C] font-mono uppercase block">{p.type}</span></div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={() => s.setEditingPartner(p)} className="text-[#1ABB9C] hover:text-emerald-400 p-1 cursor-pointer"><Edit className="w-3.5 h-3.5" /></button>
                  <button onClick={() => s.handleDeletePartner(p.id)} className="text-rose-400 hover:text-rose-300 p-1 cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right column: Edit form or Create form */}
        <div className={`lg:col-span-12 xl:col-span-5 p-6 rounded-xl border space-y-4 ${isLight ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/25 border-white/5'}`}>
          {s.editingPartner ? (
            /* Edit form */
            <form onSubmit={s.handleUpdatePartner} className="space-y-4 text-xs font-sans">
              <h4 className={`font-heading text-xs font-bold uppercase flex items-center gap-2 border-b pb-2 ${isLight ? 'border-gray-150 text-slate-800' : 'border-white/5 text-white'}`}>
                <Edit className="w-4 h-4 text-[#1ABB9C]" /> Modifier : {s.editingPartner.name}
              </h4>

              <div><label className={`block text-[10px] font-mono uppercase mb-1 font-bold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>Dénomination Légale *</label>
                <input type="text" required value={s.editingPartner.name} onChange={e => s.setEditingPartner({ ...s.editingPartner!, name: e.target.value })}
                  className={`w-full border rounded py-2 px-2.5 outline-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-white border-white/10'}`} />
              </div>

              <div><label className={`block text-[10px] font-mono uppercase mb-1 font-bold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>Type d'alliance</label>
                <select value={s.editingPartner.type} onChange={e => s.setEditingPartner({ ...s.editingPartner!, type: e.target.value as any })}
                  className={`w-full border rounded py-2 px-2 outline-none font-mono ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-white border-white/10'}`}>
                  <option value="institutionnel">Institutionnel</option><option value="financier">Financier</option><option value="technique">Technique</option><option value="media">Média</option>
                </select>
              </div>

              <div><label className={`block text-[10px] font-mono uppercase mb-1 font-bold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>Logo / Image</label>
                <DropZone
                  id="edit-partner-logo"
                  fileUrl={s.editingPartner.logo}
                  isUploading={s.isUploading}
                  uploadProgress={s.partnerUploadProgress}
                  isSupabaseFile={isSupabaseImage(s.editingPartner.logo)}
                  themeMode={t}
                  variant="horizontal"
                  filledLabel={s.editingPartner.name}
                  acceptedFormats="PNG, JPEG, WebP, GIF, SVG"
                  onFile={(f) => s.uploadImageToSupabase(f, (url) => s.setEditingPartner({ ...s.editingPartner!, logo: url }), 'partners', 'partner_')}
                  onClear={() => s.setEditingPartner({ ...s.editingPartner!, logo: '' })}
                  onDelete={() => { if (s.editingPartner?.logo) { deleteFromSupabase(s.editingPartner.logo); s.setEditingPartner({ ...s.editingPartner!, logo: '' }); } }}
                />
              </div>

              <div><label className={`block text-[10px] font-mono uppercase mb-1 font-bold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>Lien Web</label>
                <input type="text" value={s.editingPartner.website || ''} onChange={e => s.setEditingPartner({ ...s.editingPartner!, website: e.target.value })}
                  className={`w-full border rounded py-2 px-2.5 outline-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-white border-white/10'}`} />
              </div>

              <div className="flex gap-2">
                <button type="submit" className="flex-grow py-2.5 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer hover:shadow-lg">Enregistrer ⚡</button>
                <button type="button" onClick={() => s.setEditingPartner(null)}
                  className={`px-4 py-2.5 rounded uppercase font-mono text-xs ${isLight ? 'bg-gray-100 text-slate-700' : 'bg-[#0d2134] text-white border border-white/10 hover:text-red-400'}`}>Annuler</button>
              </div>
            </form>
          ) : (
            /* Create form */
            <form onSubmit={s.handleRegisterNewPartner} className="space-y-4 text-xs font-sans">
              <h4 className={`font-heading text-xs font-bold uppercase border-b pb-2 ${isLight ? 'border-gray-150 text-slate-800' : 'border-white/5 text-white'}`}>Saisir un Nouveau Partenaire en Direct</h4>

              <div><label className={`block text-[10px] font-mono uppercase mb-1 font-bold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>Dénomination Légale *</label>
                <input type="text" required value={s.newPartnerName} onChange={e => s.setNewPartnerName(e.target.value)} placeholder="Ex: West Africa Food Corp"
                  className={`w-full border rounded py-2 px-2.5 outline-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-white border-white/10'}`} />
              </div>

              <div><label className={`block text-[10px] font-mono uppercase mb-1 font-bold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>Type d'alliance</label>
                <select value={s.newPartnerType} onChange={e => s.setNewPartnerType(e.target.value)}
                  className={`w-full border rounded py-2 px-2 outline-none font-mono ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-white border-white/10'}`}>
                  <option value="institutionnel">Institutionnel</option><option value="financier">Financier</option><option value="technique">Technique</option><option value="media">Média</option>
                </select>
              </div>

              {/* Image upload with drag & drop */}
              <div><label className={`block text-[10px] font-mono uppercase mb-1 font-bold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>Logo / Image</label>
                <DropZone
                  id="create-partner-logo"
                  fileUrl={s.newPartnerLogo}
                  isUploading={s.isUploading}
                  uploadProgress={s.partnerUploadProgress}
                  isSupabaseFile={isSupabaseImage(s.newPartnerLogo)}
                  themeMode={t}
                  variant="horizontal"
                  emptyLabel="Cliquez ou glissez-déposez un logo"
                  acceptedFormats="PNG, JPEG, WebP, GIF, SVG"
                  onFile={(f) => s.uploadImageToSupabase(f, s.setNewPartnerLogo, 'partners', 'partner_')}
                  onClear={() => s.setNewPartnerLogo('')}
                  onDelete={() => { if (s.newPartnerLogo) { deleteFromSupabase(s.newPartnerLogo); s.setNewPartnerLogo(''); } }}
                />
              </div>

              <div><label className={`block text-[10px] font-mono uppercase mb-1 font-bold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>Lien Web</label>
                <input type="text" value={s.newPartnerWebsite} onChange={e => s.setNewPartnerWebsite(e.target.value)} placeholder="https://partner.com"
                  className={`w-full border rounded py-2 px-2 outline-none font-mono ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-white border-white/10'}`} />
              </div>

              <button type="submit" className="w-full py-2.5 bg-[#C9A84C] text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer hover:shadow-lg">Valider le Partenariat Direct ⚡</button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
