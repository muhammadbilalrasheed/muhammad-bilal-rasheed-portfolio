import React from 'react';
import {
  LayoutDashboard,
  FolderKanban,
  Zap,
  Quote,
  Layers,
  FileText,
  HelpCircle,
  Sliders,
  Users,
  Mail,
  ExternalLink,
  LogOut,
  X,
} from 'lucide-react';
import { useAdminAuth } from '../../context/AdminAuthContext';

export type AdminTab =
  | 'dashboard'
  | 'projects'
  | 'quick-projects'
  | 'blog'
  | 'testimonials'
  | 'services'
  | 'faq'
  | 'site-settings'
  | 'users'
  | 'messages';

interface AdminSidebarProps {
  currentTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  onViewLiveSite: () => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  unreadCount?: number;
}

export default function AdminSidebar({
  currentTab,
  onSelectTab,
  onViewLiveSite,
  isOpenMobile,
  onCloseMobile,
  unreadCount = 0,
}: AdminSidebarProps) {
  const { signOutUser, appUser } = useAdminAuth();

  const navItems = [
    { id: 'dashboard' as AdminTab, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'projects' as AdminTab, label: 'Projects', icon: FolderKanban },
    { id: 'quick-projects' as AdminTab, label: 'Quick Projects', icon: Zap },
    { id: 'blog' as AdminTab, label: 'Blog Posts', icon: FileText },
    { id: 'testimonials' as AdminTab, label: 'Testimonials', icon: Quote },
    { id: 'services' as AdminTab, label: 'Services', icon: Layers },
    { id: 'faq' as AdminTab, label: 'FAQ', icon: HelpCircle },
    { id: 'site-settings' as AdminTab, label: 'Site Settings', icon: Sliders },
    { id: 'users' as AdminTab, label: 'Users', icon: Users },
    {
      id: 'messages' as AdminTab,
      label: 'Messages',
      icon: Mail,
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
  ];

  const handleNavClick = (tab: AdminTab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const handleLogout = async () => {
    await signOutUser();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200/90 shadow-2xs">
      {/* Sidebar Header matching Public Navbar Brand */}
      <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative shrink-0">
            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-slate-200">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
                alt="Muhammad Bilal Rasheed"
                className="w-full h-full object-cover"
              />
            </div>
            <span
              className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#C8F542] border-2 border-white"
              aria-hidden="true"
            />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-sm tracking-tight text-slate-950 truncate max-w-[130px]">
              {appUser?.name || 'M. Bilal Rasheed'}
            </span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="bg-[#C8F542] text-black text-[10px] font-extrabold px-2 py-0.2 rounded-full uppercase tracking-wider">
                Admin
              </span>
            </div>
          </div>
        </div>

        {/* Mobile close button */}
        <button
          onClick={onCloseMobile}
          className="lg:hidden p-2 rounded-xl text-slate-400 hover:text-black hover:bg-slate-100 min-h-[44px] min-w-[44px] flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-[#C8F542]"
          aria-label="Close menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation items */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          Portfolio Management
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`w-full relative flex items-center gap-3 px-3.5 py-3 rounded-2xl text-xs sm:text-sm font-semibold transition-all group min-h-[44px] focus:outline-none focus:ring-2 focus:ring-[#C8F542] ${
                isActive
                  ? 'bg-[#F4F4EE] text-slate-950 shadow-2xs font-bold'
                  : 'text-slate-600 hover:text-black hover:bg-slate-50'
              }`}
            >
              {/* Lime active left indicator */}
              {isActive && (
                <div className="absolute left-0 top-2.5 bottom-2.5 w-1.5 bg-[#C8F542] rounded-r-md" />
              )}

              <Icon
                className={`w-4 h-4 transition-colors shrink-0 ${
                  isActive ? 'text-black' : 'text-slate-400 group-hover:text-black'
                }`}
              />
              <span className="flex-1 text-left">{item.label}</span>

              {item.badge !== undefined && (
                <span className="px-2 py-0.5 text-[10px] font-extrabold rounded-full bg-black text-[#C8F542]">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer */}
      <div className="p-4 border-t border-slate-100 space-y-1.5 bg-white">
        <button
          onClick={onViewLiveSite}
          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs font-bold text-slate-800 hover:text-black hover:bg-[#F4F4EE] transition-colors min-h-[44px] focus:outline-none focus:ring-2 focus:ring-[#C8F542]"
        >
          <span className="flex items-center gap-2.5">
            <ExternalLink className="w-4 h-4 text-slate-400" />
            <span>View Live Site</span>
          </span>
          <span className="text-[#C8F542] font-black text-sm">&rarr;</span>
        </button>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-xs font-bold text-red-600 hover:bg-red-50 transition-colors min-h-[44px] focus:outline-none focus:ring-2 focus:ring-red-400"
        >
          <LogOut className="w-4 h-4" />
          <span>Log out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar (260px) */}
      <aside className="hidden lg:block w-[260px] fixed inset-y-0 left-0 z-40">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {isOpenMobile && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          {/* Drawer content */}
          <div className="relative w-[280px] max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
}
