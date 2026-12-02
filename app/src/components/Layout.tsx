import React from 'react';
import ScrollProgressBar from './layout/ScrollProgressBar';
import ConnectivityAlert from './layout/ConnectivityAlert';
import PushAlertBanner from './layout/PushAlertBanner';
import AccessibilityWidget from './layout/AccessibilityWidget';
import CookieBanner from './layout/CookieBanner';
import ToastContainer from './layout/ToastContainer';
import PushNotificationManager from './push/PushNotificationManager';
import SiteHeader from './layout/SiteHeader';
import SiteFooter from './layout/SiteFooter';
import { useScrollProgress } from './layout/hooks/useScrollProgress';
import { useLayoutToast } from './layout/hooks/useLayoutToast';
import { useConnectivity } from './layout/hooks/useConnectivity';
import { useLivePush } from './layout/hooks/useLivePush';
import { useTheme } from '../context/ThemeContext';
import type { AppLanguageUpper } from '../lib/i18n';
import type { Project, BlogPost } from '../types';

interface LayoutProps {
  children: React.ReactNode;
  activeView: string;
  setActiveView: (view: string) => void;
  language: AppLanguageUpper;
  setLanguage: (lang: AppLanguageUpper) => void;
  setSelectedProject?: (proj: Project | null) => void;
  setSelectedPost?: (post: BlogPost | null) => void;
}

export default function Layout({ children, activeView, setActiveView, language, setLanguage, setSelectedProject, setSelectedPost }: LayoutProps) {
  const scrollProgress = useScrollProgress([activeView, children]);
  const { toast, setToast } = useLayoutToast(language);
  const { isOnline, showConnectionToast } = useConnectivity();
  const { livePush, dismissPush } = useLivePush();
  const { theme } = useTheme();

  return (
    <div
      className={`min-h-screen font-sans flex flex-col selection:bg-[#C9A84C] selection:text-[#0D2B45] transition-colors duration-300 ${
        theme === 'dark' ? 'bg-[#0b1d2e] text-gray-200' : 'bg-[#FDFDFD] text-gray-800'
      }`}
      id="app-root-layout"
    >
      <ScrollProgressBar progress={scrollProgress} />
      <ConnectivityAlert isOnline={isOnline} showConnectionToast={showConnectionToast} />
      <PushAlertBanner livePush={livePush} onDismiss={dismissPush} />

      <SiteHeader
        activeView={activeView}
        setActiveView={setActiveView}
        setSelectedProject={setSelectedProject || (() => {})}
        setSelectedPost={setSelectedPost || (() => {})}
      />

      <main className="flex-1 min-h-0 flex flex-col">{children}</main>

      <SiteFooter
        activeView={activeView}
        setActiveView={setActiveView}
        onSubscribeSuccess={(email, successMessage) => {
          setToast({ message: successMessage, type: 'success' });
        }}
      />

      <AccessibilityWidget />
      <CookieBanner />
      {/* PushNotificationManager FAB disabled per Spec C to keep single floating WhatsApp action */}
      <ToastContainer toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
