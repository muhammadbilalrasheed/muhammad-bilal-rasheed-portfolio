import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, X, ChevronDown, TrendingUp, Zap, Star } from 'lucide-react';
import { SiteSettings } from '../types';
import { PublicRoute } from '../lib/router';

interface NavbarProps {
  currentPage: string;
  setCurrentPage: (page: PublicRoute) => void;
  onNavigateToSection?: (sectionId: string) => void;
  siteSettings?: SiteSettings | null;
  siteSettingsLoaded?: boolean;
}

export default function Navbar({
  currentPage,
  setCurrentPage,
  onNavigateToSection,
  siteSettings,
  siteSettingsLoaded = false,
}: NavbarProps) {
  const rawSettings = (siteSettings || {}) as unknown as Record<string, unknown>;
  const displayName =
    (typeof rawSettings.fullName === 'string' && rawSettings.fullName.trim()) ||
    siteSettings?.name?.trim() ||
    'Muhammad Bilal Rasheed';
  const rawAvatarUrl = siteSettings?.avatar?.trim() || '';
  const ratingText =
    (siteSettings?.stats?.rating !== undefined && String(siteSettings.stats.rating).trim()) ||
    siteSettings?.rating?.trim() ||
    '5.0';
  const [loadedAvatarUrl, setLoadedAvatarUrl] = useState<string | null>(null);
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    if (!siteSettingsLoaded || !rawAvatarUrl) {
      setLoadedAvatarUrl(null);
      setAvatarFailed(false);
      return;
    }

    let cancelled = false;
    setAvatarFailed(false);

    const img = new window.Image();
    img.onload = () => {
      if (!cancelled) {
        setLoadedAvatarUrl(rawAvatarUrl);
        setAvatarFailed(false);
      }
    };
    img.onerror = () => {
      if (!cancelled) {
        setLoadedAvatarUrl(null);
        setAvatarFailed(true);
      }
    };
    img.src = rawAvatarUrl;

    if (img.complete && img.naturalWidth > 0) {
      setLoadedAvatarUrl(rawAvatarUrl);
      setAvatarFailed(false);
    }

    return () => {
      cancelled = true;
    };
  }, [rawAvatarUrl, siteSettingsLoaded]);

  const initials = displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'MB';

  const isAvatarPending =
    !siteSettingsLoaded ||
    (Boolean(rawAvatarUrl) && loadedAvatarUrl !== rawAvatarUrl && !avatarFailed);
  const readyAvatarSrc =
    siteSettingsLoaded && rawAvatarUrl && loadedAvatarUrl === rawAvatarUrl
      ? loadedAvatarUrl
      : null;

  const navigateSection = (sectionId: string) => {
    if (onNavigateToSection) {
      onNavigateToSection(sectionId);
    } else {
      setCurrentPage('home');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [workDropdownOpen, setWorkDropdownOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const desktopNavRef = useRef<HTMLDivElement | null>(null);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY > 20;
      setIsScrolled(scrolled);
      if (scrolled) {
        setWorkDropdownOpen(false);
      }
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (desktopNavRef.current && !desktopNavRef.current.contains(event.target as Node)) {
        setWorkDropdownOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setWorkDropdownOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const openDropdown = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setWorkDropdownOpen(true);
  };

  const scheduleCloseDropdown = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    closeTimeoutRef.current = setTimeout(() => {
      setWorkDropdownOpen(false);
    }, 120);
  };

  return (
    <header
      className={`sticky top-0 lg:top-10 lg:mt-10 z-50 max-lg:py-1 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto animate-nav-in transition-colors duration-300 ${
        isScrolled
          ? 'max-lg:bg-[#F4F4EE] max-lg:shadow-[0_4px_20px_rgba(17,17,17,0.08)]'
          : 'max-lg:bg-transparent max-lg:shadow-none'
      }`}
    >
      <div className="py-2 lg:py-0 flex items-center justify-between">
        
        {/* Left: Avatar + Name (floating at top, white rounded-full pill on desktop scroll) */}
        <button
          onClick={() => { setWorkDropdownOpen(false); setCurrentPage('home'); }}
          className={`flex items-center gap-3 text-left group shrink-0 transition-all duration-300 ${
            isScrolled
              ? 'lg:bg-white/95 lg:backdrop-blur-md lg:rounded-full lg:pl-2 lg:pr-5 lg:py-1.5 lg:border lg:border-slate-200/80 lg:shadow-[0_8px_30px_rgba(17,17,17,0.1)]'
              : ''
          }`}
        >
          <div className="relative shrink-0">
            <div className="w-10 h-10 lg:w-12 lg:h-12 rounded-full overflow-hidden border-2 border-slate-200 group-hover:border-[#C8F542] transition-colors bg-slate-200">
              {readyAvatarSrc ? (
                <img
                  src={readyAvatarSrc}
                  alt={displayName}
                  className="w-full h-full object-cover"
                />
              ) : isAvatarPending ? (
                <div className="w-full h-full bg-slate-200 animate-pulse" aria-hidden="true" />
              ) : (
                <div className="w-full h-full bg-[#111111] text-[#C8F542] flex items-center justify-center text-xs lg:text-sm font-black tracking-tight">
                  {initials}
                </div>
              )}
            </div>
            <span
              className={`hidden lg:block absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-[#C8F542] border-2 ${
                isScrolled ? 'lg:border-white' : 'border-[#F4F4EE]'
              }`}
              aria-hidden="true"
            />
          </div>
          <div>
            <span className="text-sm lg:text-[21px] font-extrabold lg:font-bold tracking-tight text-slate-900 block whitespace-nowrap group-hover:text-black transition-colors">
              {displayName}
            </span>
          </div>
        </button>

        {/* Centre: Own White Rounded-Full Pill Menu + My Work Dropdown (Desktop only) */}
        <div
          ref={desktopNavRef}
          className="hidden lg:block relative"
          onMouseLeave={!isScrolled ? scheduleCloseDropdown : undefined}
        >
          <nav className="flex items-center bg-white/95 backdrop-blur-md rounded-full px-3 py-2 border border-slate-200/80 shadow-[0_8px_30px_rgba(17,17,17,0.08)] text-[16px] font-medium">
            <button
              type="button"
              onMouseEnter={!isScrolled ? openDropdown : undefined}
              onClick={() => {
                if (isScrolled) {
                  navigateSection('work');
                } else {
                  setWorkDropdownOpen((prev) => !prev);
                }
              }}
              aria-expanded={!isScrolled ? workDropdownOpen : undefined}
              className="lg:px-3 xl:px-4 py-2 rounded-full text-slate-800 hover:text-black transition-colors flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <span>My Work</span>
              {!isScrolled && (
                <ChevronDown
                  className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${
                    workDropdownOpen ? 'rotate-180 text-black' : ''
                  }`}
                />
              )}
            </button>
            {isScrolled && (
              <>
                <span className="text-slate-300 px-1">•</span>
                <button
                  onClick={() => { setCurrentPage('quick-projects'); }}
                  className="lg:px-3 xl:px-4 py-2 rounded-full text-slate-800 hover:text-black transition-colors whitespace-nowrap"
                >
                  Quick Projects
                </button>
              </>
            )}
            <span className="text-slate-300 px-1">•</span>
            <button
              onMouseEnter={() => setWorkDropdownOpen(false)}
              onClick={() => { setWorkDropdownOpen(false); navigateSection('services'); }}
              className="lg:px-3 xl:px-4 py-2 rounded-full text-slate-800 hover:text-black transition-colors whitespace-nowrap"
            >
              Services
            </button>
            <span className="text-slate-300 px-1">•</span>
            <button
              onMouseEnter={() => setWorkDropdownOpen(false)}
              onClick={() => { setWorkDropdownOpen(false); setCurrentPage('process'); }}
              className="lg:px-3 xl:px-4 py-2 rounded-full text-slate-800 hover:text-black transition-colors whitespace-nowrap"
            >
              Process
            </button>
            <span className="text-slate-300 px-1">•</span>
            <button
              onMouseEnter={() => setWorkDropdownOpen(false)}
              onClick={() => { setWorkDropdownOpen(false); navigateSection('reviews'); }}
              className="lg:px-3 xl:px-4 py-2 rounded-full text-slate-800 hover:text-black transition-colors whitespace-nowrap"
            >
              Reviews
            </button>
          </nav>

          {/* Desktop My Work Dropdown Panel (top of page only) */}
          {!isScrolled && workDropdownOpen && (
            <div
              onMouseEnter={openDropdown}
              onMouseLeave={scheduleCloseDropdown}
              className="absolute left-1/2 -translate-x-1/2 top-full pt-3 z-50"
            >
              <div className="w-[620px] bg-white rounded-3xl p-4 border border-slate-200/90 shadow-[0_24px_60px_rgba(0,0,0,0.14)] grid grid-cols-2 gap-4">
                {/* Left Card: Case Studies (Black) */}
                <button
                  type="button"
                  onClick={() => {
                    setWorkDropdownOpen(false);
                    setCurrentPage('all-work');
                  }}
                  className="rounded-2xl bg-[#111111] text-white p-5 text-left flex flex-col justify-between hover:bg-black transition-all group/card overflow-hidden border border-black cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="w-9 h-9 rounded-xl bg-[#C8F542]/15 border border-[#C8F542]/30 flex items-center justify-center text-[#C8F542]">
                      <TrendingUp className="w-4 h-4" />
                    </span>
                    <span className="px-3 py-1 rounded-full bg-black border border-white/15 text-[11px] font-bold text-white/90">
                      8 case studies
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mb-4">
                    <img
                      src="https://images.unsplash.com/photo-1551650975-87deedd944c3?w=400&auto=format&fit=crop&q=80"
                      alt="Sportefy App"
                      className="h-16 w-full object-cover rounded-lg border border-white/15 -rotate-2 group-hover/card:rotate-0 transition-transform duration-300"
                    />
                    <img
                      src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&auto=format&fit=crop&q=80"
                      alt="Shopl Ecommerce"
                      className="h-16 w-full object-cover rounded-lg border border-white/15 translate-y-1 transition-transform duration-300"
                    />
                    <img
                      src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=400&auto=format&fit=crop&q=80"
                      alt="Cofe Cloud POS"
                      className="h-16 w-full object-cover rounded-lg border border-white/15 rotate-2 group-hover/card:rotate-0 transition-transform duration-300"
                    />
                  </div>

                  <div>
                    <div className="text-base font-extrabold text-white flex items-center gap-1.5 mb-1">
                      <span>Case Studies</span>
                      <span className="text-[#C8F542] group-hover/card:translate-x-1 transition-transform">→</span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Big projects with amazing returns
                    </p>
                  </div>
                </button>

                {/* Right Card: Quick Projects (Light) */}
                <button
                  type="button"
                  onClick={() => {
                    setWorkDropdownOpen(false);
                    setCurrentPage('quick-projects');
                  }}
                  className="rounded-2xl bg-[#F4F4EE] text-slate-950 p-5 text-left flex flex-col justify-between hover:bg-[#EAEAE2] transition-all group/card overflow-hidden border border-slate-200/90 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="w-9 h-9 rounded-xl bg-black/5 border border-black/10 flex items-center justify-center text-black">
                      <Zap className="w-4 h-4 fill-black" />
                    </span>
                    <span className="px-3 py-1 rounded-full bg-white border border-slate-200 text-[11px] font-bold text-slate-800 shadow-2xs">
                      3 projects
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mb-4">
                    <img
                      src="https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=400&auto=format&fit=crop&q=80"
                      alt="TaskPulse Quick"
                      className="h-16 w-full object-cover rounded-lg border border-slate-200 -rotate-2 group-hover/card:rotate-0 transition-transform duration-300"
                    />
                    <img
                      src="https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=400&auto=format&fit=crop&q=80"
                      alt="Aura Icon Kit"
                      className="h-16 w-full object-cover rounded-lg border border-slate-200 translate-y-1 transition-transform duration-300"
                    />
                    <img
                      src="https://images.unsplash.com/photo-1526628953301-3e589a6a8b74?w=400&auto=format&fit=crop&q=80"
                      alt="YieldCalc Pro"
                      className="h-16 w-full object-cover rounded-lg border border-slate-200 rotate-2 group-hover/card:rotate-0 transition-transform duration-300"
                    />
                  </div>

                  <div>
                    <div className="text-base font-extrabold text-slate-950 flex items-center gap-1.5 mb-1">
                      <span>Quick Projects</span>
                      <span className="group-hover/card:translate-x-1 transition-transform">→</span>
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Projects that client wanted quick work
                    </p>
                  </div>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right: Separate Start A Project Black Pill (Desktop only) */}
        <div className="hidden lg:flex items-center shrink-0">
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              navigateSection('contact');
            }}
            className="h-[60px] pl-7 pr-2 rounded-full bg-black text-white hover:bg-slate-900 font-semibold text-[18px] transition-all duration-300 shadow-[0_8px_24px_rgba(0,0,0,0.16)] inline-flex items-center gap-4 group whitespace-nowrap"
          >
            <span>Start A Project</span>
            <div className="w-11 h-11 rounded-full bg-[#C8F542] text-black flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <ArrowUpRight className="w-5 h-5 stroke-[2.25]" />
            </div>
          </a>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="lg:hidden w-10 h-10 rounded-full bg-black text-white flex items-center justify-center shadow-md"
          aria-label="Toggle Menu"
        >
          {mobileMenuOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
              <line x1="7" y1="9.5" x2="17" y2="9.5" />
              <line x1="7" y1="14.5" x2="17" y2="14.5" />
            </svg>
          )}
        </button>

      </div>

      {/* Mobile Full-Screen Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-[#F4F4EE] flex flex-col justify-between px-5 pt-4 pb-8 overflow-y-auto">
          {/* Top Bar with Avatar + Name and Close (X) Button */}
          <div className="flex items-center justify-between py-2">
            <button
              type="button"
              onClick={() => {
                setCurrentPage('home');
                setMobileMenuOpen(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="flex items-center gap-3 text-left"
            >
              <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-slate-200 shrink-0 bg-slate-200">
                {readyAvatarSrc ? (
                  <img
                    src={readyAvatarSrc}
                    alt={displayName}
                    className="w-full h-full object-cover"
                  />
                ) : isAvatarPending ? (
                  <div className="w-full h-full bg-slate-200 animate-pulse" aria-hidden="true" />
                ) : (
                  <div className="w-full h-full bg-[#111111] text-[#C8F542] flex items-center justify-center text-xs font-black tracking-tight">
                    {initials}
                  </div>
                )}
              </div>
              <span className="text-sm font-extrabold tracking-tight text-slate-900 whitespace-nowrap">
                {displayName}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center shadow-md"
              aria-label="Close Menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Large Numbered Menu Items */}
          <nav className="flex flex-col my-auto py-6">
            {[
              {
                label: 'Home',
                num: '01',
                onClick: () => {
                  setCurrentPage('home');
                  setMobileMenuOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                },
              },
              {
                label: 'My Work',
                num: '02',
                onClick: () => {
                  setCurrentPage('all-work');
                  setMobileMenuOpen(false);
                },
              },
              {
                label: 'Quick Projects',
                num: '03',
                onClick: () => {
                  setCurrentPage('quick-projects');
                  setMobileMenuOpen(false);
                },
              },
              {
                label: 'Services',
                num: '04',
                onClick: () => {
                  setMobileMenuOpen(false);
                  navigateSection('services');
                },
              },
              {
                label: 'Process',
                num: '05',
                onClick: () => {
                  setCurrentPage('process');
                  setMobileMenuOpen(false);
                },
              },
              {
                label: 'Reviews',
                num: '06',
                onClick: () => {
                  setMobileMenuOpen(false);
                  navigateSection('reviews');
                },
              },
            ].map((item) => (
              <button
                key={item.num}
                type="button"
                onClick={item.onClick}
                className="w-full py-3.5 border-b border-slate-300/60 flex items-baseline gap-2.5 text-left group"
              >
                <span className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950 group-hover:text-black transition-colors">
                  {item.label}
                </span>
                <span className="text-xs font-extrabold text-slate-400 tabular-nums">
                  {item.num}
                </span>
              </button>
            ))}
          </nav>

          {/* Bottom Rating + Start A Project CTA */}
          <div className="pt-4">
            <div className="flex items-center justify-center gap-2 text-xs font-bold text-slate-700 mb-4">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{ratingText} · Top Rated Plus on Upwork</span>
            </div>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                navigateSection('contact');
              }}
              className="w-full py-3.5 px-5 rounded-full bg-black text-white font-bold text-base flex items-center justify-between shadow-lg"
            >
              <span className="pl-2">Start A Project</span>
              <div className="w-9 h-9 rounded-full bg-[#C8F542] text-black flex items-center justify-center">
                <ArrowUpRight className="w-4 h-4 stroke-[2.25]" />
              </div>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
