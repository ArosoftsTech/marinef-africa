import { RefreshCw, ChevronLeft, ChevronRight, ShieldCheck } from 'lucide-react';
import type { AdminState } from './useAdminState';

const ACTION_LABELS: Record<string, { label: string; cls: string }> = {
  UPSERT: { label: 'Modification', cls: 'bg-sky-500/15 text-sky-500' },
  DELETE: { label: 'Suppression', cls: 'bg-red-500/15 text-red-400' },
  MEDIA_UPLOAD: { label: 'Upload média', cls: 'bg-emerald-500/15 text-emerald-500' },
  MEDIA_UPDATE: { label: 'Média modifié', cls: 'bg-amber-500/15 text-amber-500' },
  MEDIA_DELETE: { label: 'Média supprimé', cls: 'bg-red-500/15 text-red-400' },
};

const TABLE_LABELS: Record<string, string> = {
  mission_axes: "Axes d'action",
  testimonials: 'Témoignages',
  charte_impact: 'Charte d\'impact',
  pages_libres: 'Pages libres',
  settings: 'Paramètres',
  media_library: 'Médiathèque',
  projects: 'Programmes',
  blog_posts: 'Dépêches',
  partners: 'Partenaires',
  hero_slides: 'Carrousel',
  timeline_events: 'Ligne de vie',
  organigram_members: 'Organigramme',
  governance_council: 'Conseil',
  reports: 'Rapports',
};

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' });
  } catch {
    return iso;
  }
}

export default function AdminTabAudit({ s }: { s: AdminState }) {
  const t = s.themeMode;
  const inputCls = `w-full border rounded py-2 px-2.5 outline-none text-xs ${t === 'light' ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-gray-300 border-white/10'}`;
  const labelCls = `block text-[10px] font-mono uppercase mb-1 font-semibold ${t === 'light' ? 'text-slate-600' : 'text-gray-400'}`;
  const cardCls = `${t === 'light' ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/20 border-white/5'}`;

  const totalPages = Math.max(1, Math.ceil(s.auditTotal / s.auditPageSize));

  return (
    <div className="space-y-6 animate-in duration-300" id="audit-editor">
      <div className={`p-6 rounded-xl border space-y-4 ${cardCls}`}>
        <div className={`border-b pb-2 flex items-center justify-between ${t === 'light' ? 'border-gray-150' : 'border-white/5'}`}>
          <div>
            <h4 className={`font-heading text-sm uppercase font-semibold flex items-center gap-2 ${t === 'light' ? 'text-indigo-900' : 'text-[#C9A84C]'}`}>
              <ShieldCheck className="w-4 h-4" /> Journal d'Audit
            </h4>
            <p className={`text-[10px] font-mono ${t === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>{s.auditTotal} entrées · Toutes les modifications admin sont tracées</p>
          </div>
          <button onClick={() => s.fetchAudit(s.auditPage, s.auditTableFilter, s.auditActionFilter)}
            className="p-2 rounded-lg border border-[#C9A84C]/40 text-[#C9A84C] hover:bg-[#C9A84C]/10 transition-colors cursor-pointer" title="Rafraîchir">
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Filters */}
        <div className="flex gap-2 items-end">
          <div className="w-56">
            <label className={labelCls}>Table</label>
            <select value={s.auditTableFilter} onChange={e => s.setAuditTableFilter(e.target.value)} className={inputCls}>
              <option value="">Toutes les tables</option>
              {Object.entries(TABLE_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
          <div className="w-44">
            <label className={labelCls}>Action</label>
            <select value={s.auditActionFilter} onChange={e => s.setAuditActionFilter(e.target.value)} className={inputCls}>
              <option value="">Toutes les actions</option>
              {Object.entries(ACTION_LABELS).map(([value, { label }]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </div>
          <button onClick={s.applyAuditFilters}
            className="px-4 py-2 bg-[#C9A84C] hover:bg-[#E8D5A3] text-[#0D2B45] rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer">
            Filtrer
          </button>
        </div>

        {/* Table */}
        <div className={`rounded-lg border overflow-hidden ${t === 'light' ? 'border-gray-200' : 'border-white/5'}`}>
          <table className="w-full text-xs font-sans">
            <thead className={t === 'light' ? 'bg-slate-50' : 'bg-[#0d2134]'}>
              <tr className={`text-left font-mono text-[9px] uppercase ${t === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>
                <th className="px-3 py-2">Date</th>
                <th className="px-3 py-2">Action</th>
                <th className="px-3 py-2">Table</th>
                <th className="px-3 py-2">Enregistrement</th>
                <th className="px-3 py-2">Par</th>
              </tr>
            </thead>
            <tbody>
              {s.auditList.map((entry) => {
                const actionInfo = ACTION_LABELS[entry.action] || { label: entry.action, cls: 'bg-gray-500/15 text-gray-400' };
                return (
                  <tr key={entry.id} className={`border-t ${t === 'light' ? 'border-gray-100 hover:bg-slate-50' : 'border-white/5 hover:bg-[#0d2134]/50'}`}>
                    <td className={`px-3 py-2 font-mono text-[10px] whitespace-nowrap ${t === 'light' ? 'text-slate-600' : 'text-gray-400'}`}>{formatDate(entry.edited_at)}</td>
                    <td className="px-3 py-2">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-mono uppercase font-bold ${actionInfo.cls}`}>{actionInfo.label}</span>
                    </td>
                    <td className={`px-3 py-2 ${t === 'light' ? 'text-slate-700' : 'text-gray-300'}`}>{TABLE_LABELS[entry.table_name] || entry.table_name}</td>
                    <td className={`px-3 py-2 font-mono text-[10px] truncate max-w-[200px] ${t === 'light' ? 'text-slate-500' : 'text-gray-500'}`} title={entry.record_id}>
                      {entry.new_values?.title ? String(entry.new_values.title) : entry.record_id}
                    </td>
                    <td className={`px-3 py-2 text-[10px] truncate max-w-[160px] ${t === 'light' ? 'text-slate-600' : 'text-gray-400'}`}>{entry.edited_by || '—'}</td>
                  </tr>
                );
              })}
              {s.auditList.length === 0 && (
                <tr>
                  <td colSpan={5} className={`px-3 py-10 text-center font-mono text-xs ${t === 'light' ? 'text-slate-500' : 'text-gray-500'}`}>
                    {s.auditLoading ? 'Chargement…' : 'Aucune entrée d\'audit pour ces filtres.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between">
          <span className={`text-[10px] font-mono ${t === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>
            Page {s.auditPage + 1} / {totalPages}
          </span>
          <div className="flex gap-2">
            <button onClick={() => s.goToAuditPage(s.auditPage - 1)} disabled={s.auditPage === 0}
              className="p-2 rounded-lg border border-[#C9A84C]/40 text-[#C9A84C] hover:bg-[#C9A84C]/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer">
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => s.goToAuditPage(s.auditPage + 1)} disabled={s.auditPage + 1 >= totalPages}
              className="p-2 rounded-lg border border-[#C9A84C]/40 text-[#C9A84C] hover:bg-[#C9A84C]/10 disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer">
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
