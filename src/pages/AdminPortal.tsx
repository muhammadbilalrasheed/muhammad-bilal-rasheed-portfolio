import React, { useState, useEffect, useCallback } from 'react';
import { AdminAuthProvider, useAdminAuth } from '../context/AdminAuthContext';
import AdminLayout from '../components/admin/AdminLayout';
import AdminDashboard from './AdminDashboard';
import AdminProjects from './AdminProjects';
import AdminQuickProjects from './AdminQuickProjects';
import AdminBlogPosts from './AdminBlogPosts';
import AdminTestimonials from './AdminTestimonials';
import AdminServices from './AdminServices';
import AdminFaqs from './AdminFaqs';
import AdminSettings from './AdminSettings';
import AdminUsers from './AdminUsers';
import AdminMessages from './AdminMessages';
import AdminLogin from './AdminLogin';
import Toast, { ToastMessage } from '../components/admin/Toast';
import { AdminTab } from '../components/admin/AdminSidebar';
import { fetchAdminDashboardData } from '../lib/admin';

interface AdminPortalProps {
  onNavigateHome: () => void;
  onRouteChange?: (newRoute: 'admin' | 'admin-login') => void;
  onSettingsSaved?: () => void;
  initialMode?:
    | 'login'
    | 'dashboard'
    | 'projects'
    | 'quick-projects'
    | 'blog'
    | 'testimonials'
    | 'services'
    | 'faq'
    | 'settings'
    | 'users'
    | 'messages';
}

const tabTitles: Record<AdminTab, string> = {
  dashboard: 'Dashboard',
  projects: 'Projects',
  'quick-projects': 'Quick Projects',
  blog: 'Blog Posts',
  testimonials: 'Testimonials',
  services: 'Services',
  faq: 'FAQ',
  'site-settings': 'Site Settings',
  users: 'Users',
  messages: 'Messages',
};

