import { X } from 'lucide-react';
import type { Report } from '../types';

interface PdfViewerModalProps {
  report: Report | null;
  onClose: () => void;
}

export default function PdfViewerModal({ report, onClose }: PdfViewerModalProps) {
  if (!report || !report.fileUrl) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-5xl h-[85vh] bg-white rounded-2xl overflow-hidden flex flex-col shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-gray-100 bg-white shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#0D2B45]/10 flex items-center justify-center shrink-0">
              <span className="text-xs font-bold text-[#0D2B45]">PDF</span>
            </div>
            <div className="min-w-0">
              <h3 className="font-heading text-sm font-semibold text-[#0D2B45] uppercase tracking-wide truncate">
                {report.title}
              </h3>
              <p className="text-[10px] text-gray-400 font-mono">{report.fileName}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-all cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* PDF embed */}
        <div className="flex-1 bg-gray-50">
          <embed
            src={report.fileUrl}
            type="application/pdf"
            className="w-full h-full"
          />
        </div>
      </div>
    </div>
  );
}
