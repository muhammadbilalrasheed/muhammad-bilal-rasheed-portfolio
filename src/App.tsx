import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import AllWork from './pages/AllWork';
import QuickProjects from './pages/QuickProjects';
import HowIWork from './pages/HowIWork';
import ProjectDetail from './pages/ProjectDetail';
import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';
import AdminPortal from './pages/AdminPortal';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { getProjects, getQuickProjects, getSiteSettings } from './lib/firestore';
import { projectsData, quickProjectsFallbackData } from './data/projects';
import { BlogPost as BlogPostModel, Project, SiteSettings } from './types';
import {
  AppRoute,
  PublicRoute,
  getPathForPublicRoute,
  parseAppRoute,
} from './lib/router';
import { applySeoToDocument } from './lib/seo';

export default function App() {
  const initialParsed = useMemo(() => {
    if (typeof window !== 'undefined') {
      return parseAppRoute(window.location.pathname);
    }
    return { route: 'home' as AppRoute };
  }, []);

  const [route, setRoute] = useState<AppRoute>(initialParsed.route);
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    initialParsed.projectSlug || 'uray'
  );
  const selectedProjectIdRef = useRef<string>(initialParsed.projectSlug || 'uray');
  const [selectedBlogSlug, setSelectedBlogSlug] = useState<string>(
    initialParsed.blogSlug || ''
  );
  const selectedBlogSlugRef = useRef<string>(initialParsed.blogSlug || '');

  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);
  const [siteSettingsLoaded, setSiteSettingsLoaded] = useState<boolean>(false);
  const [projects, setProjects] = useState<Project[]>(projectsData);
  const [quickProjects, setQuickProjects] = useState<Project[]>(
    quickProjectsFallbackData
  );
  const [resolvedDetailProject, setResolvedDetailProject] =
    useState<Project | null>(null);
  const [resolvedBlogPost, setResolvedBlogPost] =
    useState<BlogPostModel | null>(null);

  const inAppHistoryCountRef = useRef<number>(0);
  const pendingSectionRef = useRef<string | null>(
    initialParsed.route === 'about' ? 'about' : null
  );

  const refreshSiteSettings = useCallback(() => {
    getSiteSettings()
      .then((settings) => {
        if (settings) setSiteSettings(settings);
      })
      .catch((err) => {
        console.warn('Error fetching siteSettings in App:', err);
      })
      .finally(() => {
        setSiteSettingsLoaded(true);
      });
  }, []);

  useEffect(() => {
    refreshSiteSettings();
    Promise.allSettled([getProjects(), getQuickProjects()]).then(
      ([projRes, quickRes]) => {
        if (
          projRes.status === 'fulfilled' &&
          projRes.value &&
          projRes.value.length > 0
        ) {
          setProjects(projRes.value);
        }
        if (
          quickRes.status === 'fulfilled' &&
          quickRes.value &&
          quickRes.value.length > 0
        ) {
          setQuickProjects(quickRes.value as unknown as Project[]);
        }
      }
    );
  }, [refreshSiteSettings]);

  const pushAppUrl = useCallback((targetPath: string, replace = false) => {
    if (typeof window === 'undefined') return;
    if (window.location.pathname === targetPath) return;
    if (replace) {
      window.history.replaceState({ inApp: true }, '', targetPath);
    } else {
      window.history.pushState({ inApp: true }, '', targetPath);
      inAppHistoryCountRef.current += 1;
    }
  }, []);

  // Handle browser back/forward buttons across all routes
  useEffect(() => {
    const handlePopState = () => {
      const parsed = parseAppRoute(window.location.pathname);
      if (parsed.projectSlug) {
        selectedProjectIdRef.current = parsed.projectSlug;
        setSelectedProjectId(parsed.projectSlug);
      }
      if (parsed.route === 'blog-post' && parsed.blogSlug) {
        selectedBlogSlugRef.current = parsed.blogSlug;
        setSelectedBlogSlug(parsed.blogSlug);
        setResolvedBlogPost(null);
      }
      if (parsed.route === 'about') {
        pendingSectionRef.current = 'about';
      }
      inAppHistoryCountRef.current = Math.max(0, inAppHistoryCountRef.current - 1);
      setRoute(parsed.route);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Keyboard shortcut Ctrl+Shift+A or Cmd+Shift+A for admin portal toggle
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && (e.key === 'A' || e.key === 'a')) {
        e.preventDefault();
        if (route === 'admin' || route === 'admin-login') {
          pushAppUrl('/');
          setRoute('home');
        } else {
          pushAppUrl('/admin');
          setRoute('admin');
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [route, pushAppUrl]);

  // Scroll to top or pending section on page change
  useEffect(() => {
    if (route === 'admin' || route === 'admin-login') return;

    const sectionToScroll =
      route === 'about' ? 'about' : pendingSectionRef.current;

    if ((route === 'home' || route === 'about') && sectionToScroll) {
      pendingSectionRef.current = null;
      const timer = window.setTimeout(() => {
        document
          .getElementById(sectionToScroll)
          ?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
      return () => window.clearTimeout(timer);
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [route, selectedProjectId, selectedBlogSlug]);

  const resolveProjectSlug = useCallback(
    (idOrSlug: string): string => {
      const normalized = decodeURIComponent(idOrSlug || '').toLowerCase();
      const found = [...projects, ...quickProjects].find(
        (p) =>
          p.id.toLowerCase() === normalized ||
          (p.slug && p.slug.toLowerCase() === normalized)
      );
      return found?.slug || found?.id || idOrSlug;
    },
    [projects, quickProjects]
  );

  const handleSelectProjectId = useCallback(
    (idOrSlug: string) => {
      const slug = resolveProjectSlug(idOrSlug);
      selectedProjectIdRef.current = slug;
      setSelectedProjectId(slug);
      pushAppUrl(getPathForPublicRoute('project-detail', slug));
      setRoute('project-detail');
    },
    [resolveProjectSlug, pushAppUrl]
  );

  const handleSelectBlogSlug = useCallback(
    (slug: string) => {
      const cleanSlug = decodeURIComponent(slug || '').trim();
      if (!cleanSlug) return;
      selectedBlogSlugRef.current = cleanSlug;
      setSelectedBlogSlug(cleanSlug);
      setResolvedBlogPost(null);
      pushAppUrl(getPathForPublicRoute('blog-post', cleanSlug));
      setRoute('blog-post');
    },
    [pushAppUrl]
  );

  const handleNavigatePublic = useCallback(
    (page: PublicRoute) => {
      const targetSlug =
        page === 'project-detail'
          ? selectedProjectIdRef.current
          : page === 'blog-post'
            ? selectedBlogSlugRef.current
            : undefined;
      const targetPath = getPathForPublicRoute(page, targetSlug);
      if (page === 'about') {
        pendingSectionRef.current = 'about';
      }
      pushAppUrl(targetPath);
      setRoute(page);
    },
    [pushAppUrl]
  );

  const handleNavigateToSection = useCallback(
    (sectionId: string) => {
      if (route === 'home' || route === 'about') {
        if (sectionId !== 'about' && window.location.pathname !== '/') {
          pushAppUrl('/');
          setRoute('home');
        }
        window.setTimeout(() => {
          document
            .getElementById(sectionId)
            ?.scrollIntoView({ behavior: 'smooth' });
        }, 40);
        return;
      }

      pendingSectionRef.current = sectionId;
      pushAppUrl(sectionId === 'about' ? '/about' : '/');
      setRoute(sectionId === 'about' ? 'about' : 'home');
    },
    [route, pushAppUrl]
  );

  const handleBackFromProject = useCallback(() => {
    if (inAppHistoryCountRef.current > 0) {
      window.history.back();
    } else {
      handleNavigatePublic('all-work');
    }
  }, [handleNavigatePublic]);

  const handleNavigateHomeFromAdmin = useCallback(() => {
    refreshSiteSettings();
    pushAppUrl('/');
    setRoute('home');
  }, [refreshSiteSettings, pushAppUrl]);

  const activeProject = useMemo(() => {
    if (route !== 'project-detail') return null;
    const normalized = decodeURIComponent(selectedProjectId || '').toLowerCase();
    if (
      resolvedDetailProject &&
      (resolvedDetailProject.id.toLowerCase() === normalized ||
        resolvedDetailProject.slug?.toLowerCase() === normalized)
    ) {
      return resolvedDetailProject;
    }
    return (
      [...projects, ...quickProjects].find(
        (p) =>
          p.id.toLowerCase() === normalized ||
          (p.slug && p.slug.toLowerCase() === normalized)
      ) ||
      projects[0] ||
      null
    );
  }, [route, selectedProjectId, resolvedDetailProject, projects, quickProjects]);

  useEffect(() => {
    const pathname =
      typeof window !== 'undefined' ? window.location.pathname : '/';
    applySeoToDocument({
      route,
      pathname,
      project: activeProject,
      blogPost: route === 'blog-post' ? resolvedBlogPost : null,
      projects,
      siteSettings,
    });
  }, [route, activeProject, resolvedBlogPost, projects, siteSettings]);

  const isHomeView = route === 'home' || route === 'about';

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
              onNavigateToSection={handleNavigateToSection}
              siteSettings={siteSettings}
              siteSettingsLoaded={siteSettingsLoaded}
            />

            {isHomeView && (
              <Home
                setCurrentPage={handleNavigatePublic}
                setSelectedProjectId={handleSelectProjectId}
                siteSettings={siteSettings}
              />
            )}

            {route === 'all-work' && (
              <AllWork
                setCurrentPage={handleNavigatePublic}
                setSelectedProjectId={handleSelectProjectId}
              />
            )}

            {route === 'quick-projects' && (
              <QuickProjects
                setCurrentPage={handleNavigatePublic}
                setSelectedProjectId={handleSelectProjectId}
              />
            )}

            {route === 'process' && (
              <HowIWork setCurrentPage={handleNavigatePublic} />
            )}

            {route === 'blog' && <Blog onSelectPost={handleSelectBlogSlug} />}

            {route === 'blog-post' && (
              <BlogPost
                slug={selectedBlogSlug}
                setCurrentPage={handleNavigatePublic}
                onSelectPost={handleSelectBlogSlug}
                onNavigateToSection={handleNavigateToSection}
                siteSettings={siteSettings}
                onResolvedPost={setResolvedBlogPost}
              />
            )}

            {route === 'project-detail' && (
              <ProjectDetail
                selectedProjectId={selectedProjectId}
                setCurrentPage={handleNavigatePublic}
                setSelectedProjectId={handleSelectProjectId}
                onBack={handleBackFromProject}
                onNavigateToSection={handleNavigateToSection}
                onResolvedProject={setResolvedDetailProject}
              />
            )}

            <Footer
              setCurrentPage={handleNavigatePublic}
              onNavigateToSection={handleNavigateToSection}
              siteSettings={siteSettings}
            />
          </>
        )}
      </div>
    </AdminAuthProvider>
  );
}
