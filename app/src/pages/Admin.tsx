import { Suspense, lazy } from 'react';
import {
  BarChart2, FileText, Bell, Users, DollarSign, Map, Globe,
  Image, Award, Landmark, ShieldAlert
} from 'lucide-react';
import { useAdminState } from '../components/admin/useAdminState';
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminHeader from '../components/admin/AdminHeader';
import AdminConfirmModal from '../components/admin/AdminConfirmModal';
import AdminToast from '../components/admin/AdminToast';
import AdminTabStats from '../components/admin/AdminTabStats';
import AdminTabBlog from '../components/admin/AdminTabBlog';
import AdminTabProjects from '../components/admin/AdminTabProjects';
import AdminTabSlides from '../components/admin/AdminTabSlides';
import AdminTabTimeline from '../components/admin/AdminTabTimeline';
import AdminTabOrganigram from '../components/admin/AdminTabOrganigram';
import AdminTabGovernanceCouncil from '../components/admin/AdminTabGovernanceCouncil';
import AdminTabReports from '../components/admin/AdminTabReports';
import AdminTabPartners from '../components/admin/AdminTabPartners';
import AdminTabPushes from '../components/admin/AdminTabPushes';
import AdminTabTransactions from '../components/admin/AdminTabTransactions';
import AdminTabMembers from '../components/admin/AdminTabMembers';
import AdminTabCooperatives from '../components/admin/AdminTabCooperatives';
import AdminTabLeaders from '../components/admin/AdminTabLeaders';
import AdminTabCards from '../components/admin/AdminTabCards';
import AdminTabMissionOrders from '../components/admin/AdminTabMissionOrders';
import AdminTabAxes from '../components/admin/AdminTabAxes';
import AdminTabTestimonials from '../components/admin/AdminTabTestimonials';
import AdminTabSettings from '../components/admin/AdminTabSettings';
import AdminTabMedia from '../components/admin/AdminTabMedia';
import AdminTabAudit from '../components/admin/AdminTabAudit';
import AdminTabSecurity from '../components/admin/AdminTabSecurity';
import AdminTabImpact from '../components/admin/AdminTabImpact';
import AdminTabPagesLibres from '../components/admin/AdminTabPagesLibres';
import AdminTabHeroBanners from '../components/admin/AdminTabHeroBanners';

const AdminLogin = lazy(() => import('./admin/AdminLogin'));

function TabSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-8 bg-white/10 rounded-xl w-1/3" />
      <div className="h-40 bg-white/5 rounded-xl" />
      <div className="h-40 bg-white/5 rounded-xl" />
    </div>
  );
}

