import React, { useState, useEffect, useCallback } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import AllWork from './pages/AllWork';
import QuickProjects from './pages/QuickProjects';
import HowIWork from './pages/HowIWork';
import ProjectDetail from './pages/ProjectDetail';
import AdminPortal from './pages/AdminPortal';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { getSiteSettings } from './lib/firestore';
import { SiteSettings } from './types';

type PublicRoute = 'home' | 'all-work' | 'quick-projects' | 'process' | 'project-detail';
type AppRoute = PublicRoute | 'admin' | 'admin-login';

export default function App() {
  const getInitialRoute = (): AppRoute => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.toLowerCase();
      if (path === '/admin/login' || path.startsWith('/admin/login')) {
        return 'admin-login';
      }
      if (path === '/admin' || path.startsWith('/admin')) {
        return 'admin';
      }
    }
    return 'home';
  };

  const [route, setRoute] = useState<AppRoute>(getInitialRoute);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('sportefy');
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);

  const refreshSiteSettings = useCallback(() => {
    getSiteSettings()
      .then((settings) => {
        if (settings) setSiteSettings(settings);
      })
      .catch((err) => {
        console.warn('Error fetching siteSettings in App:', err);
      });
  }, []);

  useEffect(() => {
    refreshSiteSettings();
  }, [refreshSiteSettings]);

  // Handle browser back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname.toLowerCase();
      if (path.startsWith('/admin/login')) {
        setRoute('admin-login');
      } else if (path.startsWith('/admin')) {
        setRoute('admin');
      } else {
        setRoute('home');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Keyboard shortcut Ctrl+Shift+A or Cmd+Shift+A for easy admin portal toggle
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        if (route === 'admin' || route === 'admin-login') {
          window.history.pushState(null, '', '/');
          setRoute('home');
        } else {
          window.history.pushState(null, '', '/admin');
          setRoute('admin');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [route]);

  // Scroll to top on page change
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [route, selectedProjectId]);

  const handleNavigatePublic = (page: PublicRoute) => {
    if (route === 'admin' || route === 'admin-login') {
      window.history.pushState(null, '', '/');
    }
    setRoute(page);
  };

  const handleNavigateHomeFromAdmin = () => {
    refreshSiteSettings();
    window.history.pushState(null, '', '/');
    setRoute('home');
  };

  return (
    <AdminAuthProvider>
      <div className="min-h-screen bg-[#F4F4EE] text-[#111111] font-sans selection:bg-[#C8F542] selection:text-black">
        {route === 'admin' || route === 'admin-login' ? (
          <AdminPortal
            initialMode={route === 'admin-login' ? 'login' : 'dashboard'}
            onNavigateHome={handleNavigateHomeFromAdmin}
            onRouteChange={setRoute}
            onSettingsSaved={refreshSiteSettings}
          />
        ) : (
          <>
            <Navbar
              currentPage={route}
              setCurrentPage={handleNavigatePublic}
              siteSettings={siteSettings}
            />

            {route === 'home' && (
              <Home
                setCurrentPage={handleNavigatePublic}
                setSelectedProjectId={setSelectedProjectId}
                siteSettings={siteSettings}
              />
            )}

            {route === 'all-work' && (
              <AllWork setCurrentPage={handleNavigatePublic} setSelectedProjectId={setSelectedProjectId} />
            )}

            {route === 'quick-projects' && (
              <QuickProjects setCurrentPage={handleNavigatePublic} setSelectedProjectId={setSelectedProjectId} />
            )}

            {route === 'process' && (
              <HowIWork setCurrentPage={handleNavigatePublic} />
            )}

            {route === 'project-detail' && (
              <ProjectDetail
                selectedProjectId={selectedProjectId}
                setCurrentPage={handleNavigatePublic}
                setSelectedProjectId={setSelectedProjectId}
              />
            )}

            <Footer setCurrentPage={handleNavigatePublic} siteSettings={siteSettings} />
          </>
        )}
      </div>
    </AdminAuthProvider>
  );
}
