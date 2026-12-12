import React, { useEffect, useRef, useState } from 'react';
import {
  Sparkles,
  ArrowRight,
  Zap,
  ShoppingBag,
  Coffee,
  Cpu,
  CheckSquare,
  Layers,
  TrendingUp,
  Shield,
} from 'lucide-react';
import { Project } from '../types';
import { PublicRoute } from '../lib/router';

interface SelectedWorkProps {
  projects: Project[];
  loading?: boolean;
  setCurrentPage: (page: PublicRoute) => void;
  setSelectedProjectId: (id: string) => void;
}

const PROJECT_UI_IMAGES: Record<string, string> = {
  sportefy: 'https://images.unsplash.com/photo-1551650975-87deedd944c3?w=1000&auto=format&fit=crop&q=80',
  shopl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1000&auto=format&fit=crop&q=80',
  'cofe-cloud': 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1000&auto=format&fit=crop&q=80',
  'nova-saas': 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1000&auto=format&fit=crop&q=80',
  'quick-task-app': 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=1000&auto=format&fit=crop&q=80',
  'quick-brand-kit': 'https://images.unsplash.com/photo-1558655146-9f40138edfeb?w=1000&auto=format&fit=crop&q=80',
  'quick-fintech-calc': 'https://images.unsplash.com/photo-1526628953301-3e589a6a8b74?w=1000&auto=format&fit=crop&q=80',
  'zenith-crypto': 'https://images.unsplash.com/photo-1632505084024-f6bc3021fcce?w=1000&auto=format&fit=crop&q=80',
};

const PROJECT_LOGO_ICONS: Record<string, React.ReactNode> = {
  sportefy: <Zap className="w-4 h-4" />,
  shopl: <ShoppingBag className="w-4 h-4" />,
  'cofe-cloud': <Coffee className="w-4 h-4" />,
  'nova-saas': <Cpu className="w-4 h-4" />,
  'quick-task-app': <CheckSquare className="w-4 h-4" />,
  'quick-brand-kit': <Layers className="w-4 h-4" />,
  'quick-fintech-calc': <TrendingUp className="w-4 h-4" />,
  'zenith-crypto': <Shield className="w-4 h-4" />,
};

