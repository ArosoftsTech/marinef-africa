import { useMemo } from 'react';
import { TrendingUp, DollarSign, CheckCircle, Users } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import DropZone from '../ui/DropZone';
import { isSupabaseImage } from '../../lib/upload';
import { SafeChartContainer } from '../../components/SafeChartContainer';
import type { AdminState } from './useAdminState';
import ReportBlockEditor from './ReportBlockEditor';

const COLORS = ['#1ABB9C', '#C9A84C', '#1A4A6B', '#E8D5A3', '#8B5CF6', '#F59E0B'];
const PIECHART_COLORS = ['#1ABB9C', '#C9A84C', '#1A4A6B', '#E8D5A3', '#8B5CF6'];

/** Parse a budget string like "450 000 EUR" into a number */
function parseBudget(budget: string): number {
  return parseFloat(budget.replace(/[^0-9,]/g, '').replace(',', '.')) || 0;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0D2B45] border border-[#C9A84C]/40 p-3 rounded-lg shadow-xl font-mono text-[10px] space-y-1">
        <p className="font-bold text-[#C9A84C] border-b border-white/10 pb-1 mb-1">{label || payload[0].name}</p>
        {payload.map((entry: any, i: number) => (
          <p key={i} className="flex justify-between gap-4">
            <span className="text-gray-300">{entry.name}:</span>
            <span className="text-white font-bold">
              {typeof entry.value === 'number'
                ? `${entry.value.toLocaleString('fr-FR')}${entry.name.includes('€') || entry.dataKey === 'budget' ? ' €' : entry.dataKey === 'progress' ? '%' : ''}`
                : entry.value}
            </span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function AdminTabProjects({ s }: { s: AdminState }) {
  const t = s.themeMode;
  const isLight = t === 'light';

  const totalBudget = s.projectsList.reduce((sum, p) => sum + parseBudget(p.budget), 0);
  const avgProgress = s.projectsList.length > 0
    ? Math.round(s.projectsList.reduce((sum, p) => sum + p.progress, 0) / s.projectsList.length)
    : 0;

  // ── Derived chart data ───────────────────────────────────
  const { progressData, budgetData, categoryData } = useMemo(() => {
    const progressData = s.projectsList.map(p => ({
      name: p.name,
      progress: p.progress,
      budget: parseBudget(p.budget),
    })).sort((a, b) => b.progress - a.progress);

    const budgetData = s.projectsList.map(p => ({
      name: p.name,
      budget: parseBudget(p.budget),
    }));

    const catMap = new Map<string, number>();
    s.projectsList.forEach(p => {
      catMap.set(p.category, (catMap.get(p.category) || 0) + 1);
    });
    const categoryData = Array.from(catMap.entries()).map(([name, value]) => ({ name, value }));

    return { progressData, budgetData, categoryData };
  }, [s.projectsList]);

  const mutedText = isLight ? '#71717a' : '#9CA3AF';
  const gridColor = isLight ? '#e4e4e7' : '#ffffff15';
  const cardBg = isLight ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/25 border-white/5';

  const totalBeneficiaries = s.projectsList.reduce((sum, p) => {
    const num = parseInt(p.beneficiaries?.replace(/[^0-9]/g, '') || '0', 10);
    return sum + num;
  }, 0);

  return (
    <div className="space-y-8 animate-in duration-300" id="projects-board">

      {/* ── KPI Banner ──────────────────────────────────────── */}
      <section className={`grid grid-cols-2 md:grid-cols-4 gap-4 p-4 rounded-xl border transition-colors duration-300 ${cardBg}`}>
        {[
          { icon: TrendingUp, label: 'Programmes Actifs', value: s.projectsList.length, color: 'text-[#1ABB9C]' },
          { icon: DollarSign, label: 'Budget Total Engagé', value: `${totalBudget.toLocaleString('fr-FR')} €`, color: 'text-[#C9A84C]' },
          { icon: CheckCircle, label: 'Progression Moyenne', value: `${avgProgress}%`, color: avgProgress >= 70 ? 'text-emerald-400' : 'text-amber-400' },
          { icon: Users, label: 'Bénéficiaires', value: totalBeneficiaries.toLocaleString('fr-FR'), color: 'text-[#1A4A6B]' },
        ].map((kpi, i) => (
          <div key={i} className={`text-center py-1 ${i < 3 ? `md:border-r ${isLight ? 'border-gray-150' : 'border-white/5'}` : ''}`}>
            <kpi.icon className={`w-4 h-4 mx-auto mb-1 ${kpi.color}`} />
            <span className={`font-mono text-[9px] uppercase font-bold block mb-0.5 ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>{kpi.label}</span>
            <span className={`text-lg md:text-xl font-mono font-extrabold block ${kpi.color}`}>{kpi.value}</span>
          </div>
        ))}
      </section>

      {/* ── Charts Row ──────────────────────────────────────── */}
      {s.projectsList.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* BarChart: Progression par projet */}
          <div className={`p-5 rounded-xl border space-y-3 ${cardBg}`}>
            <h5 className={`font-heading text-[10px] uppercase font-bold tracking-wider ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>Progression par Projet (%)</h5>
            <SafeChartContainer className="h-48 min-h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={progressData} margin={{ top: 5, right: 5, left: -15, bottom: 0 }} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 9, fill: mutedText }} domain={[0, 100]} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 9, fill: mutedText }} width={40} />
                  <Tooltip content={<CustomTooltip />} formatter={(value: any) => `${value}%`} />
                  <Bar dataKey="progress" radius={[0, 4, 4, 0]} maxBarSize={20}>
                    {progressData.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </SafeChartContainer>
          </div>

          {/* PieChart: Budget par projet */}
          <div className={`p-5 rounded-xl border space-y-3 ${cardBg}`}>
            <h5 className={`font-heading text-[10px] uppercase font-bold tracking-wider ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>Budget par Projet (€)</h5>
            <SafeChartContainer className="h-48 min-h-[200px] flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={budgetData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="budget">
                    {budgetData.map((_, idx) => (
                      <Cell key={idx} fill={PIECHART_COLORS[idx % PIECHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} formatter={(value: any) => `${Number(value).toLocaleString('fr-FR')} €`} />
                  <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: '8px', fontFamily: 'monospace' }} />
                </PieChart>
              </ResponsiveContainer>
            </SafeChartContainer>
          </div>

          {/* BarChart: Projets par catégorie */}
          <div className={`p-5 rounded-xl border space-y-3 ${cardBg}`}>
            <h5 className={`font-heading text-[10px] uppercase font-bold tracking-wider ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>Projets par Catégorie</h5>
            <SafeChartContainer className="h-48 min-h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryData} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 8, fill: mutedText }} />
                  <YAxis tick={{ fontSize: 9, fill: mutedText }} allowDecimals={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={50}>
                    {categoryData.map((_, idx) => (
                      <Cell key={idx} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </SafeChartContainer>
          </div>
        </div>
      )}

      {/* ── Existing Layout ─────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className={`lg:col-span-12 xl:col-span-6 p-6 rounded-xl border space-y-4 ${cardBg}`}>
          <h4 className={`font-heading text-sm uppercase font-semibold border-b pb-2 ${isLight ? 'border-gray-150 text-indigo-900' : 'border-white/5 text-[#C9A84C]'}`}>Programmes Humanitaires enregistrés</h4>
          <div className="space-y-3">
            {s.projectsList.map((p) => (
              <button key={p.id} onClick={() => s.setSelectedProjToEdit(p)}
                className={`w-full text-left p-4 rounded-xl border transition-all flex justify-between items-center ${s.selectedProjToEdit?.id === p.id ? (isLight ? 'bg-indigo-50 border-[#1ABB9C]' : 'bg-[#1A4A6B] border-[#C9A84C]') : (isLight ? 'bg-slate-50 border-gray-200 hover:border-[#1ABB9C]/50' : 'bg-[#0d2134]/90 border-white/5 hover:border-[#C9A84C]/50')}`}>
                <div><span className="text-[10px] text-[#C9A84C] font-bold font-mono uppercase">{p.category}</span>
                  <h4 className={`font-heading text-sm font-semibold uppercase ${isLight ? 'text-slate-900' : 'text-white'}`}>PROJET {p.name}</h4>
                  <p className={`font-sans text-xs line-clamp-1 ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>{p.title}</p></div>
                <div className="text-right shrink-0"><span className="text-[#C9A84C] font-mono text-xs block font-bold">{p.budget}</span>
                  <span className={`text-[10px] font-mono block ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>Avancement : {p.progress}%</span></div>
              </button>
            ))}
          </div>
        </div>
        <div className={`lg:col-span-12 xl:col-span-6 p-6 rounded-xl border space-y-4 ${isLight ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/25 border-white/5'}`}>
          <h4 className={`font-heading text-sm uppercase font-semibold border-b pb-2 ${isLight ? 'border-gray-150 text-slate-800' : 'border-white/5 text-white'}`}>
            {s.selectedProjToEdit ? `Formulaire d'Édition : PROJET ${s.selectedProjToEdit.name}` : 'Sélectionnez un programme pour l\'éditer'}</h4>
          {s.selectedProjToEdit ? (
            <form onSubmit={s.handleSaveProjectEdits} className="space-y-4 text-xs font-sans">
              <div className="grid grid-cols-2 gap-3">
                <div><label className={`block text-[10px] font-mono uppercase mb-1 font-semibold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>Sigle du Programme</label>
                  <input type="text" value={s.selectedProjToEdit.name} onChange={e => s.setSelectedProjToEdit({ ...s.selectedProjToEdit!, name: e.target.value })}
                    className={`w-full font-mono font-bold border rounded py-2 px-2.5 outline-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-[#C9A84C] border-white/10'}`} /></div>
                <div><label className={`block text-[10px] font-mono uppercase mb-1 font-semibold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>Bailleur / Sponsors</label>
                  <input type="text" value={s.selectedProjToEdit.sponsor} onChange={e => s.setSelectedProjToEdit({ ...s.selectedProjToEdit!, sponsor: e.target.value })}
                    className={`w-full border rounded py-2 px-2.5 outline-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-white border-white/10'}`} /></div>
              </div>
              <div><label className={`block text-[10px] font-mono uppercase mb-1 font-semibold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>Intitulé Officiel</label>
                <input type="text" value={s.selectedProjToEdit.title} onChange={e => s.setSelectedProjToEdit({ ...s.selectedProjToEdit!, title: e.target.value })}
                  className={`w-full border rounded py-2 px-2.5 outline-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-white border-white/10'}`} /></div>
              <div className="grid grid-cols-3 gap-3">
                {[{ label: 'Budget', key: 'budget' }, { label: 'Durée', key: 'duration' }].map(f => (
                  <div key={f.key}><label className={`block text-[10px] font-mono uppercase mb-1 font-semibold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>{f.label}</label>
                    <input type="text" value={(s.selectedProjToEdit as any)[f.key]} onChange={e => s.setSelectedProjToEdit({ ...s.selectedProjToEdit!, [f.key]: e.target.value })}
                      className={`w-full border rounded py-2 px-2 outline-none ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-white border-white/10'}`} /></div>
                ))}
                <div><label className={`block text-[10px] font-mono uppercase mb-1 font-semibold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>Avancement (%)</label>
                  <input type="number" min="0" max="100" value={s.selectedProjToEdit.progress} onChange={e => s.setSelectedProjToEdit({ ...s.selectedProjToEdit!, progress: Number(e.target.value) })}
                    className={`w-full border rounded py-2 px-2 outline-none font-mono font-bold ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-[#C9A84C] border-white/10'}`} /></div>
              </div>
              <div>
                <label className={`block text-[9px] font-mono uppercase mb-1 font-bold ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
                  Corps du message (Éditeur de blocs) *
                </label>
                <ReportBlockEditor
                  key={s.selectedProjToEdit?.id || 'project-editor'}
                  value={s.selectedProjToEdit.generalOverview}
                  onChange={(val) => s.setSelectedProjToEdit({ ...s.selectedProjToEdit!, generalOverview: val })}
                  themeMode={t}
                />
              </div>
              <div>
                <label className={`block text-[10px] font-mono uppercase mb-1 font-semibold ${isLight ? 'text-slate-600' : 'text-gray-400'}`}>Image du projet</label>
                <DropZone
                  id="project-image-upload"
                  fileUrl={s.selectedProjToEdit.image}
                  isUploading={s.isUploading}
                  uploadProgress={s.uploadProgress}
                  isSupabaseFile={isSupabaseImage(s.selectedProjToEdit.image)}
                  themeMode={t}
                  variant="full"
                  emptyLabel="Glissez une image principale"
                  acceptedFormats="PNG, JPEG, WebP"
                  onFile={(f) => s.uploadImageToSupabase(f, (url) => s.setSelectedProjToEdit({ ...s.selectedProjToEdit!, image: url }), 'projects', 'project_')}
                  onDelete={() => { if (s.selectedProjToEdit) s.deleteSupabaseImage(s.selectedProjToEdit.image); }}
                />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="flex-grow py-3 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-widest rounded cursor-pointer hover:shadow-xl">Enregistrer les données de terrain ⚡</button>
                <button type="button" onClick={() => s.setSelectedProjToEdit(null)}
                  className={`px-4 py-3 rounded uppercase font-mono text-xs ${isLight ? 'bg-gray-100 hover:bg-gray-200 text-slate-700' : 'bg-[#0d2134] text-gray-400 hover:text-red-400'}`}>Masquer</button>
              </div>
            </form>
          ) : <div className={`text-center py-12 font-mono text-xs ${isLight ? 'text-slate-550' : 'text-gray-500'}`}>Modifications répercutées instantanément sur les graphiques publics et diagrammes de Gantt.</div>}
        </div>
      </div>
    </div>
  );
}
