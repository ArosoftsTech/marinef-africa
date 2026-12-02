import { useMemo } from 'react';
import { Save } from 'lucide-react';
import {
  ResponsiveContainer,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  PieChart, Pie, Cell,
  BarChart, Bar,
} from 'recharts';
import { SafeChartContainer } from '../../components/SafeChartContainer';
import type { AdminState } from './useAdminState';

const COLORS = ['#1ABB9C', '#C9A84C', '#1A4A6B', '#E8D5A3', '#8B5CF6', '#F59E0B'];
const PIECHART_COLORS = ['#C9A84C', '#1ABB9C', '#1A4A6B', '#E8D5A3', '#8B5CF6'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0D2B45] border border-[#C9A84C]/40 p-3 rounded-lg shadow-xl font-mono text-[10px] space-y-1">
        <p className="font-bold text-[#C9A84C] border-b border-white/10 pb-1 mb-1">{label || payload[0].name}</p>
        {payload.map((entry: any, i: number) => (
          <p key={i} className="flex justify-between gap-4">
            <span className="text-gray-300">{entry.name}:</span>
            <span className="text-white font-bold">
              {typeof entry.value === 'number' ? `${entry.value.toLocaleString('fr-FR')}${entry.name.includes('€') ? ' €' : ''}` : entry.value}
            </span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function AdminTabStats({ s }: { s: AdminState }) {
  const t = s.themeMode;
  const isLight = t === 'light';

  // ── Derived chart data ───────────────────────────────────
  const { partnerTypeData, memberRoleData, fundingData } = useMemo(() => {
    // Partner types aggregation
    const typeMap = new Map<string, number>();
    s.partnersList.forEach(p => {
      if (!p.type) return;
      typeMap.set(p.type, (typeMap.get(p.type) || 0) + 1);
    });
    const partnerTypeData = Array.from(typeMap.entries()).map(([name, value]) => ({ name, value }));

    // Member roles aggregation (excluding cooperatives)
    const roleMap = new Map<string, number>();
    s.ngoMembers.filter((m: any) => m.role !== 'cooperative').forEach(m => {
      roleMap.set(m.role, (roleMap.get(m.role) || 0) + 1);
    });
    const memberRoleData = Array.from(roleMap.entries()).map(([name, value]) => ({ name, value }));

    // Funding distribution from CampaignStats — aucune valeur inventée.
    const fundingData = (s.kpis.fundingDistribution || [])
      .filter(d => d && typeof d.label === 'string' && Number(d.count) > 0)
      .map(d => ({ name: d.label, value: Number(d.count) }));

    return { partnerTypeData, memberRoleData, fundingData };
  }, [s.partnersList, s.ngoMembers, s.kpis.fundingDistribution]);

  const totalMembers = s.ngoMembers.filter((m: any) => m.role !== 'cooperative').length;
  const totalCooperatives = s.ngoMembers.filter((m: any) => m.role === 'cooperative').length;

  const roleLabels: Record<string, string> = {
    moderator: 'Modérateur',
    agent: 'Agent Terrain',
    member: 'Membre ONG',
    president: 'Président',
    investigator: 'Enquêteur',
    leadership: 'Direction',
  };

  const partnerTypeLabels: Record<string, string> = {
    institutionnel: 'Institutionnel',
    financier: 'Financier',
    technique: 'Technique',
    media: 'Média',
  };

  const mutedText = isLight ? '#71717a' : '#9CA3AF';
  const gridColor = isLight ? '#e4e4e7' : '#ffffff15';
  const cardBg = isLight ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#2A3F54]/40 border-white/5';
  const innerCardBg = isLight ? 'bg-white border-gray-200 shadow-md' : 'bg-[#2A3F54]/30 border-white/5';

  return (
    <div className="space-y-8 animate-in duration-300" id="stats-dashboard">
      {/* ── KPI Banner ────────────────────────────────────── */}
      <section className={`grid grid-cols-2 md:grid-cols-6 gap-4 p-4 rounded-xl border transition-colors duration-300 ${cardBg}`}>
        {[
          { label: 'Capitaux déclarés', value: `${s.kpis.capitaux.toLocaleString('fr-FR')} €`,
            color: 'text-[#1ABB9C]' },
          { label: 'Boursières CFAE', value: `${s.kpis.boursesCount}` },
          { label: 'Agricultrices MBD', value: `${s.kpis.agricultricesCount}` },
          { label: 'Partenaires', value: `${s.partnersList.length}` },
          { label: 'Dons affichés', value: `${s.transactions.length}` },
          { label: 'Notes d’audit', value: s.kpis.auditNotes ? 'Renseignées' : 'Non renseignées',
            color: 'text-[#E8D5A3]' },
        ].map((kpi, i) => (
          <div key={i} className={`text-center py-1 ${i < 5 ? `md:border-r ${isLight ? 'border-gray-150' : 'border-white/5'}` : ''}`}>
            <span className={`font-mono text-[10px] uppercase font-bold block mb-1 ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>{kpi.label}</span>
            <span className={`text-lg md:text-xl font-mono font-extrabold block ${kpi.color || (isLight ? 'text-slate-800' : 'text-white')}`}>{kpi.value}</span>
          </div>
        ))}
      </section>

      {/* ── Charts Row 1: Funding Growth + Funding Distribution ── */}
      <div className={`grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 rounded-xl border ${innerCardBg}`}>
        {/* Historique : aucune série annuelle n'est enregistrée en base. */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div>
              <h3 className={`font-heading text-base font-bold uppercase tracking-wide ${isLight ? 'text-slate-900' : 'text-white'}`}>Croissance des Indicateurs</h3>
              <p className={`text-xs font-mono ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>Évolution annuelle des capitaux, bourses et agricultrices</p>
            </div>
            <div className={`px-3 py-1 rounded font-mono text-[10px] border ${isLight ? 'bg-slate-50 border-gray-250 text-slate-600' : 'bg-[#2A3F54] border-white/10 text-gray-300'}`}>
              Aucun historique
            </div>
          </div>
          <div className={`h-64 min-h-[200px] flex flex-col items-center justify-center text-center rounded-lg border border-dashed px-6 ${isLight ? 'border-gray-300 bg-slate-50' : 'border-white/15 bg-[#0D2B45]/40'}`}>
            <p className={`text-sm font-semibold ${isLight ? 'text-slate-700' : 'text-gray-200'}`}>
              Aucun historique annuel enregistré
            </p>
            <p className={`text-xs mt-2 max-w-sm ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
              Les valeurs actuelles sont saisies dans l’éditeur ci-dessous. Aucune
              projection n’est affichée tant qu’un historique réel n’est pas disponible.
            </p>
          </div>
        </div>

        {/* PieChart: Répartition des financements */}
        <div className={`lg:col-span-5 p-4 rounded-xl border space-y-3 ${isLight ? 'bg-slate-50 border-gray-200' : 'bg-[#2A3F54]/40 border-white/5'}`}>
          <h4 className={`font-heading text-xs font-bold uppercase tracking-wider border-b pb-2 ${isLight ? 'text-slate-800 border-gray-200' : 'text-white border-white/10'}`}>
            Répartition des Financements
          </h4>
          {fundingData.length === 0 ? (
            <div className={`h-56 min-h-[200px] flex items-center justify-center text-center px-4 rounded-lg border border-dashed ${isLight ? 'border-gray-300 bg-white' : 'border-white/15 bg-[#0D2B45]/40'}`}>
              <p className={`text-xs ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
                Aucune répartition de financement enregistrée.
              </p>
            </div>
          ) : (
          <SafeChartContainer className="h-56 min-h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={fundingData}
                  cx="50%" cy="50%"
                  innerRadius={50} outerRadius={80}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {fundingData.map((_, idx) => (
                    <Cell key={idx} fill={PIECHART_COLORS[idx % PIECHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} formatter={(value: any) => `${(Number(value) / 1000).toFixed(0)}k €`} />
                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  wrapperStyle={{ fontSize: '8px', fontFamily: 'monospace' }}
                  formatter={(value: string) => value.length > 28 ? `${value.substring(0, 26)}...` : value}
                />
              </PieChart>
            </ResponsiveContainer>
          </SafeChartContainer>
          )}
        </div>
      </div>

      {/* ── Charts Row 2: Members by Role + Partners by Type ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* BarChart: Membres par rôle */}
        <div className={`p-5 rounded-xl border space-y-3 ${cardBg}`}>
          <h4 className={`font-heading text-xs font-bold uppercase tracking-wider border-b pb-2 ${isLight ? 'text-slate-800 border-gray-200' : 'text-white border-white/10'}`}>
            Membres par Rôle ({totalMembers})
          </h4>
          <SafeChartContainer className="h-52 min-h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={memberRoleData} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 9, fill: mutedText }}
                  tickFormatter={(v: string) => roleLabels[v] || v}
                />
                <YAxis tick={{ fontSize: 9, fill: mutedText }} allowDecimals={false} />                  <Tooltip
                    content={<CustomTooltip />}
                    formatter={(value: any, name: any) => [Number(value), roleLabels[name as string] || name]}
                  />
                <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={50}>
                  {memberRoleData.map((_, idx) => (
                    <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </SafeChartContainer>
          <div className="flex flex-wrap gap-3 text-[9px] font-mono justify-center">
            {s.ngoMembers.filter((m: any) => m.role !== 'cooperative').length > 0 && (
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#1ABB9C]" /> Membres: {totalMembers}
              </span>
            )}
            {totalCooperatives > 0 && (
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-[#C9A84C]" /> Coopératives: {totalCooperatives}
              </span>
            )}
            <span className="flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-[#1A4A6B]" /> Dirigeants: {s.countryLeaders.length}
            </span>
          </div>
        </div>

        {/* PieChart: Partenaires par type */}
        <div className={`p-5 rounded-xl border space-y-3 ${cardBg}`}>
          <h4 className={`font-heading text-xs font-bold uppercase tracking-wider border-b pb-2 ${isLight ? 'text-slate-800 border-gray-200' : 'text-white border-white/10'}`}>
            Partenaires par Type ({s.partnersList.length})
          </h4>
          <SafeChartContainer className="h-52 min-h-[200px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={partnerTypeData}
                  cx="50%" cy="50%"
                  innerRadius={45} outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {partnerTypeData.map((_, idx) => (
                    <Cell key={idx} fill={PIECHART_COLORS[idx % PIECHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  content={<CustomTooltip />}
                  formatter={(value: any, name: any) => [Number(value), partnerTypeLabels[name as string] || name]}
                />
                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  wrapperStyle={{ fontSize: '9px', fontFamily: 'monospace' }}
                  formatter={(value: string) => partnerTypeLabels[value] || value}
                />
              </PieChart>
            </ResponsiveContainer>
          </SafeChartContainer>
        </div>
      </div>

      {/* ── KPI Editor ────────────────────────────────────── */}
      <form onSubmit={s.handleSaveStats} className={`p-6 rounded-xl border space-y-6 ${cardBg.replace('shadow-sm', '')}`}>
        <div className={`flex justify-between items-center border-b pb-3 ${isLight ? 'border-gray-150' : 'border-white/5'}`}>
          <h4 className={`font-heading text-sm uppercase font-semibold ${isLight ? 'text-indigo-900' : 'text-white'}`}>Édition des Indicateurs et Objectifs Publics</h4>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { label: 'Capitaux Accumulés (€)', key: 'capitaux' as const, type: 'number' },
            { label: 'Nombre de Boursières scolaires (CFAE)', key: 'boursesCount' as const, type: 'number' },
            { label: 'Agricultrices de Microcrédits actifs (MBD)', key: 'agricultricesCount' as const, type: 'number' },
          ].map(field => (
            <div key={field.key}>
              <label className={`block text-[10px] font-mono uppercase mb-1.5 font-bold ${isLight ? 'text-slate-600' : 'text-gray-400'}`} htmlFor={`kpi-${field.key}`}>{field.label}</label>
              <input id={`kpi-${field.key}`} name={field.key} type={field.type} value={s.kpis[field.key] as number}
                onChange={(e) => s.setKpis({ ...s.kpis, [field.key]: Number(e.target.value) })}
                className={`w-full font-mono font-bold border rounded py-2 px-3 outline-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900 focus:border-[#1ABB9C]' : 'bg-[#0D2B45] text-[#C9A84C] border-white/10 focus:border-[#C9A84C]'}`} />
            </div>
          ))}
        </div>
        <div>
          <label className={`block text-[10px] font-mono uppercase mb-1.5 font-bold ${isLight ? 'text-slate-600' : 'text-gray-400'}`} htmlFor="kpi-auditNotes">Notes réglementaires d'Audit & Compliance</label>
          <input id="kpi-auditNotes" name="auditNotes" type="text" value={s.kpis.auditNotes}
            onChange={(e) => s.setKpis({ ...s.kpis, auditNotes: e.target.value })}
            className={`w-full border rounded py-2.5 px-3 outline-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900 focus:border-[#1ABB9C]' : 'bg-[#0D2B45] text-gray-300 border-white/10 focus:border-[#C9A84C]'}`} />
        </div>
        <div className="flex justify-end pt-3">
          <button type="submit" className="py-2.5 px-6 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-mono text-[11px] font-bold uppercase rounded cursor-pointer hover:shadow-lg flex items-center gap-1.5">
            <Save className="w-3.5 h-3.5" /><span>Enregistrer les Indicateurs Globaux</span>
          </button>
        </div>
      </form>
    </div>
  );
}
