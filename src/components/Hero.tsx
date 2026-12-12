import React from 'react';
import { Star } from 'lucide-react';
import { Project, SiteSettings } from '../types';
import { PublicRoute } from '../lib/router';

const HERO_MARQUEE_IMAGES: Record<string, string> = {
  sportefy: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=900&auto=format&fit=crop&q=80',
  shopl: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=900&auto=format&fit=crop&q=80',
  'cofe-cloud': 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=900&auto=format&fit=crop&q=80',
  'nova-saas': 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=900&auto=format&fit=crop&q=80',
};

interface HeroProps {
  projects: Project[];
  loading?: boolean;
  setCurrentPage: (page: PublicRoute) => void;
  setSelectedProjectId: (id: string) => void;
  siteSettings?: SiteSettings | null;
}

export default function Hero({
  projects,
  setCurrentPage,
  setSelectedProjectId,
  siteSettings,
}: HeroProps) {
  const projectsBadge =
    siteSettings?.projectsCompleted?.trim() ||
    (siteSettings?.stats?.totalJobs ? `${siteSettings.stats.totalJobs}+` : '300+');
  const ratingText =
    (siteSettings?.stats?.rating !== undefined && String(siteSettings.stats.rating).trim()) ||
    siteSettings?.rating?.trim() ||
    '5.0';
  const rawHeadline =
    siteSettings?.headline?.trim() || 'Your creative partner. From idea to launch.';
  const dotIdx = rawHeadline.indexOf('.');
  const headlineLine1 =
    dotIdx !== -1 && dotIdx < rawHeadline.length - 1
      ? rawHeadline.slice(0, dotIdx + 1).trim()
      : rawHeadline;
  const headlineLine2 =
    dotIdx !== -1 && dotIdx < rawHeadline.length - 1
      ? rawHeadline.slice(dotIdx + 1).trim()
      : '';
  const subtext =
    siteSettings?.tagline?.trim() ||
    'I design, build, and animate digital experiences, working directly with you every step of the way.';

  return (
    <section className="relative -mt-16 lg:mt-0 pt-[92px] pb-10 sm:pt-32 sm:pb-24 lg:pt-24 lg:pb-32 overflow-hidden bg-[#F4F4EE] border-b border-slate-200/60">
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_85%_55%_at_0%_0%,rgba(200,245,66,0.44),transparent_72%),radial-gradient(ellipse_85%_55%_at_100%_0%,rgba(212,245,66,0.40),transparent_72%),radial-gradient(ellipse_95%_45%_at_50%_0%,rgba(200,245,66,0.26),transparent_75%)] sm:bg-[radial-gradient(ellipse_55%_45%_at_100%_0%,rgba(200,245,66,0.20),transparent_70%),radial-gradient(ellipse_50%_42%_at_0%_0%,rgba(200,245,66,0.16),transparent_70%)] pointer-events-none"
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5e5df_1px,transparent_1px)] bg-[size:4rem_1rem] opacity-40 pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
        
        <div className="inline-flex flex-col sm:flex-row items-center gap-2 sm:gap-3 px-0 py-0 sm:px-5 sm:py-2.5 sm:rounded-full sm:bg-white sm:border sm:border-slate-200 sm:shadow-sm mb-4 sm:mb-6 max-w-full animate-hero-pill">
          <div className="flex items-center gap-1.5 sm:gap-3">
            {/* Mobile platform logo circles */}
            <div className="flex sm:hidden -space-x-2 items-center" aria-hidden="true">
              {/* Green Upwork circle */}
              <span className="w-8 h-8 rounded-full bg-[#14A800] border-2 border-[#F4F4EE] flex items-center justify-center text-white font-black text-[11px] tracking-tighter shadow-2xs">
                Up
              </span>
              {/* Black emblem circle */}
              <span className="w-8 h-8 rounded-full bg-black border-2 border-[#F4F4EE] flex items-center justify-center text-amber-300 shadow-2xs">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M8 7v10M12 7a4 4 0 0 1 0 8H8M13 15l3 2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              {/* Multicolour circle */}
              <span className="w-8 h-8 rounded-full bg-white border-2 border-[#F4F4EE] flex items-center justify-center shadow-2xs">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
                  <path d="M6 6h9l-3 4H6V6Z" fill="#0ACF83" />
                  <path d="M6 10h8l-3 4H6v-4Z" fill="#3B82F6" />
                  <path d="M6 14h5l-2 4H6v-4Z" fill="#A855F7" />
                </svg>
              </span>
              {/* Black 'C' circle */}
              <span className="w-8 h-8 rounded-full bg-black border-2 border-[#F4F4EE] flex items-center justify-center text-white shadow-2xs">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M16.5 7.5a6.5 6.5 0 1 0 0 9" strokeLinecap="round" />
                  <path d="M14.5 9.5a3.5 3.5 0 1 0 0 5" strokeLinecap="round" stroke="#F59E0B" />
                </svg>
              </span>
            </div>

            {/* Desktop client avatars */}
            <div className="hidden sm:flex -space-x-2">
              <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80" alt="Client" width={44} height={44} decoding="async" className="w-7 h-7 lg:w-11 lg:h-11 rounded-full border-2 border-white object-cover" />
              <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80" alt="Client" width={44} height={44} decoding="async" className="w-7 h-7 lg:w-11 lg:h-11 rounded-full border-2 border-white object-cover" />
              <img src="https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80" alt="Client" width={44} height={44} decoding="async" className="w-7 h-7 lg:w-11 lg:h-11 rounded-full border-2 border-white object-cover" />
            </div>

            <span className="px-3 py-1 sm:px-2.5 sm:py-0.5 lg:px-3.5 lg:py-1 rounded-full bg-black text-white text-xs sm:text-[11px] lg:text-sm font-bold whitespace-nowrap">
              <span className="sm:hidden">{projectsBadge}</span>
              <span className="hidden sm:inline">{projectsBadge} Projects</span>
            </span>
          </div>
          <span className="hidden sm:inline text-slate-300">|</span>
          <div className="flex items-center justify-center gap-2 whitespace-nowrap">
            <div className="flex items-center gap-1 text-amber-500">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-3.5 h-3.5 lg:w-5 lg:h-5 fill-amber-500 text-amber-500" />
              ))}
            </div>
            <span className="sm:hidden text-xs font-bold text-black whitespace-nowrap">
              {ratingText} <span className="text-slate-400 mx-0.5">•</span> Top Rated Plus
            </span>
            <span className="hidden sm:inline text-xs lg:text-lg font-bold text-slate-900 whitespace-nowrap">
              {ratingText} Top Rated Plus
            </span>
          </div>
        </div>

        <h1 className="text-[42px] sm:text-7xl lg:text-[88px] font-black text-slate-950 tracking-tight leading-[1.02] sm:leading-[1.05] mb-3 sm:mb-6">
          <span className="block animate-hero-line-1">{headlineLine1}</span>
          {headlineLine2 && (
            <span className="block font-italic-serif font-normal text-[50px] sm:text-8xl lg:text-[92px] leading-[0.95] sm:leading-[1.05] mt-1 sm:mt-0 text-black animate-hero-line-2">
              {headlineLine2}
            </span>
          )}
        </h1>

        <p className="text-base sm:text-xl text-slate-600 max-w-2xl mx-auto mb-5 sm:mb-8 font-medium leading-snug sm:leading-relaxed animate-hero-sub">
          {subtext}
        </p>

        <div className="max-w-5xl mx-auto">
          <div className="flex flex-wrap items-center justify-center gap-2.5 lg:gap-0">
            {[
              { label: 'Strategy', active: false, animClass: 'animate-hero-step-0' },
              { label: 'Design', active: false, animClass: 'animate-hero-step-1' },
              { label: 'Build', active: false, animClass: 'animate-hero-step-2' },
              { label: 'Animation', active: false, animClass: 'animate-hero-step-3' },
              { label: 'Launch', active: true, animClass: 'animate-hero-step-4' }
            ].map((s, idx, arr) => (
              <React.Fragment key={s.label}>
                <div
                  className={`px-3.5 py-1.5 lg:h-[50px] lg:px-6 lg:py-0 rounded-full border inline-flex items-center gap-2 lg:gap-3 shadow-xs ${s.animClass} ${
                    s.active
                      ? 'bg-black text-white border-black font-bold'
                      : 'bg-white text-slate-800 border-slate-200 font-semibold'
                  }`}
                >
                  <span
                    className={`rounded-full shrink-0 ${
                      s.active
                        ? 'w-2 h-2 lg:w-3 lg:h-3 bg-[#C8F542]'
                        : 'w-3 h-3 border-[3px] border-black bg-[#C8F542] lg:border-0'
                    }`}
                  />
                  <span className="text-xs lg:text-[16px] whitespace-nowrap">{s.label}</span>
                </div>
                {idx < arr.length - 1 && (
                  <div
                    className={`hidden lg:block w-8 xl:w-10 border-t-2 border-dashed border-slate-300 mx-1.5 ${s.animClass}`}
                    aria-hidden="true"
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

      </div>

      <div className="mt-3 sm:mt-12 marquee-container overflow-hidden pt-2 pb-3 sm:pt-6 sm:pb-8">
        <div className="animate-marquee-track">
          {[0, 1].map((dupIndex) => {
            const featuredMarquee = projects
              .filter((p) => (p.status || 'published') !== 'draft' && p.featured !== false)
              .slice(0, 4);
            const marqueeList = featuredMarquee.length > 0 ? featuredMarquee : projects.slice(0, 4);

            return (
              <div
                key={dupIndex}
                aria-hidden={dupIndex === 1}
                className="flex gap-3 sm:gap-6 pr-3 sm:pr-6 shrink-0"
              >
                {marqueeList.map((p, idx) => {
                  const shortLabel = p.title.split(/\s[–—]\s/)[0] || p.title;
                  return (
                    <div
                      key={`${dupIndex}-${p.id}`}
                      onClick={() => { setSelectedProjectId(p.id); setCurrentPage('project-detail'); }}
                      className={`w-[190px] min-w-[190px] sm:w-auto sm:min-w-[400px] h-[175px] sm:h-72 rounded-2xl sm:rounded-3xl relative overflow-hidden cursor-pointer group shadow-md sm:shadow-lg hover:shadow-xl hover:-translate-y-1.5 sm:hover:-translate-y-2 transition-all duration-300 ease-out shrink-0 border border-slate-200 bg-white ${
                        idx % 2 === 0 ? '-rotate-[2.5deg]' : 'rotate-[2.5deg]'
                      }`}
                    >
                      <img
                        src={
                          p.image ||
                          HERO_MARQUEE_IMAGES[p.id] ||
                          'https://images.unsplash.com/photo-1526628953301-3e589a6a8b74?w=900&auto=format&fit=crop&q=80'
                        }
                        alt={p.title}
                        width={400}
                        height={288}
                        decoding="async"
                        className="w-full h-full object-cover"
                        loading="eager"
                      />
                      <div className="absolute bottom-2.5 left-2.5 sm:bottom-4 sm:left-4 w-max max-w-[calc(100%-1.25rem)] px-2.5 py-1 sm:px-4 sm:py-2 rounded-full bg-white text-slate-900 shadow-md sm:shadow-xl flex items-center gap-1.5 sm:gap-2">
                        <span className="text-[11px] sm:text-xs font-black truncate">{shortLabel}</span>
                        <span className="text-[9px] sm:text-[10px] font-bold text-slate-500 uppercase shrink-0">{p.category}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
