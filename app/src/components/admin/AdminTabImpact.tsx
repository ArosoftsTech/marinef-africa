import { useState } from 'react';
import { Edit, Trash2, Plus, X, Users, Globe, Compass, Activity, CheckSquare, Target, GraduationCap } from 'lucide-react';
import type { AdminState } from './useAdminState';

/* Icônes autorisées (mêmes noms que les colonnes icon en base) */
const STAT_ICONS: Record<string, React.ElementType> = { Users, Globe, Compass, Activity };
const METRIC_ICONS: Record<string, React.ElementType> = { Users, CheckSquare, Target, GraduationCap };

type ImpactSection = 'charte' | 'stats' | 'metrics' | 'progress';

const SECTIONS: { id: ImpactSection; label: string }[] = [
  { id: 'charte', label: 'Charte & Impact' },
  { id: 'stats', label: 'Chiffres clés' },
  { id: 'metrics', label: "Indicateurs d'impact" },
  { id: 'progress', label: 'Barres de progression' },
];

export default function AdminTabImpact({ s }: { s: AdminState }) {
  const [section, setSection] = useState<ImpactSection>('stats');
  const t = s.themeMode;
  const cardCls = `${t === 'light' ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/20 border-white/5'}`;

  return (
    <div className="space-y-6 animate-in duration-300" id="impact-editor">
      {/* Sous-navigation interne */}
      <div className="flex gap-2 flex-wrap">
        {SECTIONS.map(({ id, label }) => (
          <button key={id} onClick={() => setSection(id)}
            className={`px-4 py-2 rounded-lg text-[10px] font-mono uppercase font-bold tracking-wider transition-colors cursor-pointer ${
              section === id
                ? 'bg-[#C9A84C] text-[#0D2B45]'
                : (t === 'light' ? 'bg-slate-100 text-slate-600 hover:bg-slate-200' : 'bg-[#0d2134] text-gray-400 hover:text-[#C9A84C]')
            }`}>
            {label}
          </button>
        ))}
      </div>

      {section === 'charte' && <CharteSection s={s} cardCls={cardCls} />}
      {section === 'stats' && <StatsSection s={s} cardCls={cardCls} />}
      {section === 'metrics' && <MetricsSection s={s} cardCls={cardCls} />}
      {section === 'progress' && <ProgressSection s={s} cardCls={cardCls} />}
    </div>
  );
}

