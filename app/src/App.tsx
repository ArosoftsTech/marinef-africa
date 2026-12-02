import { Suspense, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { syncWithSupabase } from './lib/db';
import Layout from './components/Layout';
import { useHashNavigation } from './hooks/useHashNavigation';
import { useAppLanguage } from './hooks/useAppLanguage';
import { useTheme } from './context/ThemeContext';
import {
  LazyHome,
  LazyAbout,
  LazyProjects,
  LazyEntities,
  LazyBlog,
  LazyDonate,
  LazyDonateThankYou,
  LazyPartners,
  LazyContact,
  LazyPress,
  LazyPortal,
  LazyAdmin,
  LazyHelpCenter,
  LazyDashboard,
  LazyDirectory,
  LazyGallery,
  LazyAuth,
  LazyMemberProfile,
  LazyReports,
  LazyCulture,
  LazyResources,
  LazyCertifications,
  LazyEvents,
  LazyPublicProfile,
  LazyProjectDetail,
} from './hooks/lazyPages';

const pageLoadingFallback = (
  <div className="flex-grow flex items-center justify-center bg-[#FDFDFD] dark:bg-[#0b1d2e] py-32">
    <div className="w-12 h-12 border-4 border-[#0D2B45] border-t-[#C9A84C] rounded-full animate-spin dark:border-[#C9A84C] dark:border-t-[#E8D5A3]" />
  </div>
);

const adminLoadingFallback = (
  <div className="min-h-screen bg-[#0D2B45] flex items-center justify-center">
    <div className="w-10 h-10 border-4 border-[#C9A84C] border-t-transparent rounded-full animate-spin" />
  </div>
);

export default function App() {
  const {
    activeView,
    navigateToView,
    publicProfileCardId,
    projectSlug,
    selectedProject,
    setSelectedProject,
    selectedPost,
    setSelectedPost,
  } = useHashNavigation();

  const { language, setLanguage } = useAppLanguage();
  const { theme } = useTheme();

  // Synchronisation Supabase → cache local au démarrage : les tables publiques
  // sont rapatriées anonymement ; les tables protégées ne passent que pour
  // un admin authentifié (JWT porté par getAuthHeaders).
  useEffect(() => {
    syncWithSupabase();
  }, []);

  // SEO : la console d'administration ne doit jamais être indexée.
  // On injecte <meta name="robots" content="noindex, nofollow"> quand la vue
  // admin est active et on le retire sinon.
  useEffect(() => {
    if (activeView === 'admin') {
      let meta = document.querySelector('meta[name="robots"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'robots');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', 'noindex, nofollow');
    } else {
      document.querySelector('meta[name="robots"]')?.remove();
    }
  }, [activeView]);

  // Admin section — render without Layout wrapper
  if (activeView === 'admin') {
    return (
      <Suspense fallback={adminLoadingFallback}>
        <LazyAdmin setActiveView={navigateToView} />
      </Suspense>
    );
  }

  return (
    <Layout
      activeView={activeView}
      setActiveView={navigateToView}
      language={language}
      setLanguage={setLanguage}
      setSelectedProject={setSelectedProject}
      setSelectedPost={setSelectedPost}
    >
      <Suspense fallback={pageLoadingFallback}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="flex-grow flex flex-col w-full"
          >
            {activeView === 'home' && (
              <LazyHome
                setActiveView={navigateToView}
                setSelectedProject={setSelectedProject}
                setSelectedArticle={(post) => {
                  setSelectedPost(post);
                  navigateToView('blog');
                }}
                language={language}
              />
            )}

            {activeView === 'about' && (
              <LazyAbout language={language} setActiveView={navigateToView} />
            )}

            {activeView === 'projects' && (
              <LazyProjects
                activeView={activeView}
                setActiveView={navigateToView}
                selectedProject={selectedProject}
                setSelectedProject={setSelectedProject}
              />
            )}

            {activeView === 'project-detail' && (
              <LazyProjectDetail
                slug={projectSlug}
                setActiveView={navigateToView}
              />
            )}

            {activeView === 'entities' && (
              <LazyEntities />
            )}

            {activeView === 'blog' && (
              <LazyBlog
                selectedPost={selectedPost}
                setSelectedPost={setSelectedPost}
                setActiveView={navigateToView}
              />
            )}

            {activeView === 'donate' && (
              <LazyDonate />
            )}

            {activeView === 'donate-thank-you' && (
              <LazyDonateThankYou />
            )}

            {activeView === 'donate-cancelled' && (
              <LazyDonateThankYou cancelled />
            )}

            {activeView === 'partners' && (
              <LazyPartners />
            )}

            {activeView === 'press' && (
              <LazyPress />
            )}

            {activeView === 'portal' && (
              <LazyPortal />
            )}

            {activeView === 'contact' && (
              <LazyContact />
            )}

            {activeView === 'help-center' && (
              <LazyHelpCenter language={language as 'FR' | 'EN' | 'PT'} />
            )}

            {activeView === 'dashboard' && (
              <LazyDashboard />
            )}

            {activeView === 'directory' && (
              <LazyDirectory />
            )}

            {activeView === 'gallery' && (
              <LazyGallery />
            )}

            {activeView === 'auth' && (
              <LazyAuth setActiveView={navigateToView} />
            )}

            {activeView === 'profile' && (
              <LazyMemberProfile setActiveView={navigateToView} />
            )}

            {activeView === 'reports' && (
              <LazyReports setActiveView={navigateToView} />
            )}

            {activeView === 'culture' && (
              <LazyCulture setActiveView={navigateToView} />
            )}

            {activeView === 'resources' && (
              <LazyResources />
            )}

            {activeView === 'certifications' && (
              <LazyCertifications />
            )}

            {activeView === 'events' && (
              <LazyEvents />
            )}

            {activeView === 'public-profile' && publicProfileCardId && (
              <LazyPublicProfile cardId={publicProfileCardId} setActiveView={navigateToView} />
            )}
          </motion.div>
        </AnimatePresence>
      </Suspense>
    </Layout>
  );
}
