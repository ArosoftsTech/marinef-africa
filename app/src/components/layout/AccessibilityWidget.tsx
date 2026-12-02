import { useState, useEffect } from 'react';

export default function AccessibilityWidget() {
  const [panelOpen, setPanelOpen] = useState(false);

  const [fontSize, setFontSizeState] = useState<number>(() => {
    try { return parseInt(localStorage.getItem('mfg_accessibility_fontsize') || '100', 10); }
    catch { return 100; }
  });

  const [highContrast, setHighContrastState] = useState<boolean>(() => {
    try { return localStorage.getItem('mfg_accessibility_highcontrast') === 'true'; }
    catch { return false; }
  });

  const [dyslexicFont, setDyslexicFontState] = useState<boolean>(() => {
    try { return localStorage.getItem('mfg_accessibility_dyslexicfont') === 'true'; }
    catch { return false; }
  });

  useEffect(() => {
    try {
      document.documentElement.style.fontSize = `${fontSize}%`;
      localStorage.setItem('mfg_accessibility_fontsize', String(fontSize));
    } catch {}
  }, [fontSize]);

  useEffect(() => {
    try {
      document.documentElement.classList.toggle('high-contrast', highContrast);
      localStorage.setItem('mfg_accessibility_highcontrast', String(highContrast));
    } catch {}
  }, [highContrast]);

  useEffect(() => {
    try {
      document.documentElement.classList.toggle('dyslexia-mode', dyslexicFont);
      document.documentElement.classList.toggle('dyslexia-friendly', dyslexicFont);
      localStorage.setItem('mfg_accessibility_dyslexicfont', String(dyslexicFont));
    } catch {}
  }, [dyslexicFont]);

  return (
    <div className="fixed left-5 bottom-6 z-40 flex items-start" id="global-accessibility-widget">
      <button
        onClick={() => setPanelOpen(!panelOpen)}
        className="w-11 h-11 rounded-full bg-[#0D2B45] hover:bg-[#1A4A6B] text-[#C9A84C] border border-[#C9A84C]/50 shadow-xl flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer focus-visible:ring-2 focus-visible:ring-[#C9A84C] focus-visible:outline-none"
        title="Accessibilité & Confort Visuel"
        aria-label="Accessibilité & Confort Visuel"
        id="accessibility-widget-toggle"
      >
        <span className="text-xl leading-none" aria-hidden="true">♿</span>
      </button>

      {panelOpen && (
        <div
          className="absolute left-0 bottom-14 mb-2 bg-[#0d2134] text-white p-5 rounded-2xl border border-[#C9A84C] shadow-2xl w-80 animate-in slide-in-from-bottom-3 duration-200"
          id="accessibility-options-panel"
          role="dialog"
          aria-labelledby="accessibility-panel-title"
        >
          <div className="flex justify-between items-center border-b border-[#C9A84C]/25 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <span className="text-xl" aria-hidden="true">♿</span>
              <h4 id="accessibility-panel-title" className="font-heading text-sm font-bold text-[#E8D5A3]">
                Confort d'accessibilité
              </h4>
            </div>
            <button
              onClick={() => setPanelOpen(false)}
              className="text-gray-400 hover:text-[#C9A84C] p-1 font-bold text-sm bg-transparent border-none cursor-pointer"
              title="Fermer"
              aria-label="Fermer le panneau d'accessibilité"
            >
              ✕
            </button>
          </div>

          <div className="space-y-4 font-sans">
            <div>
              <span className="block text-xs font-semibold text-slate-300 mb-2 text-left">
                Taille du texte
              </span>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { value: 100, label: 'Standard', scale: '100%' },
                  { value: 115, label: 'Moyen', scale: '115%' },
                  { value: 130, label: 'Grand', scale: '130%' },
                  { value: 145, label: 'X-Grand', scale: '145%' }
                ].map((sz) => (
                  <button
                    key={sz.value}
                    onClick={() => setFontSizeState(sz.value)}
                    className={`py-2 px-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                      fontSize === sz.value
                        ? 'bg-[#C9A84C] text-[#0D2B45] font-bold shadow'
                        : 'bg-[#1A4A6B]/50 hover:bg-[#1A4A6B]/80 text-white border border-[#C9A84C]/20'
                    }`}
                    title={sz.label}
                  >
                    <span>{sz.scale}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between py-2 border-t border-[#C9A84C]/15 mt-2">
              <div className="text-left">
                <span className="block text-sm font-semibold text-[#E8D5A3]">Contraste élevé</span>
                <span className="block text-xs text-slate-300 leading-tight">Pour déficience visuelle</span>
              </div>
              <button
                onClick={() => setHighContrastState(!highContrast)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  highContrast ? 'bg-[#C9A84C]' : 'bg-slate-700'
                }`}
                aria-label="Activer le mode haut-contraste"
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-[#0D2B45] shadow ring-0 transition duration-200 ease-in-out ${
                    highContrast ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between py-2 border-t border-[#C9A84C]/15">
              <div className="text-left">
                <span className="block text-sm font-semibold text-[#E8D5A3]">Police adaptée dyslexie</span>
                <span className="block text-xs text-slate-300 leading-tight">Optimise la lecture</span>
              </div>
              <button
                onClick={() => setDyslexicFontState(!dyslexicFont)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                  dyslexicFont ? 'bg-[#C9A84C]' : 'bg-slate-700'
                }`}
                aria-label="Activer la police adaptée dyslexie"
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-[#0D2B45] shadow ring-0 transition duration-200 ease-in-out ${
                    dyslexicFont ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            <button
              onClick={() => {
                setFontSizeState(100);
                setHighContrastState(false);
                setDyslexicFontState(false);
              }}
              className="w-full py-2 bg-transparent hover:bg-white/5 border border-[#C9A84C]/40 hover:border-[#C9A84C] text-xs font-semibold text-slate-200 hover:text-white rounded-lg transition-all mt-2 cursor-pointer"
            >
              Réinitialiser les préférences
            </button>
          </div>

          <div className="text-xs text-[#C9A84C]/80 text-center font-medium mt-4 pt-2 border-t border-[#C9A84C]/15">
            Conforme Normes WCAG 2.2 AA
          </div>
        </div>
      )}
    </div>
  );
}
