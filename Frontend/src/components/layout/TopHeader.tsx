import React, { useState } from 'react';
import { Bell, ChevronDown, LogOut, Menu } from 'lucide-react';
import { NavSection } from '../../types/epms';
import { useAuth } from '../../context/AuthContext';
import { useEpmsData } from '../../context/EpmsDataContext';
import { Avatar } from '../common/Avatar';

interface TopHeaderProps {
  onNavigate: (section: NavSection) => void;
  onOpenMobileMenu: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  onNavigate,
  onOpenMobileMenu,
}) => {
  const { user, logout } = useAuth();
  const { unreadCount } = useEpmsData();
  const [menuOpen, setMenuOpen] = useState(false);

  const displayName = user?.username ?? 'User';
  const primaryRole = user?.roles[0] ?? 'Member';

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#e2eae0] px-4 sm:px-7 py-3">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Hamburger + System Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-lg text-[#185128] hover:bg-[#eef4ec]"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="min-w-0">
            <h1 className="text-base sm:text-[19px] font-bold text-[#142619] truncate leading-tight">
              Employee Performance Management System
            </h1>
            <p className="text-xs sm:text-[13px] font-semibold italic text-[#28853a] leading-tight">
              Jordan River Herbs Plc
            </p>
          </div>
        </div>

        {/* Right: Notifications + Profile */}
        <div className="flex items-center gap-3 sm:gap-5">
          {/* Notification Bell */}
          <button
            onClick={() => onNavigate('notifications')}
            className="relative p-2 rounded-full text-[#304735] hover:bg-[#eef4ec] transition"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-[#e03e3e] text-white text-[10px] font-bold ring-2 ring-white">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Profile dropdown */}
          <div className="relative">
            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-full hover:bg-[#f2f7f0] transition"
            >
              <Avatar name={displayName} size="md" />
              <div className="hidden sm:block text-left leading-tight">
                <div className="text-[13px] font-semibold text-[#16291b]">{displayName}</div>
                <div className="text-[11px] text-[#5e7362]">{primaryRole}</div>
              </div>
              <ChevronDown className="w-4 h-4 text-[#5e7362]" />
            </button>

            {menuOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 mt-2 w-60 bg-white rounded-xl shadow-xl border border-[#dce6da] py-2 z-50">
                  <div className="px-4 py-2 border-b border-[#eef3ec]">
                    <p className="text-xs font-semibold text-[#16291b]">{displayName}</p>
                    {user?.email && (
                      <p className="text-[11px] text-[#5e7362] truncate">{user.email}</p>
                    )}
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {user?.roles.map((r) => (
                        <span
                          key={r}
                          className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#e6f6ea] text-[#1c7c34]"
                        >
                          {r}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-1 pt-1 px-2">
                    <button
                      onClick={() => {
                        setMenuOpen(false);
                        logout();
                      }}
                      className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 transition"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
