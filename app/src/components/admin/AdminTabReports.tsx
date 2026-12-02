import { Edit, Trash2, Plus, X, FileText, Filter } from 'lucide-react';
import { useRef } from 'react';
import type { AdminState } from './useAdminState';
import type { Report } from '../../types';
import DropZone from '../ui/DropZone';
import ReportBlockEditor from './ReportBlockEditor';

// ─── Catégories de rapport ───────────────────────────────
const REPORT_CATEGORIES: { value: Report['category']; label: string; color: string }[] = [
  { value: 'annual',      label: 'Rapport Annuel',        color: 'bg-emerald-500/10 text-emerald-500' },
  { value: 'technical',   label: 'Rapport Technique',     color: 'bg-blue-500/10 text-blue-400' },
  { value: 'monthly',     label: 'Rapport Mensuel',       color: 'bg-violet-500/10 text-violet-400' },
  { value: 'quarterly',   label: 'Rapport Trimestriel',   color: 'bg-orange-500/10 text-orange-400' },
  { value: 'semi_annual', label: 'Rapport Semestriel',    color: 'bg-sky-500/10 text-sky-400' },
];

const COLOR_OPTIONS = [
  { value: 'border-emerald-500/25 text-emerald-400 bg-emerald-500/5', label: 'Vert' },
  { value: 'border-amber-500/25 text-amber-500 bg-amber-500/5', label: 'Ambre' },
  { value: 'border-sky-500/25 text-sky-400 bg-sky-500/5', label: 'Bleu' },
  { value: 'border-purple-500/25 text-purple-400 bg-purple-500/5', label: 'Violet' },
  { value: 'border-rose-500/25 text-rose-400 bg-rose-500/5', label: 'Rose' },
  { value: 'border-teal-500/25 text-teal-400 bg-teal-500/5', label: 'Teal' },
];

function getCategoryMeta(cat: Report['category']) {
  return REPORT_CATEGORIES.find(c => c.value === cat) || REPORT_CATEGORIES[0];
}

// Filtre étendu incluant toutes les catégories
type FilterCat = 'all' | Report['category'];

