import React from 'react';
import { BarChart2, FileText, Image, Save, Map, Award, Landmark, Users, Globe, Bell, DollarSign, Home, CreditCard, ClipboardList, Clock, GitBranch, BookOpen, Shield, Compass, MessageSquareQuote, Settings, FolderOpen, ScrollText, KeyRound, Target } from 'lucide-react';
import type { AdminSubTab, AdminTheme } from '../../pages/admin/AdminShared';

interface AdminSidebarProps {
  activeSubTab: AdminSubTab;
  setActiveSubTab: (v: AdminSubTab) => void;
  themeMode: AdminTheme;
  setActiveView?: (view: string) => void;
  userEmail?: string | null;
  missionOrderBadge?: number;
  onBadgeReset?: () => void;
}

const sidebarGeneral: { id: AdminSubTab; label: string; icon: React.ElementType }[] = [
  { id: 'stats', label: 'Dashboard', icon: BarChart2 },
  { id: 'slides', label: 'Carrousel d\'Images Hero', icon: Image },
  { id: 'axes', label: 'Axes d\'Action', icon: Compass },
  { id: 'blog', label: 'CMS Dépêches d\'Info', icon: FileText },
  { id: 'projects', label: 'Programmes Terrain', icon: Save },
  { id: 'timeline', label: 'Ligne de Vie', icon: Clock },
  { id: 'governance-council', label: 'Conseil de Gouvernance', icon: Shield },
  { id: 'organigram', label: 'Organigramme', icon: GitBranch },
  { id: 'reports', label: 'Rapports Annuels & Techniques', icon: BookOpen },
  { id: 'testimonials', label: 'Témoignages', icon: MessageSquareQuote },
  { id: 'pages', label: 'Pages libres', icon: FileText },
  { id: 'hero-banners', label: 'Bannières Hero', icon: Image },
  { id: 'impact', label: 'Charte & Impact', icon: Target },
  { id: 'partners', label: 'Cooptations & Certifs', icon: Award },
  { id: 'cooperatives', label: 'Coopératives d\'Impact (MBD)', icon: Landmark },
  { id: 'members', label: 'Membres & Agents Terrain', icon: Users },
  { id: 'leaders', label: 'Dirigeants Nationaux (Hub CI)', icon: Globe },
  { id: 'cards', label: 'Cartes Membres', icon: CreditCard },
  { id: 'mission-orders', label: 'Ordres de Mission', icon: ClipboardList },
  { id: 'settings', label: 'Paramètres du Site', icon: Settings },
  { id: 'media', label: 'Médiathèque', icon: FolderOpen },
  { id: 'audit', label: "Journal d'Audit", icon: ScrollText },
  { id: 'security', label: 'Sécurité du Compte', icon: KeyRound },
];

const sidebarLive: { id: AdminSubTab; label: string; icon: React.ElementType }[] = [
  { id: 'pushes', label: 'Pushes d\'Urgence', icon: Bell },
  { id: 'transactions', label: 'Grand-Livre Financier', icon: DollarSign },
];

