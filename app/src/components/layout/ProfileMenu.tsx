import { LayoutDashboard, Users, Award, BookOpen, CalendarDays, X } from 'lucide-react';

interface ProfileMenuProps {
  activeView: string;
  onNavigate: (view: string) => void;
  mobileMenuOpen: boolean;
  setMobileMenuOpen: (open: boolean) => void;
}

const LINKS = [
  { label: 'Dashboard', icon: LayoutDashboard, view: 'dashboard' },
  { label: 'Directory', icon: Users, view: 'directory' },
  { label: 'Certifications', icon: Award, view: 'certifications' },
  { label: 'Resources', icon: BookOpen, view: 'resources' },
  { label: 'Events', icon: CalendarDays, view: 'events' },
];

export default function ProfileMenu({ activeView, onNavigate, mobileMenuOpen, setMobileMenuOpen }: ProfileMenuProps) {
  return (
    <>
      {/* Desktop nav */}
      <nav className="hidden lg:flex items-center gap-1" aria-label="Member navigation">
        {LINKS.map(({ label, icon: Icon, view }) => (
          <button
            key={view}
            onClick={() => onNavigate(view)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-[11px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeView === view
                ? 'text-[#C9A84C] border-b-2 border-[#C9A84C] rounded-none'
                : 'text-gray-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {/* Mobile drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 top-0 z-[60] bg-[#0D2B45]/95 backdrop-blur-md">
          <div className="flex flex-col h-full p-6 pt-24 overflow-y-auto">
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="absolute top-4 right-4 p-2 text-white hover:text-[#C9A84C] cursor-pointer"
              aria-label="Fermer le menu"
            >
              <X className="w-6 h-6" />
            </button>
            <nav className="flex flex-col gap-2">
              {LINKS.map(({ label, icon: Icon, view }) => (
                <button
                  key={view}
                  onClick={() => { onNavigate(view); setMobileMenuOpen(false); }}
                  className={`flex items-center gap-3 px-4 py-3.5 rounded-lg text-sm font-bold uppercase tracking-wider transition-all cursor-pointer ${
                    activeView === view
                      ? 'text-[#C9A84C] bg-[#C9A84C]/10 border-l-2 border-[#C9A84C]'
                      : 'text-gray-200 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{label}</span>
                </button>
              ))}
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
