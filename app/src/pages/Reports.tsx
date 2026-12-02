import { useState, useEffect } from 'react';
import { FileText, ArrowDown, ChevronLeft, Filter, Eye } from 'lucide-react';
import { getReports } from '../lib/db';
import { useToast } from '../components/ui/Toast';
import PdfViewerModal from '../components/PdfViewerModal';
import type { Report } from '../types';

interface ReportsProps {
  setActiveView?: (view: string) => void;
}

export default function Reports({ setActiveView }: ReportsProps) {
  const { addToast } = useToast();
  const [reports, setReports] = useState(getReports());
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'annual' | 'technical'>('all');
  const [previewReport, setPreviewReport] = useState<Report | null>(null);

  useEffect(() => {
    const handleDataChange = () => {
      setReports(getReports());
    };
    window.addEventListener('mfg_data_changed', handleDataChange);
    return () => window.removeEventListener('mfg_data_changed', handleDataChange);
  }, []);

  const filteredReports = categoryFilter === 'all'
    ? [...reports].sort((a, b) => parseInt(b.year) - parseInt(a.year))
    : reports.filter(r => r.category === categoryFilter).sort((a, b) => parseInt(b.year) - parseInt(a.year));

  const handleDownload = (report: Report) => {
    if (report.fileUrl) {
      const link = document.createElement('a');
      link.href = report.fileUrl;
      link.download = report.fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      addToast('success', "Téléchargement", `${report.fileName}`);
    } else {
      addToast('info', "Téléchargement Simulé", `Fichier : ${report.fileName}\nLe document officiel signé a été préparé pour votre email.`);
    }
  };

  const handleView = (report: Report) => {
    if (report.fileUrl) {
      setPreviewReport(report);
    } else {
      addToast('info', "Aperçu non disponible", "Ce rapport n'a pas de fichier PDF joint.");
    }
  };

  const categories = [
    { value: 'all', label: 'Tous les rapports' },
    { value: 'annual', label: 'Rapports Annuels' },
    { value: 'technical', label: 'Rapports Techniques' },
  ] as const;

  return (
    <div className="bg-[#FDFDFD] min-h-full">
      {/* Hero */}
      <section className="bg-gradient-to-br from-[#0D2B45] to-[#1A4A6B] py-16 px-6 text-white text-center relative overflow-hidden">
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[radial-gradient(#C9A84C_1.5px,transparent_1.5px)] [background-size:16px_16px]"></div>
        <div className="max-w-4xl mx-auto relative z-10">
          {setActiveView && (
            <button
              onClick={() => setActiveView('about')}
              className="inline-flex items-center gap-1 text-[#C9A84C] hover:text-[#E8D5A3] font-mono text-xs uppercase tracking-wider transition-colors mb-4 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Retour</span>
            </button>
          )}
          <span className="text-[#C9A84C] font-mono text-xs font-bold uppercase tracking-[0.2em] block">Archives & Bilans</span>
          <h2 className="font-heading text-3xl md:text-5xl uppercase tracking-wider text-white mt-2">Tous les Rapports</h2>
          <div className="w-16 h-0.5 bg-[#C9A84C] mx-auto mt-4"></div>
          <p className="text-gray-300 text-xs md:text-sm max-w-xl mx-auto mt-3 font-sans">
            Rapports annuels consolidés, audits techniques et documents officiels de la fondation.
          </p>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-4 bg-[linear-gradient(to_bottom,transparent,#FDFDFD)]"></div>
      </section>

      {/* Filter */}
      <section className="py-8 px-6 border-b border-gray-100 sticky top-0 bg-white/90 backdrop-blur-md z-10">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-3">
          <Filter className="w-4 h-4 text-gray-400" />
          {categories.map(cat => (
            <button
              key={cat.value}
              onClick={() => setCategoryFilter(cat.value)}
              className={`px-4 py-2 rounded-lg font-mono text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                categoryFilter === cat.value
                  ? 'bg-[#0D2B45] text-[#C9A84C] shadow'
                  : 'bg-gray-50 text-gray-500 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      {/* Reports Grid */}
      <section className="py-12 px-6 max-w-7xl mx-auto">
        {filteredReports.length === 0 ? (
          <div className="text-center py-20">
            <FileText className="w-16 h-16 text-gray-200 mx-auto mb-4" />
            <p className="text-gray-400 font-mono text-sm">Aucun rapport trouvé</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredReports.map(report => (
              <div
                key={report.fileName}
                className="bg-white p-6 rounded-2xl border border-gray-100 hover:border-[#C9A84C]/45 hover:shadow-xl transition-all shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-2xl font-black font-mono text-[#0D2B45]/20 tracking-wider">
                      {report.year}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border ${report.color || 'border-gray-200 text-gray-400'}`}>
                        {report.badge || report.category}
                      </span>
                      {report.fileUrl && (
                        <span className="text-[9px] font-mono font-bold uppercase tracking-widest px-2 py-1 rounded-full bg-green-50 text-green-600 border border-green-200">
                          ✓ PDF
                        </span>
                      )}
                    </div>
                  </div>

                  <h4 className="font-heading text-sm font-semibold uppercase tracking-wide text-[#0D2B45] mb-2 leading-snug">
                    {report.title}
                  </h4>
                  <p className="text-gray-500 text-xs leading-relaxed font-sans mb-6">
                    {report.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-gray-50 flex items-center justify-between">
                  <div className="flex items-center gap-1 text-gray-400 font-mono text-[10px]">
                    <span>📁 PDF</span>
                    <span className="opacity-40">·</span>
                    <span>{report.fileSize}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {report.fileUrl && (
                      <button
                        onClick={() => handleView(report)}
                        className="px-3 py-2 rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-[#0D2B45] font-mono text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1"
                      >
                        <Eye className="w-3 h-3" />
                        <span>Voir</span>
                      </button>
                    )}
                    <button
                      onClick={() => handleDownload(report)}
                      className="px-4 py-2 rounded-lg bg-[#0D2B45] text-[#E8D5A3] hover:bg-[#C9A84C] hover:text-[#0D2B45] font-mono text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 shadow"
                    >
                      <span>Télécharger</span>
                      <ArrowDown className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <PdfViewerModal report={previewReport} onClose={() => setPreviewReport(null)} />
    </div>
  );
}