export default function AdminTabReports({ s }: { s: AdminState }) {
  const t = s.themeMode;
  const isLight = t === 'light';
  const inputCls = `w-full border rounded py-2 px-2.5 outline-none text-xs ${isLight ? 'bg-slate-50 border-gray-300 text-slate-900 focus:border-[#C9A84C]' : 'bg-[#0D2B45] text-gray-300 border-white/10 focus:border-[#C9A84C]'}`;
  const labelCls = `block text-[10px] font-mono uppercase mb-1 font-semibold ${isLight ? 'text-slate-600' : 'text-gray-400'}`;
  const cardCls = `${isLight ? 'bg-white border-gray-200 shadow-sm' : 'bg-[#1A4A6B]/20 border-white/5'}`;
  const selectCls = `w-full border rounded py-2 px-2.5 outline-none text-xs ${isLight ? 'bg-white border-gray-300 text-slate-900 focus:border-[#C9A84C]' : 'bg-[#0D2B45] text-gray-300 border-white/10 focus:border-[#C9A84C]'}`;

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filtre étendu — utilise `s.filterCategory` mais accepte toutes les catégories
  const filterCat: FilterCat = (s.filterCategory as FilterCat) || 'all';
  const filteredReports = filterCat === 'all'
    ? s.reportsList
    : s.reportsList.filter(r => r.category === filterCat);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-in duration-300" id="reports-editor">

      {/* ─── Left: Reports List ─── */}
      <div className={`lg:col-span-12 xl:col-span-5 p-6 rounded-xl border space-y-4 ${cardCls}`}>
        <div className={`border-b pb-2 flex items-center justify-between ${isLight ? 'border-gray-150' : 'border-white/5'}`}>
          <div>
            {/* ✅ Libellé changé : "RAPPORTS" */}
            <h4 className={`font-heading text-sm uppercase font-semibold ${isLight ? 'text-indigo-900' : 'text-[#C9A84C]'}`}>
              Rapports
            </h4>
            <p className={`text-[10px] font-mono ${isLight ? 'text-slate-500' : 'text-gray-400'}`}>
              {s.reportsList.length} rapport{s.reportsList.length !== 1 ? 's' : ''} · Gérer, ajouter ou supprimer
            </p>
          </div>
          <button
            onClick={() => { s.setSelectedReportToEdit(null); s.setIsCreatingReport(true); s.resetReportForm(); }}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#C9A84C] hover:bg-[#E8D5A3] text-[#0D2B45] rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Ajouter
          </button>
        </div>

        {/* ── Filtres catégories ── */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Filter className="w-3 h-3 text-gray-400 shrink-0" />
            <div className="flex flex-wrap gap-1">
              <button
                onClick={() => s.setFilterCategory('all')}
                className={`px-2.5 py-1 rounded text-[9px] font-mono font-bold uppercase tracking-wider cursor-pointer transition-colors ${filterCat === 'all' ? 'bg-[#C9A84C] text-[#0D2B45]' : (isLight ? 'bg-slate-100 text-slate-600 hover:bg-slate-200' : 'bg-[#0d2134] text-gray-400 hover:text-white')}`}
              >
                Tous ({s.reportsList.length})
              </button>
              {REPORT_CATEGORIES.map(cat => {
                const count = s.reportsList.filter(r => r.category === cat.value).length;
                return (
                  <button
                    key={cat.value}
                    onClick={() => s.setFilterCategory(cat.value)}
                    className={`px-2.5 py-1 rounded text-[9px] font-mono font-bold uppercase tracking-wider cursor-pointer transition-colors ${filterCat === cat.value ? 'bg-[#C9A84C] text-[#0D2B45]' : (isLight ? 'bg-slate-100 text-slate-600 hover:bg-slate-200' : 'bg-[#0d2134] text-gray-400 hover:text-white')}`}
                  >
                    {cat.label.replace('Rapport ', '')} ({count})
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── Report list ── */}
        <div className="max-h-[460px] overflow-y-auto space-y-2 pr-2">
          {filteredReports.length === 0 && (
            <div className={`text-center py-8 font-mono text-xs ${isLight ? 'text-slate-500' : 'text-gray-500'}`}>
              <p className="text-lg mb-2">📄</p>
              <p>Aucun rapport dans cette catégorie.</p>
            </div>
          )}
          {filteredReports.map((report) => {
            const isSelected = s.selectedReportToEdit?.id === report.id;
            const catMeta = getCategoryMeta(report.category);
            return (
              <div
                key={report.id}
                className={`group flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? (isLight ? 'bg-indigo-50 border-[#1ABB9C]' : 'bg-[#1A4A6B] border-[#C9A84C]')
                    : (isLight ? 'bg-slate-50 border-gray-200 hover:border-[#1ABB9C]/50' : 'bg-[#0d2134]/90 border-white/5 hover:border-[#C9A84C]/50')
                }`}
                onClick={() => { s.setSelectedReportToEdit(report); s.setIsCreatingReport(false); }}
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className={`p-2 rounded-lg ${isLight ? 'bg-slate-100' : 'bg-[#0D2B45]'}`}>
                    <FileText className="w-4 h-4 text-[#C9A84C]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5 mb-0.5">
                      <span className={`text-[8px] font-mono font-bold px-1.5 py-0.5 rounded ${catMeta.color}`}>
                        {catMeta.label.replace('Rapport ', '')}
                      </span>
                      <span className="text-[#C9A84C] font-mono text-xs font-bold">{report.year}</span>
                      {report.content && <span className="text-[8px] text-violet-400 font-mono font-bold" title="Contenu éditeur riche">✦ Éditeur</span>}
                      {report.fileUrl && <span className="text-[8px] text-emerald-500 font-mono font-bold" title="PDF uploadé">✓ PDF</span>}
                      {report.publishStatus === 'draft' && <span className="text-[8px] font-mono font-bold px-1 rounded bg-gray-500/10 text-gray-400">Brouillon</span>}
                      {report.publishStatus === 'published' && <span className="text-[8px] font-mono font-bold px-1 rounded bg-emerald-500/10 text-emerald-400">Publié</span>}
                      {report.publishStatus === 'scheduled' && <span className="text-[8px] font-mono font-bold px-1 rounded bg-sky-500/10 text-sky-400">Planifié</span>}
                    </div>
                    <h4 className={`font-heading text-xs font-semibold truncate ${isLight ? 'text-slate-900' : 'text-white'}`}>{report.title}</h4>
                    <p className="text-[9px] text-gray-500 font-sans truncate">{report.description || report.fileName}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    onClick={(e) => { e.stopPropagation(); s.setSelectedReportToEdit(report); s.setIsCreatingReport(false); }}
                    className="p-1.5 rounded hover:bg-[#C9A84C]/20 text-gray-400 hover:text-[#C9A84C] transition-colors cursor-pointer" title="Modifier"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); s.handleDeleteReport(report.id); }}
                    className="p-1.5 rounded hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-colors cursor-pointer" title="Supprimer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ─── Right: Create / Edit Form ─── */}
      <div className={`lg:col-span-12 xl:col-span-7 p-6 rounded-xl border space-y-5 ${cardCls}`}>
        {s.isCreatingReport ? (
          <>
            <div className={`border-b pb-2 flex items-center justify-between ${isLight ? 'border-gray-150' : 'border-white/5'}`}>
              <h4 className={`font-heading text-sm uppercase font-semibold ${isLight ? 'text-slate-800' : 'text-white'}`}>Ajouter un rapport</h4>
              <button onClick={() => { s.setIsCreatingReport(false); s.resetReportForm(); }}
                className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={s.handleCreateReport} className="space-y-5 text-xs font-sans">
              {/* Titre */}
              <div>
                <label className={labelCls}>Titre *</label>
                <input type="text" value={s.formTitle} onChange={e => s.setFormTitle(e.target.value)}
                  className={inputCls} placeholder="Ex: Rapport d'Impact Social 2025" required />
              </div>

              {/* ✅ Description → Éditeur de blocs riche */}
              <div>
                <label className={labelCls}>Contenu du rapport (éditeur de blocs)</label>
                <ReportBlockEditor
                  key={s.isCreatingReport ? 'create-new-report' : 'create-form'}
                  value={s.formDescription}
                  onChange={s.setFormDescription}
                  themeMode={t}
                  onPublish={(status, scheduledAt) => {
                    console.info('[ReportEditor] Statut publication:', status, scheduledAt);
                  }}
                />
              </div>

              {/* Catégorie + Année + Date */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  {/* ✅ Nouvelles catégories dans la liste déroulante */}
                  <label className={labelCls}>Catégorie *</label>
                  <select
                    value={s.formCategory}
                    onChange={e => s.setFormCategory(e.target.value as Report['category'])}
                    className={selectCls}
                  >
                    {REPORT_CATEGORIES.map(cat => (
                      <option key={cat.value} value={cat.value}>{cat.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Année *</label>
                  <input type="text" value={s.formYear} onChange={e => s.setFormYear(e.target.value)}
                    className={inputCls} placeholder="Ex: 2025" required />
                </div>
                <div>
                  <label className={labelCls}>Période / Date</label>
                  <input type="text" value={s.formDate} onChange={e => s.setFormDate(e.target.value)}
                    className={inputCls} placeholder="Ex: Janvier 2026" />
                </div>
              </div>

              {/* PDF upload */}
              <div>
                <label className={labelCls}>Fichier PDF *</label>
                <DropZone
                  id="create-report-pdf"
                  fileUrl={s.formFileData}
                  fileName={s.formFileName}
                  fileSize={s.formFileSize}
                  isUploading={s.isUploading}
                  uploadProgress={s.reportUploadProgress}
                  themeMode={t}
                  variant="horizontal"
                  accept=".pdf,application/pdf"
                  emptyLabel="Cliquez pour sélectionner un fichier PDF"
                  acceptedFormats="PDF accepté"
                  onFile={(f) => s.handleFileSelect(f)}
                  onClear={() => { s.setFormFileName(''); s.setFormFileSize(''); s.setFormFileData(''); if (fileInputRef.current) fileInputRef.current.value = ''; }}
                />
              </div>

              {/* Badge + Couleur */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Badge (optionnel)</label>
                  <input type="text" value={s.formBadge} onChange={e => s.setFormBadge(e.target.value)}
                    className={inputCls} placeholder="Ex: KPMG Audited" />
                </div>
                <div>
                  <label className={labelCls}>Couleur du badge</label>
                  <select value={s.formColor} onChange={e => s.setFormColor(e.target.value)} className={selectCls}>
                    {COLOR_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-2">
                <button type="submit"
                  className="flex-grow py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer hover:shadow-lg hover:from-emerald-600 hover:to-emerald-700 flex items-center justify-center gap-1.5">
                  <Plus className="w-3.5 h-3.5" /> Ajouter le rapport
                </button>
                <button type="button"
                  onClick={() => { s.setIsCreatingReport(false); s.resetReportForm(); }}
                  className={`px-4 py-3 rounded uppercase font-mono text-xs cursor-pointer ${isLight ? 'bg-gray-100 text-slate-700' : 'bg-[#0d2134] text-gray-400 hover:text-red-400'}`}
                >
                  Annuler
                </button>
              </div>
            </form>
          </>
        ) : s.selectedReportToEdit ? (
          <>
            <div className={`border-b pb-2 flex items-center justify-between ${isLight ? 'border-gray-150' : 'border-white/5'}`}>
              <div>
                <h4 className={`font-heading text-sm uppercase font-semibold ${isLight ? 'text-slate-800' : 'text-white'}`}>
                  Modifier : {s.selectedReportToEdit.title}
                </h4>
                <p className={`text-[10px] font-mono mt-0.5 ${isLight ? 'text-gray-500' : 'text-gray-400'}`}>
                  {getCategoryMeta(s.selectedReportToEdit.category).label} · {s.selectedReportToEdit.year}
                </p>
              </div>
              <button onClick={() => s.setSelectedReportToEdit(null)}
                className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={s.handleSaveReportEdits} className="space-y-5 text-xs font-sans">
              {/* Titre */}
              <div>
                <label className={labelCls}>Titre</label>
                <input type="text"
                  value={s.selectedReportToEdit.title}
                  onChange={e => s.setSelectedReportToEdit({ ...(s.selectedReportToEdit ?? {} as Report), title: e.target.value } as Report)}
                  className={inputCls}
                />
              </div>

              {/* ✅ Éditeur de blocs pour la description/contenu */}
              <div>
                <label className={labelCls}>Contenu du rapport (éditeur de blocs)</label>
                <ReportBlockEditor
                  key={s.selectedReportToEdit.id}
                  value={s.selectedReportToEdit.content || s.selectedReportToEdit.description || ''}
                  onChange={(html) => s.setSelectedReportToEdit({ ...(s.selectedReportToEdit ?? {} as Report), content: html, description: html } as Report)}
                  themeMode={t}
                  onPublish={(status, scheduledAt) => {
                    s.setSelectedReportToEdit({
                      ...(s.selectedReportToEdit ?? {} as Report),
                      publishStatus: status,
                      scheduledAt,
                    } as Report);
                  }}
                />
              </div>

              {/* Catégorie + Année + Date */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  {/* ✅ Nouvelles catégories */}
                  <label className={labelCls}>Catégorie</label>
                  <select
                    value={s.selectedReportToEdit.category}
                    onChange={e => s.setSelectedReportToEdit({ ...(s.selectedReportToEdit ?? {} as Report), category: e.target.value as Report['category'] } as Report)}
                    className={selectCls}
                  >
                    {REPORT_CATEGORIES.map(cat => (
                      <option key={cat.value} value={cat.value}>{cat.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelCls}>Année</label>
                  <input type="text"
                    value={s.selectedReportToEdit.year}
                    onChange={e => s.setSelectedReportToEdit({ ...(s.selectedReportToEdit ?? {} as Report), year: e.target.value } as Report)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Période / Date</label>
                  <input type="text"
                    value={s.selectedReportToEdit.date}
                    onChange={e => s.setSelectedReportToEdit({ ...(s.selectedReportToEdit ?? {} as Report), date: e.target.value } as Report)}
                    className={inputCls}
                  />
                </div>
              </div>

              {/* PDF upload */}
              <div>
                <label className={labelCls}>Fichier PDF</label>
                <DropZone
                  id="edit-report-pdf"
                  fileUrl={s.selectedReportToEdit.fileUrl}
                  fileName={s.selectedReportToEdit.fileName}
                  fileSize={s.selectedReportToEdit.fileSize}
                  isUploading={s.isUploading}
                  uploadProgress={s.reportUploadProgress}
                  themeMode={t}
                  variant="horizontal"
                  accept=".pdf,application/pdf"
                  acceptedFormats="PDF accepté"
                  onFile={(f) => s.selectedReportToEdit && s.handleEditFileSelect(f, s.selectedReportToEdit, (r: Report) => s.setSelectedReportToEdit(r))}
                />
              </div>

              {/* Badge + Couleur */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className={labelCls}>Badge</label>
                  <input type="text"
                    value={s.selectedReportToEdit.badge ?? ''}
                    onChange={e => s.setSelectedReportToEdit({ ...(s.selectedReportToEdit ?? {} as Report), badge: e.target.value } as Report)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Couleur</label>
                  <select
                    value={s.selectedReportToEdit.color ?? COLOR_OPTIONS[0].value}
                    onChange={e => s.setSelectedReportToEdit({ ...(s.selectedReportToEdit ?? {} as Report), color: e.target.value } as Report)}
                    className={selectCls}
                  >
                    {COLOR_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button type="submit"
                  className="flex-grow py-3 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3] text-[#0D2B45] font-mono text-xs font-bold uppercase tracking-wider rounded cursor-pointer hover:shadow-lg flex items-center justify-center gap-1.5">
                  📄 Enregistrer les modifications
                </button>
                <button type="button" onClick={() => s.setSelectedReportToEdit(null)}
                  className={`px-4 py-3 rounded uppercase font-mono text-xs cursor-pointer ${isLight ? 'bg-gray-100 text-slate-700' : 'bg-[#0d2134] text-gray-400 hover:text-red-400'}`}>
                  Annuler
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className={`text-center py-20 font-mono text-xs ${isLight ? 'text-slate-500' : 'text-gray-500'}`}>
            <p className="text-3xl mb-3">📄</p>
            <p className={`font-bold text-sm mb-1 ${isLight ? 'text-slate-700' : 'text-gray-300'}`}>Rapports Marinef</p>
            <p>Sélectionnez un rapport pour le modifier</p>
            <p className="mt-1">ou cliquez sur <strong>« Ajouter »</strong> pour créer un nouveau rapport.</p>
            <div className="flex flex-wrap justify-center gap-2 mt-4">
              {REPORT_CATEGORIES.map(cat => (
                <span key={cat.value} className={`text-[9px] font-mono font-bold px-2.5 py-1 rounded-full ${cat.color}`}>
                  {cat.label}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
