import React from 'react';
import { Menu, Search, Bell, Shield } from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';

interface AdminTopBarProps {
  pageTitle: string;
  onOpenMobileMenu: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  unreadCount?: number;
  onOpenMessages?: () => void;
}

export default function AdminTopBar({
  pageTitle,
  onOpenMobileMenu,
  searchQuery,
  onSearchChange,
  unreadCount = 0,
  onOpenMessages,
}: AdminTopBarProps) {
  const { user, appUser } = useAdminAuth();

  const adminName = appUser?.name || 'Micke';
  const adminEmail = user?.email || 'Micleofficials@gmail.com';

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
      {/* Left: Mobile hamburger menu trigger & Page Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2.5 rounded-2xl text-slate-600 hover:text-black hover:bg-slate-100 min-h-[44px] min-w-[44px] flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-[#C8F542]"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
              {pageTitle}
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#C8F542] text-black">
              <Shield className="w-3 h-3" />
              Verified Admin
            </span>
          </div>
          <p className="text-xs text-slate-500 font-medium hidden sm:block">
            Portfolio Administration &bull; Firebase Live Sync
          </p>
        </div>
      </div>

      {/* Right controls: Search bar, Notification Bell, Admin Profile Pill */}
      <div className="flex items-center gap-2.5 sm:gap-4">
        {/* Search input matching public pill inputs */}
        <div className="relative hidden md:block w-60 lg:w-72">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-3.5 h-3.5" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search projects, reviews..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-full text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-black focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[38px]"
          />
        </div>

        {/* Notification Bell */}
        <div className="relative">
          <button
            type="button"
            onClick={onOpenMessages}
            className="p-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 transition-colors relative min-h-[44px] min-w-[44px] flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-[#C8F542]"
            aria-label="Notifications"
            title={`${unreadCount} unread message${unreadCount === 1 ? '' : 's'}`}
          >
            <Bell className="w-4 h-4 text-slate-950" />
            {unreadCount > 0 && (
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-[#C8F542] rounded-full ring-2 ring-white" />
            )}
          </button>
        </div>

        {/* Admin profile pill matching public navbar pill design */}
        <div className="flex items-center gap-2.5 pl-2 sm:pl-3 border-l border-slate-200">
          <div className="w-9 h-9 rounded-full bg-black text-[#C8F542] flex items-center justify-center font-black text-xs shadow-2xs border-2 border-slate-200 shrink-0">
            {adminName.charAt(0).toUpperCase()}
          </div>
          <div className="hidden sm:flex flex-col text-left">
            <span className="text-xs font-extrabold text-slate-950 leading-tight">
              {adminName}
            </span>
            <span className="text-[11px] text-slate-500 font-medium leading-tight truncate max-w-[140px]">
              {adminEmail}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