function AdminPortalInner({
  onNavigateHome,
  onRouteChange,
  onSettingsSaved,
  initialMode,
}: AdminPortalProps) {
  const { user, isAdmin, loading } = useAdminAuth();
  const [currentTab, setCurrentTab] = useState<AdminTab>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.toLowerCase();
      if (path.includes('/admin/messages')) {
        return 'messages';
      }
      if (path.includes('/admin/users')) {
        return 'users';
      }
      if (path.includes('/admin/settings') || path.includes('/admin/site-settings')) {
        return 'site-settings';
      }
      if (path.includes('/admin/faqs') || path.includes('/admin/faq')) {
        return 'faq';
      }
      if (path.includes('/admin/services')) {
        return 'services';
      }
      if (path.includes('/admin/testimonials')) {
        return 'testimonials';
      }
      if (path.includes('/admin/quick-projects')) {
        return 'quick-projects';
      }
      if (path.includes('/admin/blog')) {
        return 'blog';
      }
      if (path.includes('/admin/projects')) {
        return 'projects';
      }
    }
    if (initialMode === 'messages') return 'messages';
    if (initialMode === 'users') return 'users';
    if (initialMode === 'settings') return 'site-settings';
    if (initialMode === 'faq') return 'faq';
    if (initialMode === 'services') return 'services';
    if (initialMode === 'testimonials') return 'testimonials';
    if (initialMode === 'quick-projects') return 'quick-projects';
    if (initialMode === 'blog') return 'blog';
    return initialMode === 'projects' ? 'projects' : 'dashboard';
  });
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const [portalToast, setPortalToast] = useState<ToastMessage | null>(null);

  // Sync currentTab with browser back/forward on admin routes
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname.toLowerCase();
      if (path.includes('/admin/messages')) {
        setCurrentTab('messages');
      } else if (path.includes('/admin/users')) {
        setCurrentTab('users');
      } else if (path.includes('/admin/settings') || path.includes('/admin/site-settings')) {
        setCurrentTab('site-settings');
      } else if (path.includes('/admin/faqs') || path.includes('/admin/faq')) {
        setCurrentTab('faq');
      } else if (path.includes('/admin/services')) {
        setCurrentTab('services');
      } else if (path.includes('/admin/testimonials')) {
        setCurrentTab('testimonials');
      } else if (path.includes('/admin/quick-projects')) {
        setCurrentTab('quick-projects');
      } else if (path.includes('/admin/blog')) {
        setCurrentTab('blog');
      } else if (path.includes('/admin/projects')) {
        setCurrentTab('projects');
      } else if (path === '/admin' || path === '/admin/') {
        setCurrentTab('dashboard');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Route guard: redirect unauthenticated visitors from /admin* to /admin/login,
  // and redirect authenticated admins from /admin/login to /admin
  useEffect(() => {
    if (loading || typeof window === 'undefined') return;
    const path = window.location.pathname.toLowerCase();

    if (!user || !isAdmin) {
      if (!path.startsWith('/admin/login')) {
        window.history.replaceState(null, '', '/admin/login');
        onRouteChange?.('admin-login');
      }
    } else {
      if (path.startsWith('/admin/login') || initialMode === 'login') {
        window.history.replaceState(null, '', '/admin');
        setCurrentTab('dashboard');
        onRouteChange?.('admin');
      }
    }
  }, [loading, user, isAdmin, initialMode, onRouteChange]);

  const handleLoginSuccess = useCallback(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.toLowerCase();
      if (path.startsWith('/admin/login') || !path.startsWith('/admin')) {
        window.history.pushState(null, '', '/admin');
        setCurrentTab('dashboard');
      }
    }
    onRouteChange?.('admin');
  }, [onRouteChange]);

  // Sync tab with URL history
  const handleSelectTab = (tab: AdminTab) => {
    setCurrentTab(tab);
    if (tab === 'messages') {
      if (!window.location.pathname.toLowerCase().includes('/admin/messages')) {
        window.history.pushState(null, '', '/admin/messages');
      }
    } else if (tab === 'users') {
      if (!window.location.pathname.toLowerCase().includes('/admin/users')) {
        window.history.pushState(null, '', '/admin/users');
      }
    } else if (tab === 'site-settings') {
      if (!window.location.pathname.toLowerCase().includes('/admin/settings')) {
        window.history.pushState(null, '', '/admin/settings');
      }
    } else if (tab === 'faq') {
      if (!window.location.pathname.toLowerCase().includes('/admin/faqs')) {
        window.history.pushState(null, '', '/admin/faqs');
      }
    } else if (tab === 'services') {
      if (!window.location.pathname.toLowerCase().includes('/admin/services')) {
        window.history.pushState(null, '', '/admin/services');
      }
    } else if (tab === 'testimonials') {
      if (!window.location.pathname.toLowerCase().includes('/admin/testimonials')) {
        window.history.pushState(null, '', '/admin/testimonials');
      }
    } else if (tab === 'quick-projects') {
      if (!window.location.pathname.toLowerCase().includes('/admin/quick-projects')) {
        window.history.pushState(null, '', '/admin/quick-projects');
      }
    } else if (tab === 'blog') {
      if (!window.location.pathname.toLowerCase().includes('/admin/blog')) {
        window.history.pushState(null, '', '/admin/blog');
      }
    } else if (tab === 'projects') {
      if (!window.location.pathname.toLowerCase().includes('/admin/projects')) {
        window.history.pushState(null, '', '/admin/projects');
      }
    } else if (tab === 'dashboard') {
      if (window.location.pathname.toLowerCase() !== '/admin') {
        window.history.pushState(null, '', '/admin');
      }
    }
  };

  // Fetch unread count for notifications badge
  useEffect(() => {
    if (isAdmin) {
      fetchAdminDashboardData()
        .then((res) => {
          setUnreadCount(res.stats.unreadMessages);
        })
        .catch(() => {
          // Non-blocking
        });
    }
  }, [isAdmin, currentTab]);

  // If initial Firebase Auth session check is still resolving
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

  // Protected-route guard: unauthenticated or non-admin users always see AdminLogin
  if (!user || !isAdmin) {
    return (
      <AdminLogin
        onSuccess={handleLoginSuccess}
        onNavigateHome={onNavigateHome}
      />
    );
  }

  // Authenticated Admin Shell
  return (
    <AdminLayout
      currentTab={currentTab}
      onSelectTab={handleSelectTab}
      onViewLiveSite={onNavigateHome}
      pageTitle={tabTitles[currentTab]}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      unreadCount={unreadCount}
    >
      {currentTab === 'projects' ? (
        <AdminProjects
          initialEditingId={editingProjectId}
          onClearInitialEditingId={() => setEditingProjectId(null)}
          onViewLiveSite={onNavigateHome}
        />
      ) : currentTab === 'quick-projects' ? (
        <AdminQuickProjects onViewLiveSite={onNavigateHome} />
      ) : currentTab === 'blog' ? (
        <AdminBlogPosts onViewLiveSite={onNavigateHome} />
      ) : currentTab === 'testimonials' ? (
        <AdminTestimonials onViewLiveSite={onNavigateHome} />
      ) : currentTab === 'services' ? (
        <AdminServices onViewLiveSite={onNavigateHome} />
      ) : currentTab === 'faq' ? (
        <AdminFaqs onViewLiveSite={onNavigateHome} />
      ) : currentTab === 'site-settings' ? (
        <AdminSettings
          onViewLiveSite={onNavigateHome}
          onSettingsSaved={onSettingsSaved}
        />
      ) : currentTab === 'users' ? (
        <AdminUsers
          onViewLiveSite={onNavigateHome}
          onUnauthorizedRedirect={(msg) => {
            setPortalToast({ type: 'error', message: msg });
            handleSelectTab('dashboard');
          }}
        />
      ) : currentTab === 'messages' ? (
        <AdminMessages
          onViewLiveSite={onNavigateHome}
          onUnreadCountChange={setUnreadCount}
        />
      ) : (
        <AdminDashboard
          currentTab={currentTab}
          onSelectTab={handleSelectTab}
          onEditProject={(id) => {
            setEditingProjectId(id);
            handleSelectTab('projects');
          }}
          onViewLiveSite={onNavigateHome}
          searchQuery={searchQuery}
        />
      )}
      <Toast toast={portalToast} onClose={() => setPortalToast(null)} />
    </AdminLayout>
  );
}

export default function AdminPortal(props: AdminPortalProps) {
  return (
    <AdminAuthProvider>
      <AdminPortalInner {...props} />
    </AdminAuthProvider>
  );
}