export default function Admin({ setActiveView }: { setActiveView?: (view: string) => void }) {
  const s = useAdminState();
  const t = s.themeMode;

  // Auth guard — tout utilisateur connecté accède au dashboard (droit admin désactivé)
  if (!s.user) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#0D2B45] flex items-center justify-center"><div className="w-8 h-8 border-2 border-[#C9A84C] border-t-transparent rounded-full animate-spin" /></div>}>
        {s.roleChecking ? (
          <div className="min-h-screen bg-[#0D2B45] flex flex-col items-center justify-center gap-3">
            <div className="w-8 h-8 border-2 border-[#C9A84C] border-t-transparent rounded-full animate-spin" />
            <span className="text-[#C9A84C] font-mono text-[10px] uppercase tracking-widest">Vérification des droits…</span>
          </div>
        ) : s.user && !s.isAdmin ? (
          /* Utilisateur connecté mais non-admin → accès refusé */
          <div className="min-h-screen bg-[#0D2B45] flex flex-col items-center justify-center gap-4 p-6 text-center">
            <div className="w-16 h-16 rounded-full bg-red-500/15 border border-red-500/30 flex items-center justify-center">
              <ShieldAlert className="w-8 h-8 text-red-400" />
            </div>
            <div>
              <h2 className="font-heading text-lg uppercase tracking-[0.15em] text-white font-bold">Accès Refusé</h2>
              <p className="text-gray-300/80 text-xs mt-2 max-w-sm leading-relaxed">
                Votre compte ne dispose pas des droits administrateur requis pour
                accéder à l'Administration Centrale.
              </p>
            </div>
            <button
              onClick={() => setActiveView?.('home')}
              className="mt-2 px-6 py-2.5 bg-[#C9A84C] text-[#0D2B45] font-mono text-[11px] font-bold uppercase tracking-widest rounded-xl hover:shadow-[0_4px_25px_rgba(201,168,76,0.4)] transition-all cursor-pointer"
            >
              Retour à l'accueil
            </button>
          </div>
        ) : (
          <AdminLogin
            onLogin={s.handleLogin}
            adminUsername={s.adminUsername}
            setAdminUsername={s.setAdminUsername}
            adminPassword={s.adminPassword}
            setAdminPassword={s.setAdminPassword}
            loginError={s.loginError}
            pendingMfaChallengeId={s.pendingMfaChallengeId}
            mfaCode={s.mfaCode}
            setMfaCode={s.setMfaCode}
            onMfaVerify={s.handleMfaVerify}
            onCancelMfa={s.cancelMfaChallenge}
            onPasswordReset={s.handlePasswordReset}
          />
        )}
      </Suspense>
    );
  }

  return (
    <div className={`min-h-screen flex flex-row font-sans transition-colors duration-300 ${t === 'light' ? 'bg-[#F3F5F8] text-[#2C3E50]' : 'bg-[#2A3F54] text-[#ECF0F1]'}`} id="admin-main-room">
      <AdminSidebar
        activeSubTab={s.activeSubTab}
        setActiveSubTab={s.setActiveSubTab}
        themeMode={s.themeMode}
        setActiveView={setActiveView}
        userEmail={s.user?.email}
        missionOrderBadge={s.adminNewMissionOrderCount}
        onBadgeReset={s.resetAdminNewMissionOrderCount}
      />

      <main className={`flex-1 min-h-screen flex flex-col transition-colors duration-300 ${t === 'light' ? 'bg-[#F2F5F8] text-[#2c3e50]' : 'bg-[#1A3047] text-[#ECF0F1]'}`} id="admin-right-workspace">
        <AdminHeader
          themeMode={s.themeMode}
          toggleThemeMode={s.toggleThemeMode}
          unreadCount={s.unreadCount}
          showNotifDropdown={s.showNotifDropdown}
          setShowNotifDropdown={s.setShowNotifDropdown}
          notifItems={s.notifItems}
          setNotifItems={s.setNotifItems}
          setUnreadCount={s.setUnreadCount}
          showToast={s.showToast}
          handleLogout={s.handleLogout}
          userEmail={s.user?.email}
          missionOrderBadge={s.adminNewMissionOrderCount}
          onMissionOrderClick={() => { s.setActiveSubTab('mission-orders'); s.resetAdminNewMissionOrderCount(); }}
        />

        <div className="p-6 md:p-8 space-y-8 flex-grow">

          {/* KPI Metrics Row */}
          <section className={`grid grid-cols-2 md:grid-cols-6 gap-4 p-4 rounded-xl border transition-colors duration-300 ${t === 'light' ? 'bg-[#FFFFFF] border-gray-250 shadow-sm' : 'bg-[#2A3F54]/40 border-white/5'}`}>
            {[
              { label: 'Capitaux déclarés', value: `${s.kpis.capitaux.toLocaleString('fr-FR')} €`, color: 'text-[#1ABB9C]' },
              { label: 'Boursières CFAE', value: `${s.kpis.boursesCount}`, color: t === 'light' ? 'text-slate-800' : 'text-white' },
              { label: 'Agricultrices MBD', value: `${s.kpis.agricultricesCount}`, color: t === 'light' ? 'text-slate-800' : 'text-white' },
              { label: 'Partenaires', value: `${s.partnersList.length}`, color: t === 'light' ? 'text-slate-800' : 'text-white' },
              { label: 'Dons affichés', value: `${s.transactions.length}`, color: t === 'light' ? 'text-slate-800' : 'text-white' },
              { label: 'Notes d’audit', value: s.kpis.auditNotes ? 'Renseignées' : 'Non renseignées', color: t === 'light' ? 'text-slate-800' : 'text-[#E8D5A3]' },
            ].map((kpi, i) => (
              <div key={i} className={`text-center py-1 ${i < 5 ? `md:border-r ${t === 'light' ? 'border-gray-150' : 'border-white/5'}` : ''}`}>
                <span className={`font-mono text-[10px] uppercase font-bold block mb-1 ${t === 'light' ? 'text-slate-500' : 'text-gray-400'}`}>{kpi.label}</span>
                <span className={`text-lg md:text-xl font-mono font-extrabold block ${kpi.color}`}>{kpi.value}</span>
              </div>
            ))}
          </section>

          {/* Notification Push Popup */}
          {s.notificationPopup && (
            <div className="max-w-xl mx-auto bg-white text-[#0D2B45] p-5 rounded-xl border-t-4 border-[#1ABB9C] shadow-2xl flex items-start gap-4" id="simulated-push-popup">
              <div className="p-3 bg-slate-150 rounded-full text-[#1ABB9C]"><Bell className="w-6 h-6 animate-pulse fill-current" /></div>
              <div className="flex-grow space-y-1">
                <span className="text-[10px] font-mono text-gray-400 block uppercase font-bold">Alerte Push (Cible : {s.notificationPopup.target})</span>
                <h4 className="font-heading text-sm font-semibold uppercase">{s.notificationPopup.title}</h4>
                <p className="text-gray-600 text-xs font-sans leading-normal">{s.notificationPopup.msg}</p>
                <div className="pt-2 text-right"><button onClick={() => s.setNotificationPopup(null)} className="px-2.5 py-1 bg-[#2A3F54] text-white font-mono text-[9px] uppercase font-bold rounded cursor-pointer">Fermer</button></div>
              </div>
            </div>
          )}

          {/* Tab Content */}
          <Suspense fallback={<TabSkeleton />}>
            {s.activeSubTab === 'stats' && <AdminTabStats s={s} />}
            {s.activeSubTab === 'blog' && <AdminTabBlog s={s} />}
            {s.activeSubTab === 'projects' && <AdminTabProjects s={s} />}
            {s.activeSubTab === 'slides' && <AdminTabSlides s={s} />}
            {s.activeSubTab === 'timeline' && <AdminTabTimeline s={s} />}
            {s.activeSubTab === 'organigram' && <AdminTabOrganigram s={s} />}
            {s.activeSubTab === 'governance-council' && <AdminTabGovernanceCouncil s={s} />}
            {s.activeSubTab === 'reports' && <AdminTabReports s={s} />}
            {s.activeSubTab === 'partners' && <AdminTabPartners s={s} />}
            {s.activeSubTab === 'pushes' && <AdminTabPushes s={s} />}
            {s.activeSubTab === 'transactions' && <AdminTabTransactions s={s} />}
            {s.activeSubTab === 'members' && <AdminTabMembers s={s} />}
            {s.activeSubTab === 'cooperatives' && <AdminTabCooperatives s={s} />}
            {s.activeSubTab === 'leaders' && <AdminTabLeaders s={s} />}
            {s.activeSubTab === 'cards' && <AdminTabCards s={s} />}
            {s.activeSubTab === 'mission-orders' && <AdminTabMissionOrders s={s} />}
            {s.activeSubTab === 'axes' && <AdminTabAxes s={s} />}
            {s.activeSubTab === 'testimonials' && <AdminTabTestimonials s={s} />}
            {s.activeSubTab === 'settings' && <AdminTabSettings s={s} />}
            {s.activeSubTab === 'media' && <AdminTabMedia s={s} />}
            {s.activeSubTab === 'audit' && <AdminTabAudit s={s} />}
            {s.activeSubTab === 'security' && <AdminTabSecurity s={s} />}
            {s.activeSubTab === 'impact' && <AdminTabImpact s={s} />}
            {s.activeSubTab === 'pages' && <AdminTabPagesLibres s={s} />}
            {s.activeSubTab === 'hero-banners' && <AdminTabHeroBanners s={s} />}
          </Suspense>
        </div>
      </main>

      <AdminConfirmModal
        confirmModal={s.confirmModal}
        setConfirmModal={s.setConfirmModal}
        themeMode={s.themeMode}
      />
      <AdminToast
        toastMessage={s.toastMessage}
        toastType={s.toastType}
        setToastMessage={s.setToastMessage as (v: string | null) => void}
      />
    </div>
  );
}
