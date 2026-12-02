import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HelmetProvider } from 'react-helmet-async';
import App from './App.tsx';
import './index.css';
import './i18n';
import { ToastProvider } from './components/ui/Toast';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <HelmetProvider>
        <ThemeProvider>
          <ToastProvider>
            <AuthProvider>
              <App />
            </AuthProvider>
          </ToastProvider>
        </ThemeProvider>
      </HelmetProvider>
    </ErrorBoundary>
  </StrictMode>,
);

// Prevent third-party injected scripts (Google Translate banners/spacers) from adding blank space
if (typeof window !== 'undefined' && typeof MutationObserver !== 'undefined') {
  const sanitizeInjectedNodes = () => {
    document.querySelectorAll('[class*="VIpgJd-"], .skiptranslate, iframe[id*=":"]').forEach((el) => {
      const htmlEl = el as HTMLElement;
      if (htmlEl.style.display !== 'none' || htmlEl.offsetHeight > 0) {
        htmlEl.style.setProperty('display', 'none', 'important');
        htmlEl.style.setProperty('height', '0px', 'important');
        htmlEl.style.setProperty('position', 'absolute', 'important');
        htmlEl.style.setProperty('top', '-9999px', 'important');
      }
    });
    Array.from(document.body.children).forEach((el) => {
      if (el.id !== 'root' && el.id !== 'google_translate_element') {
        const htmlEl = el as HTMLElement;
        htmlEl.style.setProperty('display', 'none', 'important');
        htmlEl.style.setProperty('height', '0px', 'important');
        htmlEl.style.setProperty('position', 'absolute', 'important');
        htmlEl.style.setProperty('top', '-9999px', 'important');
      }
    });
    if (document.body.style.top && document.body.style.top !== '0px') {
      document.body.style.setProperty('top', '0px', 'important');
    }
  };

  const observer = new MutationObserver(sanitizeInjectedNodes);
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
  window.addEventListener('load', sanitizeInjectedNodes);
}
