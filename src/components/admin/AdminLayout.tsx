import React, { useState } from 'react';
import AdminSidebar, { AdminTab } from './AdminSidebar';
import AdminTopBar from './AdminTopBar';

interface AdminLayoutProps {
  currentTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  onViewLiveSite: () => void;
  pageTitle: string;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  unreadCount?: number;
  children: React.ReactNode;
}

export default function AdminLayout({
  currentTab,
  onSelectTab,
  onViewLiveSite,
  pageTitle,
  searchQuery,
  onSearchChange,
  unreadCount = 0,
  children,
}: AdminLayoutProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F4F4EE] text-[#111111] font-sans antialiased selection:bg-[#C8F542] selection:text-black">
      {/* Sidebar Navigation */}
      <AdminSidebar
        currentTab={currentTab}
        onSelectTab={onSelectTab}
        onViewLiveSite={onViewLiveSite}
        isOpenMobile={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        unreadCount={unreadCount}
      />

      {/* Main Content Area */}
      <div className="lg:pl-[260px] flex flex-col min-h-screen">
        <AdminTopBar
          pageTitle={pageTitle}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
          unreadCount={unreadCount}
          onOpenMessages={() => onSelectTab('messages')}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 [background-image:radial-gradient(#d8d8ce_1px,transparent_1px)] [background-size:16px_16px]">
          <div className="max-w-[1200px] mx-auto w-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