export default function SelectedWork({ projects, setCurrentPage, setSelectedProjectId }: SelectedWorkProps) {
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [visibleCards, setVisibleCards] = useState<Record<string, boolean>>({});

  const featuredProjects = projects.filter(
    (p) => (p.status || 'published') !== 'draft' && p.featured !== false
  );

  useEffect(() => {
    const displayed = featuredProjects;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      const allVisible: Record<string, boolean> = {};
      displayed.forEach((p) => {
        allVisible[p.id] = true;
      });
      setVisibleCards(allVisible);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute('data-project-id');
            if (id) {
              setVisibleCards((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
            }
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    cardRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [featuredProjects.length]);

  return (
    <section id="work" className="py-24 bg-[#EBEBE3] relative border-b border-slate-200/60 [background-image:radial-gradient(#d1d1c7_1px,transparent_1px)] [background-size:20px_20px]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black text-white text-xs font-semibold mb-4">
              <Sparkles className="w-3.5 h-3.5 text-[#C8F542]" />
              <span>Portfolio Showcase</span>
            </div>
            <h2 className="text-4xl sm:text-6xl font-black text-slate-950 tracking-tight">
              Selected <span className="font-italic-serif font-normal text-black">Work</span>
            </h2>
          </div>

          <div className="mt-6 md:mt-0 flex items-center gap-4">
            <button
              onClick={() => setCurrentPage('all-work')}
              className="px-6 py-3 rounded-full bg-black text-white font-bold text-sm hover:bg-slate-900 transition-all shadow-md flex items-center gap-2"
            >
              <span>View All Work</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Case Study Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
          {featuredProjects.map((project, idx) => {
            const isRevealed = Boolean(visibleCards[project.id]);
            const shortBadgeTitle = project.title.split(/\s[–—]\s/)[0] || project.title;
            const hasMetrics = (project.metrics || []).length > 0;
            return (
              <div
                key={project.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                data-project-id={project.id}
                onClick={() => { setSelectedProjectId(project.id); setCurrentPage('project-detail'); }}
                style={{ transitionDelay: `${(idx % 2) * 90}ms` }}
                className={`bg-white rounded-3xl p-8 border border-slate-200 shadow-xl hover:shadow-2xl transition-all duration-700 ease-out hover:-translate-y-1.5 cursor-pointer flex flex-col justify-between group ${
                  isRevealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
                }`}
              >
                <div>
                  <div className="relative h-72 w-full rounded-2xl mb-6 overflow-hidden shadow-inner bg-slate-100">
                    <img
                      src={
                        project.image ||
                        PROJECT_UI_IMAGES[project.id] ||
                        'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1000&auto=format&fit=crop&q=80'
                      }
                      alt={project.title}
                      width={800}
                      height={450}
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/20 pointer-events-none" />

                    {/* Top-left Case study 0X pill */}
                    <span className="absolute top-4 left-4 z-10 px-3.5 py-1 rounded-full bg-white/90 backdrop-blur-md text-slate-900 text-xs font-bold shadow-sm">
                      Case study {String(idx + 1).padStart(2, '0')}
                    </span>

                    {/* Centered Project Logo Overlay */}
                    <div className="absolute inset-0 flex items-center justify-center z-10 pointer-events-none px-4">
                      <div className="px-4 py-2.5 rounded-2xl bg-slate-950/75 backdrop-blur-md border border-white/20 shadow-2xl flex items-center gap-2.5 text-white max-w-full">
                        <span
                          className="w-7 h-7 rounded-lg flex items-center justify-center text-white shrink-0 shadow-sm"
                          style={{ backgroundColor: project.accentColor || '#111111' }}
                        >
                          {PROJECT_LOGO_ICONS[project.id] || <Sparkles className="w-4 h-4" />}
                        </span>
                        <span className="text-sm sm:text-base font-extrabold tracking-tight truncate">
                          {shortBadgeTitle}
                        </span>
                      </div>
                    </div>
                  </div>

                  <span className="text-xs font-bold text-black uppercase tracking-widest block mb-2">
                    {project.originalCategory || project.category}
                  </span>
                  <h4 className="text-2xl font-black text-slate-950 mb-3 group-hover:text-black transition-colors">
                    {project.subtitle || project.title}
                  </h4>
                  <p className="text-slate-600 text-sm leading-relaxed mb-6">{project.shortDesc}</p>
                </div>

                <div>
                  {hasMetrics && (
                    <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 sm:grid sm:grid-cols-3 sm:gap-2 py-4 border-y border-slate-100 mb-6 bg-slate-50 rounded-xl px-4">
                      {(project.metrics || []).map((m, mIdx) => (
                        <div key={mIdx} className="text-center">
                          <span className="text-xs font-bold text-slate-900 block leading-snug">{m}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <div className="flex flex-wrap gap-1.5">
                      {(project.tags || []).slice(0, 3).map((t) => (
                        <span key={t} className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold">
                          {t}
                        </span>
                      ))}
                    </div>
                    <div className="w-10 h-10 rounded-full bg-black text-[#C8F542] flex items-center justify-center group-hover:bg-[#C8F542] group-hover:text-black transition-all shrink-0">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Two Buttons Below Project Cards */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <button
            onClick={() => setCurrentPage('all-work')}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-black text-white font-bold text-base hover:bg-slate-900 transition-all shadow-lg flex items-center justify-center gap-3"
          >
            <span>View My Work</span>
            <ArrowRight className="w-5 h-5 text-[#C8F542]" />
          </button>
          <button
            onClick={() => setCurrentPage('all-work')}
            className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white text-slate-900 border border-slate-200 font-bold text-base hover:bg-slate-100 transition-all shadow-sm flex items-center justify-center gap-2"
          >
            <span>See All Projects</span>
            <Sparkles className="w-4 h-4 text-black" />
          </button>
        </div>

      </div>
    </section>
  );
}
