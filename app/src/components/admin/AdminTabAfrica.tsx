import { useMemo } from 'react';
import { Edit, Trash2, Plus, X, Globe, MapPin, CalendarDays, Users } from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart, Pie, Cell, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import DropZone from '../ui/DropZone';
import { isSupabaseImage } from '../../lib/upload';
import { SafeChartContainer } from '../../components/SafeChartContainer';
import type { AdminState } from './useAdminState';

const REGIONS = [
  'Afrique de l\'Ouest', 'Afrique du Nord', 'Afrique Centrale', 'Afrique de l\'Est', 'Afrique Australe'
];

const PIECHART_COLORS = ['#C9A84C', '#1ABB9C', '#1A4A6B', '#E8D5A3', '#8B5CF6'];
const COLORS = ['#1ABB9C', '#C9A84C', '#1A4A6B', '#E8D5A3', '#8B5CF6'];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0D2B45] border border-[#C9A84C]/40 p-3 rounded-lg shadow-xl font-mono text-[10px] space-y-1">
        <p className="font-bold text-[#C9A84C] border-b border-white/10 pb-1 mb-1">{label || payload[0].name}</p>
        {payload.map((entry: any, i: number) => (
          <p key={i} className="flex justify-between gap-4">
            <span className="text-gray-300">{entry.name}:</span>
            <span className="text-white font-bold">{typeof entry.value === 'number' ? entry.value.toLocaleString('fr-FR') : entry.value}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function AdminTabAfrica({ s }: { s: AdminState }) {
  const t = s.themeMode;
  const isLight = t === 'light';

  // ── Derived chart data ───────────────────────────────────
  const { regionData } = useMemo(() => {
    const regionMap = new Map<string, number>();
    s.countriesList.forEach(c => {
      regionMap.set(c.region, (regionMap.get(c.region) || 0) + 1);
    });
    const regionData = Array.from(regionMap.entries()).map(([name, value]) => ({ name, value }));

    return { regionData };
  }, [s.countriesList]);

  const mutedText = isLight ? '#71717a' : '#9CA3AF';
  const gridColor = isLight ? '#e4e4e7' : '#ffffff15';
  const cardBg = isLight ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/20 border-white/5';
  const inputCls = `w-full border rounded py-2 px-2.5 outline-none text-xs ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900' : 'bg-[#0D2B45] text-gray-300 border-white/10'}`;
  const labelCls = `block text-[10px] font-mono uppercase mb-1 font-semibold ${isLight ? 'text-slate-600' : 'text-gray-400'}`;

  // Last added country (most recent creationDate)
  const sortedByDate = [...s.countriesList].sort((a, b) => (b.creationDate || '').localeCompare(a.creationDate || ''));
  const latestCountry = sortedByDate[0]?.name || '—';

  return (
    <div className="space-y-8 animate-in duration-300" id="africa-map-editor">

      {/* ── KPI Banner ──────────────────────────────────────── */}
      <section className={`grid grid-cols-2 md:grid-cols-5 gap-4 p-4 rounded-xl border transition-colors duration-300 ${cardBg}`}>
        {[
          { icon: Globe, label: 'Pays du Réseau', value: s.countriesList.length, color: 'text-[#1ABB9C]' },
          { icon: MapPin, label: 'Régions Couvertes', value: regionData.length, color: 'text-[#C9A84C]' },
          { icon: CalendarDays, label: 'Dernier Pays Ajouté', value: latestCountry, color: 'text-[#1A4A6B]' },
          { icon: Users, label: 'Présidents Désignés', value: s.countriesList.filter(c => c.president && c.president !== 'À nommer').length, color: 'text-emerald-400' },
          { icon: Users, label: 'Sièges Physiques', value: s.countriesList.filter(c => c.hq && c.hq !== 'À définir').length, color: 'text-[#E8D5A3]' },
        ].map((kpi, i) => (
          <div key={i} className={`text-center py-1 ${i < 4 ? `md:border-r ${isLight ? 'border-gray-150' : 'border-white/5'}` : ''}`}>
            <kpi.icon className={`w-4 h-4 mx-auto mb-1 ${kpi.color}`} />
            <span className={`font-mono text-[9px] uppercase font-bold block mb-0.5 ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>{kpi.label}</span>
            <span className={`text-lg md:text-xl font-mono font-extrabold block ${kpi.color}`}>{kpi.value}</span>
          </div>
        ))}
      </section>

      {/* ── Charts Row ──────────────────────────────────────── */}
      {s.countriesList.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* PieChart: Pays par région */}
          <div className={`p-5 rounded-xl border space-y-3 ${cardBg}`}>
            <h5 className={`font-heading text-[10px] uppercase font-bold tracking-wider ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>Pays par Région</h5>
            <SafeChartContainer className="h-52 min-h-[200px] flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={regionData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                    {regionData.map((_, idx) => (
                      <Cell key={idx} fill={PIECHART_COLORS[idx % PIECHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend verticalAlign="bottom" iconType="circle" wrapperStyle={{ fontSize: '9px', fontFamily: 'monospace' }} />
                </PieChart>
              </ResponsiveContainer>
            </SafeChartContainer>
          </div>

          {/* BarChart: Nombre de pays par région */}
          <div className={`p-5 rounded-xl border space-y-3 ${cardBg}`}>
            <h5 className={`font-heading text-[10px] uppercase font-bold tracking-wider ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>Nombre de Pays par Région</h5>
            <SafeChartContainer className="h-52 min-h-[200px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={regionData} margin={{ top: 5, right: 5, left: -15, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 8, fill: mutedText }} />
                  <YAxis tick={{ fontSize: 9, fill: mutedText }} allowDecimals={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]} maxBarSize={50}>
                    {regionData.map((_, idx) => (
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
        <div className={`lg:col-span-12 xl:col-span-5 p-6 rounded-xl border space-y-4 ${cardBg}`}>
          <div className={`border-b pb-2 flex items-center justify-between ${isLight ? 'border-gray-150' : 'border-white/5'}`}>
            <div>
              <h4 className={`font-heading text-sm uppercase font-semibold ${isLight ? 'text-indigo-900' : 'text-[#C9A84C]'}`}>Pays Souverains du Réseau Africa 54</h4>
              <p className={`text-[10px] font-mono ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>{s.countriesList.length} pays · Gérer, ajouter ou supprimer</p>
            </div>
            <button onClick={() => { s.setSelectedCountryToEdit(null); s.setIsCreatingCountry(true); s.resetCountryForm(); }}
              className="flex items-center gap-1.5 px-3 py-2 bg-[#C9A84C] hover:bg-[#E8D5A3] text-[#0D2B45] rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer">
              <Plus className="w-3.5 h-3.5" /> Ajouter
            </button>
          </div>

          <div className="max-h-[450px] overflow-y-auto space-y-2 pr-2">
            {s.countriesList.map(country => {
              const isSelected = s.selectedCountryToEdit?.id === country.id;
              return (
                <div key={country.id}
                  className={`group flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${isSelected ? (isLight ? 'bg-indigo-50 border-[#1ABB9C]' : 'bg-[#1A4A6B] border-[#C9A84C]') : (isLight ? 'bg-slate-50 border-gray-200 hover:border-[#1ABB9C]/50' : 'bg-[#0d2134]/90 border-white/5 hover:border-[#C9A84C]/50')}`}
                  onClick={() => { s.setSelectedCountryToEdit(country); s.setIsCreatingCountry(false); }}>
                  <div className="flex-1 min-w-0">
                    <h4 className={`font-heading text-xs font-semibold uppercase ${isLight ? 'text-slate-900' : 'text-white'}`}>{country.name}</h4>
                    <span className="text-[9px] text-[#C9A84C] font-mono block font-medium truncate">{country.region}</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button onClick={(e) => { e.stopPropagation(); s.setSelectedCountryToEdit(country); s.setIsCreatingCountry(false); }}
                      className="p-1.5 rounded hover:bg-[#C9A84C]/20 text-gray-400 hover:text-[#C9A84C] transition-colors cursor-pointer" title="Modifier">
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); s.handleDeleteCountry(country.id); }}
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
        <div className={`lg:col-span-12 xl:col-span-7 p-6 rounded-xl border space-y-4 ${cardBg}`}>
          {s.isCreatingCountry ? (
            <>
              <div className={`border-b pb-2 flex items-center justify-between ${isLight ? 'border-gray-150' : 'border-white/5'}`}>
                <h4 className={`font-heading text-sm uppercase font-semibold ${isLight ? 'text-slate-800' : 'text-white'}`}>Ajouter un nouveau pays</h4>
                <button onClick={() => { s.setIsCreatingCountry(false); s.resetCountryForm(); }}
                  className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={s.handleCreateCountry} className="space-y-4 text-xs font-sans">
                <div className="grid grid-cols-2 gap-3">
                  <div><label className={labelCls} htmlFor="af-name">Nom du pays *</label>
                    <input id="af-name" type="text" value={s.countryFormName} onChange={e => s.setCountryFormName(e.target.value)} className={inputCls} placeholder="Ex: Bénin" required /></div>
                  <div><label className={labelCls} htmlFor="af-marinef">Appellation Marinef</label>
                    <input id="af-marinef" type="text" value={s.countryFormMarinef} onChange={e => s.setCountryFormMarinef(e.target.value)} className={inputCls} placeholder="Ex: Marinef Bénin" /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className={labelCls} htmlFor="af-president">Président / Recteur</label>
                    <input id="af-president" type="text" value={s.countryFormPresident} onChange={e => s.setCountryFormPresident(e.target.value)} className={inputCls} placeholder="Ex: Dr. Jean Koffi" /></div>
                  <div><label className={labelCls} htmlFor="af-region">Région</label>
                    <select id="af-region" value={s.countryFormRegion} onChange={e => s.setCountryFormRegion(e.target.value)} className={inputCls}>
                      {REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
                    </select></div>
                </div>
                <div>
                  <label className={labelCls}>Drapeau / Emblème</label>
                  <DropZone
                    id="africa-flag-upload"
                    fileUrl={s.countryFormFlag}
                    isUploading={s.isUploading}
                    uploadProgress={s.uploadProgress}
                    isSupabaseFile={isSupabaseImage(s.countryFormFlag)}
                    themeMode={t}
                    variant="horizontal"
                    emptyLabel="Cliquez ou glissez-déposez un drapeau"
                    acceptedFormats="PNG, JPEG, WebP, SVG"
                    onFile={(f) => s.uploadImageToSupabase(f, (url) => s.setCountryFormFlag(url), 'africa', 'flag_')}
                    onDelete={() => { s.deleteSupabaseImage(s.countryFormFlag); s.setCountryFormFlag(''); }}
                    onClear={() => s.setCountryFormFlag('')}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className={labelCls} htmlFor="af-email">Email de contact</label>
                    <input id="af-email" type="email" value={s.countryFormEmail} onChange={e => s.setCountryFormEmail(e.target.value)} className={inputCls} placeholder="contact@pays.org" /></div>
                  <div><label className={labelCls} htmlFor="af-date">Date de création</label>
                    <input id="af-date" type="date" value={s.countryFormDate} onChange={e => s.setCountryFormDate(e.target.value)} className={inputCls} /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className={labelCls} htmlFor="af-hq">Siège / HQ</label>
                    <input id="af-hq" type="text" value={s.countryFormHq} onChange={e => s.setCountryFormHq(e.target.value)} className={inputCls} placeholder="Ex: Cotonou, Place de l'Indépendance" /></div>
                  <div><label className={labelCls} htmlFor="af-website">Site web</label>
                    <input id="af-website" type="text" value={s.countryFormWebsite} onChange={e => s.setCountryFormWebsite(e.target.value)} className={inputCls} placeholder="https://..." /></div>
                </div>
                <div className="flex gap-2 pt-2">
                  <button type="submit" className="flex-grow py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer hover:shadow-lg hover:from-emerald-600 hover:to-emerald-700">
                    <Plus className="w-3.5 h-3.5 inline mr-1 -mt-0.5" /> Ajouter au réseau
                  </button>
                  <button type="button" onClick={() => { s.setIsCreatingCountry(false); s.resetCountryForm(); }}
                    className={`px-4 py-3 rounded uppercase font-mono text-xs cursor-pointer ${isLight ? 'bg-gray-100 text-slate-700' : 'bg-[#0d2134] text-gray-400 hover:text-red-400'}`}>Annuler</button>
                </div>
              </form>
            </>
          ) : s.selectedCountryToEdit ? (
            <>
              <div className={`border-b pb-2 flex items-center justify-between ${isLight ? 'border-gray-150' : 'border-white/5'}`}>
                <h4 className={`font-heading text-sm uppercase font-semibold ${isLight ? 'text-slate-800' : 'text-white'}`}>Paramètres : {s.selectedCountryToEdit.name}</h4>
                <button onClick={() => s.setSelectedCountryToEdit(null)}
                  className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <form onSubmit={s.handleSaveCountryEdits} className="space-y-4 text-xs font-sans">
                <div className="grid grid-cols-2 gap-3">
                  {[{ label: 'Nom d\'État', key: 'name' }, { label: 'Appellation Marinef', key: 'marinefName' }, { label: 'Président / Recteur', key: 'president' }, { label: 'Email de Contact', key: 'contactEmail', type: 'email' }].map(f => (
                    <div key={f.key}><label className={labelCls} htmlFor={`edit-${f.key}`}>{f.label}</label>
                      <input id={`edit-${f.key}`} type={f.type || 'text'} value={(s.selectedCountryToEdit as any)[f.key] || ''} onChange={e => s.setSelectedCountryToEdit({ ...s.selectedCountryToEdit!, [f.key]: e.target.value })}
                        className={inputCls} /></div>
                  ))}
                </div>
                <div>
                  <label className={labelCls}>Drapeau / Emblème</label>
                  <DropZone
                    id="africa-edit-flag-upload"
                    fileUrl={s.selectedCountryToEdit.flag}
                    isUploading={s.isUploading}
                    uploadProgress={s.uploadProgress}
                    isSupabaseFile={isSupabaseImage(s.selectedCountryToEdit.flag || '')}
                    themeMode={t}
                    variant="horizontal"
                    emptyLabel="Cliquez ou glissez-déposez un drapeau"
                    acceptedFormats="PNG, JPEG, WebP, SVG"
                    onFile={(f) => s.uploadImageToSupabase(f, (url) => s.setSelectedCountryToEdit({ ...s.selectedCountryToEdit!, flag: url }), 'africa', 'flag_')}
                    onDelete={() => {
                      const flag = s.selectedCountryToEdit!.flag;
                      if (flag) { s.deleteSupabaseImage(flag); s.setSelectedCountryToEdit({ ...s.selectedCountryToEdit!, flag: undefined }); }
                    }}
                  />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {[{ label: 'Date de création', key: 'creationDate' }, { label: 'X Coordonnée (%)', key: 'x', type: 'number' }, { label: 'Y Coordonnée (%)', key: 'y', type: 'number' }].map(f => (
                    <div key={f.key}><label className={labelCls} htmlFor={`edit-${f.key}`}>{f.label}</label>
                      <input id={`edit-${f.key}`} type={f.type || 'text'} value={(s.selectedCountryToEdit as any)[f.key] || ''} onChange={e => s.setSelectedCountryToEdit({ ...s.selectedCountryToEdit!, [f.key]: f.type === 'number' ? Number(e.target.value) : e.target.value })}
                        className={`${inputCls} font-mono ${isLight ? '' : 'text-[#C9A84C]'}`} /></div>
                  ))}
                </div>
                {[{ label: 'Région', key: 'region' }, { label: 'Site de la Plateforme', key: 'website' }, { label: 'Adresse Siège Physique', key: 'hq' }].map(f => (
                  <div key={f.key}><label className={labelCls} htmlFor={`edit-${f.key}`}>{f.label}</label>
                    <input id={`edit-${f.key}`} type="text" value={(s.selectedCountryToEdit as any)[f.key] || ''} onChange={e => s.setSelectedCountryToEdit({ ...s.selectedCountryToEdit!, [f.key]: e.target.value })}
                      className={inputCls} /></div>
                ))}
                <div className="flex gap-2">
                  <button type="submit" className="flex-grow py-3 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer hover:shadow-lg">Enregistrer les coordonnées 🌍</button>
                  <button type="button" onClick={() => s.setSelectedCountryToEdit(null)}
                    className={`px-4 py-3 rounded uppercase font-mono text-xs cursor-pointer ${isLight ? 'bg-gray-100 text-slate-700' : 'bg-[#0d2134] text-gray-400 hover:text-red-400'}`}>Annuler</button>
                </div>
              </form>
            </>
          ) : (
            <div className={`text-center py-16 font-mono text-xs ${isLight ? 'text-slate-500' : 'text-gray-500'}`}>
              <p className="text-lg mb-2">🌍</p>
              <p>Sélectionnez un pays pour le modifier</p>
              <p className="mt-1">ou cliquez sur <strong>« Ajouter »</strong> pour intégrer un nouveau pays au réseau Africa 54.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
