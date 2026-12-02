import { motion, AnimatePresence } from 'motion/react';
import { ShieldAlert, X, Scale } from 'lucide-react';

interface InfoModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  content: string;
  icon: 'shield' | 'scale';
}

const iconMap = {
  shield: ShieldAlert,
  scale: Scale,
};

export default function InfoModal({ isOpen, onClose, title, content, icon }: InfoModalProps) {
  const Icon = iconMap[icon];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ type: "spring", duration: 0.4, bounce: 0.3 }}
            className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-[#C9A84C]/30 overflow-hidden"
            role="dialog"
            aria-modal="true"
          >
            {/* Header accent line */}
            <div className="h-1.5 bg-gradient-to-r from-[#C9A84C] to-[#E8D5A3]" />

            <div className="p-6">
              {/* Close button */}
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Icon + Title */}
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-[#0D2B45] flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-[#C9A84C]" />
                </div>
                <h3 className="font-heading text-lg font-bold text-[#0D2B45] uppercase tracking-wide">
                  {title}
                </h3>
              </div>

              {/* Content */}
              <div className="bg-[#FAF9F5] rounded-xl p-5 border border-gray-100">
                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line font-sans">
                  {content}
                </p>
              </div>

              {/* Footer */}
              <div className="mt-6 flex justify-end">
                <button
                  onClick={onClose}
                  className="px-5 py-2.5 bg-[#0D2B45] hover:bg-[#1A4A6B] text-white text-xs font-mono font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
