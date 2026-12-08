import React, { useState, useEffect } from 'react';
import { useAdminAuth } from '../context/AdminAuthContext';
import AdminLayout from '../components/admin/AdminLayout';
import AdminDashboard from './AdminDashboard';
import AdminLogin from './AdminLogin';
import { AdminTab } from '../components/admin/AdminSidebar';
import { fetchAdminDashboardData } from '../lib/admin';

interface AdminPortalProps {
  onNavigateHome: () => void;
  initialMode?: 'login' | 'dashboard';
}

const tabTitles: Record<AdminTab, string> = {
  dashboard: 'Dashboard',
  projects: 'Projects',
  'quick-projects': 'Quick Projects',
  testimonials: 'Testimonials',
  services: 'Services',
  faq: 'FAQ',
  'site-settings': 'Site Settings',
  users: 'Users',
  messages: 'Messages',
};

export default function AdminPortal({ onNavigateHome, initialMode }: AdminPortalProps) {
  const { user, isAdmin, loading } = useAdminAuth();
  const [currentTab, setCurrentTab] = useState<AdminTab>('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch unread count for notifications badge
  useEffect(() => {
    if (isAdmin) {
      fetchAdminDashboardData().then((res) => {
        setUnreadCount(res.stats.unreadMessages);
      }).catch(() => {
        // Non-blocking
      });
    }
  }, [isAdmin]);

  // If auth state is still resolving
  if (loading) {
    return (
      <div className="min-h-screen bg-[#F4F4EE] flex flex-col items-center justify-center p-6 selection:bg-[#C8F542] selection:text-black [background-image:radial-gradient(#d1d1c7_1px,transparent_1px)] [background-size:20px_20px]">
        <div className="w-full max-w-sm bg-white rounded-3xl p-8 border border-slate-200 shadow-2xl text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-black text-[#C8F542] flex items-center justify-center font-black text-lg mx-auto border-2 border-slate-200 shadow-xs">
            MR
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-950 tracking-tight">
              Verifying <span className="font-italic-serif font-normal text-black text-xl">Admin Session</span>
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-1">
              Synchronizing with Firebase Auth & Firestore...
            </p>
          </div>
          <div className="w-7 h-7 border-3 border-black/20 border-t-black rounded-full animate-spin mx-auto mt-2" />
        </div>
      </div>
    );
  }

  // If user is not authenticated or not authorized as admin -> render AdminLogin
  if (!user || !isAdmin || initialMode === 'login') {
    return (
      <AdminLogin
        onSuccess={() => {
          if (window.location.pathname !== '/admin') {
            window.history.pushState(null, '', '/admin');
          }
        }}
        onNavigateHome={onNavigateHome}
      />
    );
  }

  // Authenticated Admin Dashboard
  return (
    <AdminLayout
      currentTab={currentTab}
      onSelectTab={setCurrentTab}
      onViewLiveSite={onNavigateHome}
      pageTitle={tabTitles[currentTab]}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      unreadCount={unreadCount}
    >
      <AdminDashboard
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        onViewLiveSite={onNavigateHome}
        searchQuery={searchQuery}
      />
    </AdminLayout>
  );
}