export default function AdminSidebar({ activeSubTab, setActiveSubTab, themeMode, setActiveView, userEmail, missionOrderBadge, onBadgeReset }: AdminSidebarProps) {
  return (
    <aside className={`w-14 md:w-64 shrink-0 flex flex-col border-r relative z-20 shadow-xl transition-colors duration-300 ${themeMode === 'light' ? 'bg-[#2A3F54] text-[#ECF0F1] border-slate-700' : 'bg-[#2A3F54] text-[#ECF0F1] border-[#3E5367]'}`} id="admin-sidebar">
      <div className="p-3 md:p-4 flex items-center justify-center md:justify-between border-b border-[#3E5367] bg-[#223547]">
        <div className="flex items-center gap-2 justify-center md:justify-start">
          <div className="p-1 px-1.5 bg-[#1ABB9C] rounded text-white font-bold text-xs flex items-center justify-center"><span>✿</span></div>
          <span className="font-heading font-extrabold text-sm uppercase tracking-wider text-white hidden md:inline">Gentelella Alela!</span>
        </div>
      </div>

      <div className="p-2 md:p-5 flex items-center justify-center md:justify-start gap-0 md:gap-4 border-b border-[#3E5367]/40">
        <div className="relative">
          <img referrerPolicy="no-referrer" src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150" alt="Admin Avatar" className="w-8 h-8 md:w-11 md:h-11 rounded-full object-cover border-2 border-white/20 shadow-md" />
          <span className="absolute bottom-0 right-0 w-2 h-2 md:w-3 md:h-3 rounded-full bg-[#1ABB9C] border-2 border-[#2A3F54]" />
        </div>
        <div className="flex-1 min-w-0 hidden md:block">
          <span className="text-[10px] font-mono text-gray-400 block tracking-widest uppercase">Welcome,</span>
          <span className="text-xs font-bold text-white truncate block">{userEmail?.split('@')[0] || 'Admin'}</span>
        </div>
      </div>

      <div className="flex-grow overflow-y-auto px-1 md:px-2 py-4 space-y-4 md:space-y-6">
        <div className="space-y-1">
          <span className="text-[10px] font-mono text-gray-400/80 px-3 tracking-widest font-bold hidden md:block mb-2">GENERAL</span>
          {sidebarGeneral.map((tab) => {
            const Icon = tab.icon;
            const isSel = activeSubTab === tab.id;
            return (
              <button key={tab.id} title={tab.label} onClick={() => { setActiveSubTab(tab.id); }}
                className={`w-full py-2.5 px-2 md:px-3 rounded-md text-[11px] font-bold uppercase transition-all tracking-wider text-left flex items-center justify-center md:justify-start gap-0 md:gap-3 cursor-pointer ${isSel ? 'bg-[#3E5367] text-white border-r-4 border-[#1ABB9C] shadow-inner font-extrabold' : 'text-gray-300 hover:text-white hover:bg-[#324557]'}`}>
                <Icon className={`w-4 h-4 shrink-0 ${isSel ? 'text-[#1ABB9C]' : 'text-gray-400'}`} />
                <span className="hidden md:inline truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
        <div className="space-y-1">
          <div className="border-t border-[#3E5367]/20 my-2 md:hidden" />
          <span className="text-[10px] font-mono text-gray-400/80 px-3 tracking-widest font-bold hidden md:block mb-2">LIVE ON</span>
          {sidebarLive.map((tab) => {
            const Icon = tab.icon;
            const isSel = activeSubTab === tab.id;
            return (
              <button key={tab.id} title={tab.label} onClick={() => { setActiveSubTab(tab.id); }}
                className={`w-full py-2.5 px-2 md:px-3 rounded-md text-[11px] font-bold uppercase transition-all tracking-wider text-left flex items-center justify-center md:justify-start gap-0 md:gap-3 cursor-pointer ${isSel ? 'bg-[#3E5367] text-white border-r-4 border-[#1ABB9C] shadow-inner font-extrabold' : 'text-gray-300 hover:text-white hover:bg-[#324557]'}`}>
                <Icon className={`w-4 h-4 shrink-0 ${isSel ? 'text-[#1ABB9C]' : 'text-gray-400'}`} />
                <span className="hidden md:inline truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-1 md:px-2 pb-3 pt-2 border-t border-[#3E5367]/20">
        <button onClick={() => setActiveView?.('home')}
          className="w-full py-2.5 px-2 md:px-3 rounded-md text-[11px] font-bold uppercase transition-all tracking-wider text-left flex items-center justify-center md:justify-start gap-1 md:gap-3 cursor-pointer text-[#C9A84C] hover:text-white hover:bg-[#c9302c]/20 border border-[#C9A84C]/30 hover:border-red-500/30"
          title="Retour Accueil">
          <Home className="w-4 h-4 shrink-0" />
          <span className="hidden md:inline truncate">Retour Accueil</span>
        </button>
      </div>
      <div className="p-2 md:p-4 border-t border-[#3E5367]/40 bg-[#1e2f3f] text-center text-[10px] font-mono text-gray-400">
        <span className="hidden md:inline">Marinef Admin Console </span>v5.4
      </div>
    </aside>
  );
}