/* ─── Section 1 : Chiffres clés du bandeau ───────────────────── */
function StatsSection({ s, cardCls }: { s: AdminState; cardCls: string }) {
  const t = s.themeMode;
  const inputCls = `w-full border rounded py-2 px-2.5 outline-none text-xs ${t === 'light' ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-gray-300 border-white/10'}`;
  const labelCls = `block text-[10px] font-mono uppercase mb-1 font-semibold ${t === 'light' ? 'text-slate-600' : 'text-gray-400'}`;

  const renderIcon = (iconName: string) => {
    const Icon = STAT_ICONS[iconName] || Users;
    return <Icon className="w-4 h-4 text-[#C9A84C]" />;
  };

  const formFields = (isCreate: boolean) => (
    <form onSubmit={isCreate ? s.handleCreateStat : s.handleSaveStatEdits} className="space-y-4 text-xs font-sans">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className={labelCls}>Valeur affichée *</label>
          <input type="text" value={s.statFormValue} onChange={e => s.setStatFormValue(e.target.value)}
            className={inputCls} placeholder="Ex: 8 000+" required />
        </div>
        <div>
          <label className={labelCls}>Icône</label>
          <div className="flex gap-2 flex-wrap">
            {Object.entries(STAT_ICONS).map(([name, Icon]) => (
              <button type="button" key={name} onClick={() => s.setStatFormIcon(name)}
                className={`p-2.5 rounded-lg border transition-all cursor-pointer ${s.statFormIcon === name
                  ? 'bg-[#C9A84C]/20 border-[#C9A84C] text-[#C9A84C]'
                  : (t === 'light' ? 'bg-slate-50 border-gray-200 text-slate-500 hover:border-[#C9A84C]/50' : 'bg-[#0d2134] border-white/10 text-gray-400 hover:border-[#C9A84C]/50')}`}
                title={name}>
                <Icon className="w-4 h-4" />
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className={labelCls}>Libellé (FR) *</label>
          <input type="text" value={s.statFormLabelFr} onChange={e => s.setStatFormLabelFr(e.target.value)}
            className={inputCls} placeholder="Ex: Bénéficiaires directs" required />
        </div>
        <div>
          <label className={labelCls}>Label (EN)</label>
          <input type="text" value={s.statFormLabelEn} onChange={e => s.setStatFormLabelEn(e.target.value)}
            className={inputCls} placeholder="Ex: Direct beneficiaries" />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className={labelCls}>Ordre d'affichage</label>
          <input type="number" min={0} value={s.statFormSortOrder} onChange={e => s.setStatFormSortOrder(e.target.value)} className={inputCls} />
        </div>
        <div className="flex items-end">
          <label className={`flex items-center gap-2 text-xs cursor-pointer ${t === 'light' ? 'text-slate-700' : 'text-gray-300'}`}>
            <input type="checkbox" checked={s.statFormActif} onChange={e => s.setStatFormActif(e.target.checked)}
              className="w-4 h-4 accent-[#C9A84C] cursor-pointer" />
            Visible sur le site public
          </label>
        </div>
      </div>
      <div className="flex gap-2 pt-2">
        <button type="submit" className="flex-grow py-3 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer hover:shadow-lg">
          {isCreate ? 'Ajouter le chiffre clé' : 'Enregistrer'}
        </button>
        <button type="button" onClick={() => { s.setIsCreatingStat(false); s.setSelectedStatToEdit(null); s.resetStatForm(); }}
          className={`px-4 py-3 rounded uppercase font-mono text-xs cursor-pointer ${t === 'light' ? 'bg-gray-100 text-slate-700' : 'bg-[#0d2134] text-gray-400 hover:text-red-400'}`}>Annuler</button>
      </div>
    </form>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Liste */}
      <div className={`lg:col-span-12 xl:col-span-5 p-6 rounded-xl border space-y-4 ${cardCls}`}>
        <div className={`border-b pb-2 flex items-center justify-between ${t === 'light' ? 'border-gray-150' : 'border-white/5'}`}>
          <div>
            <h4 className={`font-heading text-sm uppercase font-semibold ${t === 'light' ? 'text-indigo-900' : 'text-[#C9A84C]'}`}>Chiffres clés</h4>
            <p className={`text-[10px] font-mono ${t === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>{s.statsList.length} chiffres · Bandeau d'accueil</p>
          </div>
          <button onClick={() => { s.setSelectedStatToEdit(null); s.setIsCreatingStat(true); s.resetStatForm(); }}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#C9A84C] hover:bg-[#E8D5A3] text-[#0D2B45] rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Ajouter
          </button>
        </div>
        <div className="max-h-[450px] overflow-y-auto space-y-2 pr-2">
          {s.statsList.map((stat) => {
            const isSelected = s.selectedStatToEdit?.id === stat.id;
            return (
              <div key={stat.id}
                className={`group flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${isSelected ? (t === 'light' ? 'bg-indigo-50 border-[#1ABB9C]' : 'bg-[#1A4A6B] border-[#C9A84C]') : (t === 'light' ? 'bg-slate-50 border-gray-200 hover:border-[#1ABB9C]/50' : 'bg-[#0d2134]/90 border-white/5 hover:border-[#C9A84C]/50')}`}
                onClick={() => s.startStatEdit(stat)}>
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className={`p-2 rounded-lg shrink-0 ${t === 'light' ? 'bg-white border border-gray-200' : 'bg-[#0D2B45] border border-white/10'}`}>
                    {renderIcon(stat.icon)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`font-heading text-sm font-bold ${t === 'light' ? 'text-slate-900' : 'text-[#C9A84C]'}`}>{stat.value}</span>
                      {!stat.actif && (
                        <span className="px-1.5 py-0.5 rounded text-[8px] font-mono uppercase font-bold bg-gray-500/20 text-gray-400">Inactive</span>
                      )}
                    </div>
                    <p className="text-[9px] text-gray-500 font-sans mt-1 truncate">{stat.label_fr}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={(e) => { e.stopPropagation(); s.startStatEdit(stat); }}
                    className="p-1.5 rounded hover:bg-[#C9A84C]/20 text-gray-400 hover:text-[#C9A84C] transition-colors cursor-pointer" title="Modifier">
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); s.handleDeleteStat(stat.id); }}
                    className="p-1.5 rounded hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-colors cursor-pointer" title="Supprimer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Formulaire */}
      <div className={`lg:col-span-12 xl:col-span-7 p-6 rounded-xl border space-y-4 ${cardCls}`}>
        {s.isCreatingStat ? (
          <>
            <div className={`border-b pb-2 flex items-center justify-between ${t === 'light' ? 'border-gray-150' : 'border-white/5'}`}>
              <h4 className={`font-heading text-sm uppercase font-semibold ${t === 'light' ? 'text-slate-800' : 'text-white'}`}>Ajouter un chiffre clé</h4>
              <button onClick={() => { s.setIsCreatingStat(false); s.resetStatForm(); }}
                className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            {formFields(true)}
          </>
        ) : s.selectedStatToEdit ? (
          <>
            <div className={`border-b pb-2 flex items-center justify-between ${t === 'light' ? 'border-gray-150' : 'border-white/5'}`}>
              <h4 className={`font-heading text-sm uppercase font-semibold ${t === 'light' ? 'text-slate-800' : 'text-white'}`}>Modifier : {s.selectedStatToEdit.value}</h4>
              <button onClick={() => s.setSelectedStatToEdit(null)}
                className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            {formFields(false)}
          </>
        ) : (
          <div className={`text-center py-16 font-mono text-xs ${t === 'light' ? 'text-slate-500' : 'text-gray-500'}`}>
            <p className="text-lg mb-2">📊</p>
            <p>Sélectionnez un chiffre clé pour le modifier</p>
            <p className="mt-1">ou cliquez sur <strong>« Ajouter »</strong> pour en créer un nouveau.</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Section 2 : Indicateurs d'impact (count-up) ────────────── */
function MetricsSection({ s, cardCls }: { s: AdminState; cardCls: string }) {
  const t = s.themeMode;
  const inputCls = `w-full border rounded py-2 px-2.5 outline-none text-xs ${t === 'light' ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-gray-300 border-white/10'}`;
  const labelCls = `block text-[10px] font-mono uppercase mb-1 font-semibold ${t === 'light' ? 'text-slate-600' : 'text-gray-400'}`;

  const renderIcon = (iconName: string) => {
    const Icon = METRIC_ICONS[iconName] || Users;
    return <Icon className="w-4 h-4 text-[#C9A84C]" />;
  };

  const formFields = (isCreate: boolean) => (
    <form onSubmit={isCreate ? s.handleCreateMetric : s.handleSaveMetricEdits} className="space-y-4 text-xs font-sans">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className={labelCls}>Libellé (FR) *</label>
          <input type="text" value={s.metricFormLabelFr} onChange={e => s.setMetricFormLabelFr(e.target.value)}
            className={inputCls} placeholder="Ex: Femmes autonomes" required />
        </div>
        <div>
          <label className={labelCls}>Label (EN)</label>
          <input type="text" value={s.metricFormLabelEn} onChange={e => s.setMetricFormLabelEn(e.target.value)}
            className={inputCls} placeholder="Ex: Empowered women" />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label className={labelCls}>Valeur cible *</label>
          <input type="number" min={0} value={s.metricFormTargetValue} onChange={e => s.setMetricFormTargetValue(e.target.value)}
            className={inputCls} placeholder="Ex: 4250" required />
        </div>
        <div>
          <label className={labelCls}>Suffixe</label>
          <input type="text" maxLength={3} value={s.metricFormSuffix} onChange={e => s.setMetricFormSuffix(e.target.value)}
            className={inputCls} placeholder="Ex: +" />
        </div>
        <div>
          <label className={labelCls}>Ordre d'affichage</label>
          <input type="number" min={0} value={s.metricFormSortOrder} onChange={e => s.setMetricFormSortOrder(e.target.value)} className={inputCls} />
        </div>
      </div>
      <div>
        <label className={labelCls}>Icône</label>
        <div className="flex gap-2 flex-wrap">
          {Object.entries(METRIC_ICONS).map(([name, Icon]) => (
            <button type="button" key={name} onClick={() => s.setMetricFormIcon(name)}
              className={`p-2.5 rounded-lg border transition-all cursor-pointer ${s.metricFormIcon === name
                ? 'bg-[#C9A84C]/20 border-[#C9A84C] text-[#C9A84C]'
                : (t === 'light' ? 'bg-slate-50 border-gray-200 text-slate-500 hover:border-[#C9A84C]/50' : 'bg-[#0d2134] border-white/10 text-gray-400 hover:border-[#C9A84C]/50')}`}
              title={name}>
              <Icon className="w-4 h-4" />
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className={labelCls}>Description (FR)</label>
          <textarea rows={3} value={s.metricFormDescFr} onChange={e => s.setMetricFormDescFr(e.target.value)}
            className={`${inputCls} resize-none`} placeholder="Expliquez ce que mesure cet indicateur..." />
        </div>
        <div>
          <label className={labelCls}>Description (EN)</label>
          <textarea rows={3} value={s.metricFormDescEn} onChange={e => s.setMetricFormDescEn(e.target.value)}
            className={`${inputCls} resize-none`} />
        </div>
      </div>
      <div className="flex items-center justify-between">
        <label className={`flex items-center gap-2 text-xs cursor-pointer ${t === 'light' ? 'text-slate-700' : 'text-gray-300'}`}>
          <input type="checkbox" checked={s.metricFormActif} onChange={e => s.setMetricFormActif(e.target.checked)}
            className="w-4 h-4 accent-[#C9A84C] cursor-pointer" />
          Visible sur le site public
        </label>
      </div>
      <div className="flex gap-2 pt-2">
        <button type="submit" className="flex-grow py-3 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer hover:shadow-lg">
          {isCreate ? "Ajouter l'indicateur" : 'Enregistrer'}
        </button>
        <button type="button" onClick={() => { s.setIsCreatingMetric(false); s.setSelectedMetricToEdit(null); s.resetMetricForm(); }}
          className={`px-4 py-3 rounded uppercase font-mono text-xs cursor-pointer ${t === 'light' ? 'bg-gray-100 text-slate-700' : 'bg-[#0d2134] text-gray-400 hover:text-red-400'}`}>Annuler</button>
      </div>
    </form>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Liste */}
      <div className={`lg:col-span-12 xl:col-span-5 p-6 rounded-xl border space-y-4 ${cardCls}`}>
        <div className={`border-b pb-2 flex items-center justify-between ${t === 'light' ? 'border-gray-150' : 'border-white/5'}`}>
          <div>
            <h4 className={`font-heading text-sm uppercase font-semibold ${t === 'light' ? 'text-indigo-900' : 'text-[#C9A84C]'}`}>Indicateurs d'impact</h4>
            <p className={`text-[10px] font-mono ${t === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>{s.metricsList.length} indicateurs · Section animée</p>
          </div>
          <button onClick={() => { s.setSelectedMetricToEdit(null); s.setIsCreatingMetric(true); s.resetMetricForm(); }}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#C9A84C] hover:bg-[#E8D5A3] text-[#0D2B45] rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Ajouter
          </button>
        </div>
        <div className="max-h-[450px] overflow-y-auto space-y-2 pr-2">
          {s.metricsList.map((metric) => {
            const isSelected = s.selectedMetricToEdit?.id === metric.id;
            return (
              <div key={metric.id}
                className={`group flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${isSelected ? (t === 'light' ? 'bg-indigo-50 border-[#1ABB9C]' : 'bg-[#1A4A6B] border-[#C9A84C]') : (t === 'light' ? 'bg-slate-50 border-gray-200 hover:border-[#1ABB9C]/50' : 'bg-[#0d2134]/90 border-white/5 hover:border-[#C9A84C]/50')}`}
                onClick={() => s.startMetricEdit(metric)}>
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className={`p-2 rounded-lg shrink-0 ${t === 'light' ? 'bg-white border border-gray-200' : 'bg-[#0D2B45] border border-white/10'}`}>
                    {renderIcon(metric.icon)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`font-heading text-sm font-bold ${t === 'light' ? 'text-slate-900' : 'text-[#C9A84C]'}`}>{metric.target_value?.toLocaleString('fr-FR')}{metric.suffix}</span>
                      {!metric.actif && (
                        <span className="px-1.5 py-0.5 rounded text-[8px] font-mono uppercase font-bold bg-gray-500/20 text-gray-400">Inactive</span>
                      )}
                    </div>
                    <p className="text-[9px] text-gray-500 font-sans mt-1 truncate">{metric.label_fr}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button onClick={(e) => { e.stopPropagation(); s.startMetricEdit(metric); }}
                    className="p-1.5 rounded hover:bg-[#C9A84C]/20 text-gray-400 hover:text-[#C9A84C] transition-colors cursor-pointer" title="Modifier">
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); s.handleDeleteMetric(metric.id); }}
                    className="p-1.5 rounded hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-colors cursor-pointer" title="Supprimer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Formulaire */}
      <div className={`lg:col-span-12 xl:col-span-7 p-6 rounded-xl border space-y-4 ${cardCls}`}>
        {s.isCreatingMetric ? (
          <>
            <div className={`border-b pb-2 flex items-center justify-between ${t === 'light' ? 'border-gray-150' : 'border-white/5'}`}>
              <h4 className={`font-heading text-sm uppercase font-semibold ${t === 'light' ? 'text-slate-800' : 'text-white'}`}>Ajouter un indicateur</h4>
              <button onClick={() => { s.setIsCreatingMetric(false); s.resetMetricForm(); }}
                className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            {formFields(true)}
          </>
        ) : s.selectedMetricToEdit ? (
          <>
            <div className={`border-b pb-2 flex items-center justify-between ${t === 'light' ? 'border-gray-150' : 'border-white/5'}`}>
              <h4 className={`font-heading text-sm uppercase font-semibold ${t === 'light' ? 'text-slate-800' : 'text-white'}`}>Modifier : {s.selectedMetricToEdit.label_fr}</h4>
              <button onClick={() => s.setSelectedMetricToEdit(null)}
                className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            {formFields(false)}
          </>
        ) : (
          <div className={`text-center py-16 font-mono text-xs ${t === 'light' ? 'text-slate-500' : 'text-gray-500'}`}>
            <p className="text-lg mb-2">📈</p>
            <p>Sélectionnez un indicateur pour le modifier</p>
            <p className="mt-1">ou cliquez sur <strong>« Ajouter »</strong> pour en créer un nouveau.</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Section 3 : Barres de progression ──────────────────────── */
function ProgressSection({ s, cardCls }: { s: AdminState; cardCls: string }) {
  const t = s.themeMode;
  const inputCls = `w-full border rounded py-2 px-2.5 outline-none text-xs ${t === 'light' ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-gray-300 border-white/10'}`;
  const labelCls = `block text-[10px] font-mono uppercase mb-1 font-semibold ${t === 'light' ? 'text-slate-600' : 'text-gray-400'}`;

  const formFields = (isCreate: boolean) => (
    <form onSubmit={isCreate ? s.handleCreateProgress : s.handleSaveProgressEdits} className="space-y-4 text-xs font-sans">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className={labelCls}>Libellé (FR) *</label>
          <input type="text" value={s.progressFormLabelFr} onChange={e => s.setProgressFormLabelFr(e.target.value)}
            className={inputCls} placeholder="Ex: Scolarisation des filles" required />
        </div>
        <div>
          <label className={labelCls}>Label (EN)</label>
          <input type="text" value={s.progressFormLabelEn} onChange={e => s.setProgressFormLabelEn(e.target.value)}
            className={inputCls} placeholder="Ex: Girls schooling" />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label className={labelCls}>Pourcentage (0-100) *</label>
          <input type="number" min={0} max={100} value={s.progressFormPct} onChange={e => s.setProgressFormPct(e.target.value)}
            className={inputCls} placeholder="Ex: 85" required />
        </div>
        <div>
          <label className={labelCls}>Ordre d'affichage</label>
          <input type="number" min={0} value={s.progressFormSortOrder} onChange={e => s.setProgressFormSortOrder(e.target.value)} className={inputCls} />
        </div>
        <div className="flex flex-col justify-end gap-2 pb-1">
          <label className={`flex items-center gap-2 text-xs cursor-pointer ${t === 'light' ? 'text-slate-700' : 'text-gray-300'}`}>
            <input type="checkbox" checked={s.progressFormDark} onChange={e => s.setProgressFormDark(e.target.checked)}
              className="w-4 h-4 accent-[#C9A84C] cursor-pointer" />
            Variante foncée (barre bleu marine)
          </label>
          <label className={`flex items-center gap-2 text-xs cursor-pointer ${t === 'light' ? 'text-slate-700' : 'text-gray-300'}`}>
            <input type="checkbox" checked={s.progressFormActif} onChange={e => s.setProgressFormActif(e.target.checked)}
              className="w-4 h-4 accent-[#C9A84C] cursor-pointer" />
            Visible sur le site public
          </label>
        </div>
      </div>
      <div className="flex gap-2 pt-2">
        <button type="submit" className="flex-grow py-3 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer hover:shadow-lg">
          {isCreate ? 'Ajouter la barre' : 'Enregistrer'}
        </button>
        <button type="button" onClick={() => { s.setIsCreatingProgress(false); s.setSelectedProgressToEdit(null); s.resetProgressForm(); }}
          className={`px-4 py-3 rounded uppercase font-mono text-xs cursor-pointer ${t === 'light' ? 'bg-gray-100 text-slate-700' : 'bg-[#0d2134] text-gray-400 hover:text-red-400'}`}>Annuler</button>
      </div>
    </form>
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Liste */}
      <div className={`lg:col-span-12 xl:col-span-5 p-6 rounded-xl border space-y-4 ${cardCls}`}>
        <div className={`border-b pb-2 flex items-center justify-between ${t === 'light' ? 'border-gray-150' : 'border-white/5'}`}>
          <div>
            <h4 className={`font-heading text-sm uppercase font-semibold ${t === 'light' ? 'text-indigo-900' : 'text-[#C9A84C]'}`}>Barres de progression</h4>
            <p className={`text-[10px] font-mono ${t === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>{s.progressList.length} barres · Suivi des financements</p>
          </div>
          <button onClick={() => { s.setSelectedProgressToEdit(null); s.setIsCreatingProgress(true); s.resetProgressForm(); }}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#C9A84C] hover:bg-[#E8D5A3] text-[#0D2B45] rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer">
            <Plus className="w-3.5 h-3.5" /> Ajouter
          </button>
        </div>
        <div className="max-h-[450px] overflow-y-auto space-y-2 pr-2">
          {s.progressList.map((progress) => {
            const isSelected = s.selectedProgressToEdit?.id === progress.id;
            return (
              <div key={progress.id}
                className={`group flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${isSelected ? (t === 'light' ? 'bg-indigo-50 border-[#1ABB9C]' : 'bg-[#1A4A6B] border-[#C9A84C]') : (t === 'light' ? 'bg-slate-50 border-gray-200 hover:border-[#1ABB9C]/50' : 'bg-[#0d2134]/90 border-white/5 hover:border-[#C9A84C]/50')}`}
                onClick={() => s.startProgressEdit(progress)}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`font-heading text-sm font-bold ${t === 'light' ? 'text-slate-900' : 'text-[#C9A84C]'}`}>{progress.pct}%</span>
                    {!progress.actif && (
                      <span className="px-1.5 py-0.5 rounded text-[8px] font-mono uppercase font-bold bg-gray-500/20 text-gray-400">Inactive</span>
                    )}
                  </div>
                  <p className="text-[9px] text-gray-500 font-sans mt-1 truncate">{progress.label_fr}</p>
                  {/* Aperçu de la barre */}
                  <div className={`w-full h-1.5 rounded-full overflow-hidden mt-2 ${t === 'light' ? 'bg-slate-200' : 'bg-white/10'}`}>
                    <div className={`h-full rounded-full ${progress.dark ? 'bg-[#1A4A6B]' : 'bg-[#C9A84C]'}`} style={{ width: `${progress.pct}%` }} />
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0 ml-2">
                  <button onClick={(e) => { e.stopPropagation(); s.startProgressEdit(progress); }}
                    className="p-1.5 rounded hover:bg-[#C9A84C]/20 text-gray-400 hover:text-[#C9A84C] transition-colors cursor-pointer" title="Modifier">
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); s.handleDeleteProgress(progress.id); }}
                    className="p-1.5 rounded hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-colors cursor-pointer" title="Supprimer">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Formulaire */}
      <div className={`lg:col-span-12 xl:col-span-7 p-6 rounded-xl border space-y-4 ${cardCls}`}>
        {s.isCreatingProgress ? (
          <>
            <div className={`border-b pb-2 flex items-center justify-between ${t === 'light' ? 'border-gray-150' : 'border-white/5'}`}>
              <h4 className={`font-heading text-sm uppercase font-semibold ${t === 'light' ? 'text-slate-800' : 'text-white'}`}>Ajouter une barre de progression</h4>
              <button onClick={() => { s.setIsCreatingProgress(false); s.resetProgressForm(); }}
                className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            {formFields(true)}
          </>
        ) : s.selectedProgressToEdit ? (
          <>
            <div className={`border-b pb-2 flex items-center justify-between ${t === 'light' ? 'border-gray-150' : 'border-white/5'}`}>
              <h4 className={`font-heading text-sm uppercase font-semibold ${t === 'light' ? 'text-slate-800' : 'text-white'}`}>Modifier : {s.selectedProgressToEdit.label_fr}</h4>
              <button onClick={() => s.setSelectedProgressToEdit(null)}
                className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            {formFields(false)}
          </>
        ) : (
          <div className={`text-center py-16 font-mono text-xs ${t === 'light' ? 'text-slate-500' : 'text-gray-500'}`}>
            <p className="text-lg mb-2">📊</p>
            <p>Sélectionnez une barre pour la modifier</p>
            <p className="mt-1">ou cliquez sur <strong>« Ajouter »</strong> pour en créer une nouvelle.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function CharteSection({ s, cardCls }: { s: AdminState; cardCls: string }) {
  const t = s.themeMode;
  return (
    <div className={`p-6 rounded-xl border space-y-4 ${cardCls}`}>
      <h4 className={`font-heading text-sm uppercase font-semibold ${t === 'light' ? 'text-indigo-900' : 'text-[#C9A84C]'}`}>Charte d'impact</h4>
      <p className={`text-xs font-sans ${t === 'light' ? 'text-slate-600' : 'text-gray-300'}`}>{Array.isArray(s.statsList || s.metricsList) ? 'Charte & Impact' : 'Aucun élément'}</p>
      <button onClick={() => {}} className="px-3 py-2 bg-[#C9A84C] text-[#0D2B45] rounded-lg text-[10px] font-bold">Voir les éléments</button>
    </div>
  );
}
