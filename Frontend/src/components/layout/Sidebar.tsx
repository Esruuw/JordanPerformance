import React from 'react';
import {
  BarChart3,
  Bell,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Home,
  Leaf,
  Settings,
  ShieldCheck,
  Star,
  Users,
  X,
} from 'lucide-react';
import { NavSection } from '../../types/epms';
import { useEpmsData } from '../../context/EpmsDataContext';
import { useAuth } from '../../context/AuthContext';

interface SidebarProps {
  activeSection: NavSection;
  onSelect: (section: NavSection) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string; moduleKey: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'dashboard', label: 'Dashboard', moduleKey: 'dashboard', icon: Home },
  { id: 'employees', label: 'Employees', moduleKey: 'employees', icon: Users },
  { id: 'departments', label: 'Departments', moduleKey: 'departments', icon: Building2 },
  { id: 'positions', label: 'Roles & Permissions', moduleKey: 'rolesPermissions', icon: ShieldCheck },
  { id: 'users', label: 'System Users', moduleKey: 'users', icon: Users },
  { id: 'criteria', label: 'Evaluation Criteria', moduleKey: 'criteria', icon: Star },
  { id: 'evaluations', label: 'Daily Evaluations', moduleKey: 'evaluations', icon: ClipboardCheck },
  { id: 'approvals', label: 'Approvals', moduleKey: 'approvals', icon: CheckCircle2 },
  { id: 'reports', label: 'Performance Reports', moduleKey: 'reports', icon: BarChart3 },
  { id: 'notifications', label: 'Notifications', moduleKey: 'notifications', icon: Bell },
  { id: 'settings', label: 'Settings', moduleKey: 'settings', icon: Settings },
];

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelect,
  mobileOpen,
  onCloseMobile,
}) => {
  const { unreadCount } = useEpmsData();
  const { user } = useAuth();

  const content = (
    <aside className="relative flex flex-col w-64 h-full bg-[#114621] text-white select-none overflow-hidden shadow-xl">
      {/* Bottom botanical background photo blended into forest green */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-60 bg-cover bg-center opacity-55"
        style={{ backgroundImage: "url('/images/sidebar-leaves.jpg')" }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, #114621 0%, #114621 58%, rgba(17,70,33,0.55) 80%, rgba(10,42,19,0.92) 100%)',
        }}
      />

      {/* Brand header */}
      <div className="relative z-10 flex items-center justify-between px-5 pt-5 pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center shadow-md shrink-0">
            <Leaf className="w-5 h-5 text-[#1b7a32]" />
          </div>
          <div className="leading-tight">
            <div className="text-[15px] font-bold tracking-tight text-white">Jordan River</div>
            <div className="text-[13px] font-semibold text-[#c7ebd0]">Herbs Plc</div>
          </div>
        </div>
        <button
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-white/80 hover:bg-white/10"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="relative z-10 flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {NAV_ITEMS.filter((item) => {
          const accessLevel = user?.permissions?.[item.moduleKey];
          return Boolean(accessLevel && accessLevel !== 'No Access');
        }).map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                onSelect(item.id);
                onCloseMobile();
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-lg text-[13.5px] transition-all duration-150 ${
                isActive
                  ? 'bg-gradient-to-r from-[#34a049] to-[#267c37] text-white font-semibold shadow-md'
                  : 'text-[#e3f2e6]/90 hover:bg-white/10 hover:text-white font-medium'
              }`}
            >
              <span className="flex items-center gap-3">
                <Icon className={`w-[18px] h-[18px] ${isActive ? 'text-white' : 'text-[#b7dec0]'}`} />
                <span>{item.label}</span>
              </span>
              {item.id === 'notifications' && unreadCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[11px] font-bold rounded-full bg-[#e03e3e] text-white shadow-xs">
                  {unreadCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom tagline */}
      <div className="relative z-10 px-5 pb-5 pt-3 text-center">
        <p className="font-display-italic text-[14.5px] leading-snug text-white drop-shadow">
          Growing Performance...
          <br />
          Together
        </p>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <div className="hidden lg:block h-screen sticky top-0 shrink-0">{content}</div>

      {/* Mobile slide-over */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
};
