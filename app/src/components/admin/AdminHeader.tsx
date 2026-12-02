import { Moon, Sun } from 'lucide-react';
import type { AdminTheme, NotifItem } from '../../pages/admin/AdminShared';
import SupabaseStorageBadge from './SupabaseStorageBadge';

interface AdminHeaderProps {
  themeMode: AdminTheme;
  toggleThemeMode: () => void;
  unreadCount: number;
  showNotifDropdown: boolean;
  setShowNotifDropdown: (v: boolean) => void;
  notifItems: NotifItem[];
  setNotifItems: (v: NotifItem[]) => void;
  setUnreadCount: (v: number) => void;
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
  handleLogout: () => Promise<void>;
  userEmail?: string | null;
  missionOrderBadge?: number;
  onMissionOrderClick?: () => void;
}

export default function AdminHeader({
  themeMode, toggleThemeMode, unreadCount, showNotifDropdown, setShowNotifDropdown,
  notifItems, setNotifItems, setUnreadCount, showToast, handleLogout, userEmail,
  missionOrderBadge, onMissionOrderClick
}: AdminHeaderProps) {
  return (
    <>
      <header className={`border-b px-6 py-4 flex justify-between items-center relative z-10 shadow-sm transition-colors duration-300 ${themeMode === 'light' ? 'bg-[#FFFFFF] border-gray-200 text-[#2c3e50]' : 'bg-[#2A3F54] border-[#3E5367] text-white'}`}>
        <div className="flex items-center gap-4">
          <div className={`cursor-pointer transition-colors text-base hidden md:block ${themeMode === 'light' ? 'text-gray-500' : 'text-gray-400'}`}>☰</div>
          <div className="text-[11px] font-mono">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block mr-2 animate-pulse" />
            Secrétariat d'Abidjan · Live Console Realtime
          </div>
          <SupabaseStorageBadge themeMode={themeMode} />
        </div>
        <div className="flex items-center gap-5">
          <button onClick={toggleThemeMode}
            className={`p-1.5 px-3 rounded text-[10px] font-mono font-bold uppercase cursor-pointer flex items-center gap-1.5 transition-all border ${themeMode === 'light' ? 'bg-slate-100 border-slate-300 text-slate-700' : 'bg-[#1ABB9C]/10 border-[#1ABB9C]/25 text-[#1ABB9C]'}`}
            title="Changer de thème">
            {themeMode === 'light' ? <><Moon className="w-3.5 h-3.5 text-indigo-600" /><span>Mode Nuit 🌙</span></> : <><Sun className="w-3.5 h-3.5 text-[#C9A84C]" /><span>Mode Jour ☀️</span></>}
          </button>

          {missionOrderBadge !== undefined && (
            <button onClick={onMissionOrderClick}
              className={`relative cursor-pointer transition-colors p-2 flex items-center rounded-full hover:bg-white/10 ${themeMode === 'light' ? 'text-gray-600' : ''}`}
              title="Ordres de Mission non lus">
              <span className="text-lg">📋</span>
              {missionOrderBadge > 0 && <span className="absolute -top-0.5 -right-0.5 bg-[#C9A84C] text-[#0D2B45] rounded-full text-[8px] h-4 w-4 flex items-center justify-center font-bold">{missionOrderBadge > 9 ? '9+' : missionOrderBadge}</span>}
            </button>
          )}

          <div className="relative">
            <button onClick={() => setShowNotifDropdown(!showNotifDropdown)}
              className={`relative cursor-pointer transition-colors p-2 flex items-center rounded-full hover:bg-white/10 ${themeMode === 'light' ? 'text-gray-600' : ''}`}
              title="Notifications Système">
              <span className="text-lg">✉</span>
              {unreadCount > 0 && <span className="absolute top-0 right-0 bg-red-500 text-white rounded-full text-[8px] h-4 w-4 flex items-center justify-center font-bold animate-pulse">{unreadCount}</span>}
            </button>
            {showNotifDropdown && (
              <div className={`absolute right-0 mt-2 w-80 rounded-lg shadow-2xl border z-50 ${themeMode === 'light' ? 'bg-white border-gray-200 text-[#2c3e50]' : 'bg-[#1e2f3f] border-[#3E5367] text-white'}`}>
                <div className="p-3 border-b flex justify-between items-center bg-[#223547]">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-slate-300 font-bold">Messages Système ({unreadCount})</span>
                  {unreadCount > 0 && <button onClick={() => { setUnreadCount(0); setNotifItems(notifItems.map(item => ({ ...item, read: true }))); showToast('Toutes les notifications ont été marquées comme lues.', 'success'); }}
                    className="text-[9px] font-mono uppercase text-[#1ABB9C] hover:underline cursor-pointer font-bold">Tout lire ✔</button>}
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-gray-700/30">
                  {notifItems.length === 0 ? <div className="p-4 text-center font-mono text-[10px] text-gray-400">Aucun message.</div> : notifItems.map((item) => (                      <div key={item.id} onClick={() => { if (!item.read) { setUnreadCount(Math.max(0, unreadCount - 1)); setNotifItems(notifItems.map(ni => ni.id === item.id ? { ...ni, read: true } : ni)); } }}
                      className={`p-3 text-xs transition-colors hover:bg-slate-500/10 cursor-pointer ${item.read ? 'opacity-60' : 'font-semibold border-l-4 border-[#1ABB9C]'}`}>
                      <div className="flex justify-between items-start"><span className="text-[11px] block">{item.title}</span><span className="text-[8px] font-mono text-gray-400 block">{item.time}</span></div>
                      <p className={`text-[10px] font-sans mt-1 leading-relaxed ${themeMode === 'light' ? 'text-slate-500' : 'text-gray-300'}`}>{item.desc}</p>
                    </div>
                  ))}
                </div>
                <div className="p-2 border-t text-center bg-[#223547]/50 rounded-b-lg"><span className="text-[9px] font-mono text-gray-400">Terminal d'Abidjan active.</span></div>
              </div>
            )}
          </div>

          <div className={`flex items-center gap-2 border-l pl-4 ${themeMode === 'light' ? 'border-gray-200' : 'border-[#3E5367]'}`}>
            <img referrerPolicy="no-referrer" src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150" alt="Avatar" className="w-7 h-7 rounded-full object-cover" />
            <span className={`text-xs font-bold hidden sm:inline ${themeMode === 'light' ? 'text-gray-700' : 'text-gray-200'}`}>{userEmail?.split('@')[0] || 'Admin'}</span>
            <span className="text-[8px] text-gray-400">▼</span>
          </div>
          <button onClick={handleLogout}
            className="py-1.5 px-3 bg-[#E74C3C] text-white hover:bg-red-500 tracking-wider font-mono text-[9px] uppercase font-bold rounded cursor-pointer transition-colors shadow-sm">Déconnexion 🔓</button>
        </div>
      </header>

    </>
  );
}
