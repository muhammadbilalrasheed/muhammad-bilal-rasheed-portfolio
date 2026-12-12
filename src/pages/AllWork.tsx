import React, { useState, useEffect } from 'react';
import { Grid, List } from 'lucide-react';
import { projectsData } from '../data/projects';
import { getProjects } from '../lib/firestore';
import { Project } from '../types';
import { PublicRoute } from '../lib/router';

interface AllWorkProps {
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

export default function AllWork({ setCurrentPage, setSelectedProjectId }: AllWorkProps) {
  const [projects, setProjects] = useState<Project[]>(projectsData);
  const [loading, setLoading] = useState(true);
  const [workFilter, setWorkFilter] = useState<string>('All');
  const [workLayout, setWorkLayout] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    let isMounted = true;
    getProjects()
      .then((items) => {
        if (!isMounted) return;
        if (items && items.length > 0) {
          setProjects(items);
        } else {
          setProjects(projectsData);
        }
      })
      .catch((err) => {
        console.warn('Error fetching projects from Firestore in AllWork, falling back to static:', err);
        if (isMounted) setProjects(projectsData);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const publishedProjects = projects.filter((p) => (p.status || 'published') !== 'draft');

  const filteredAllWork = workFilter === 'All' 
    ? publishedProjects 
    : publishedProjects.filter(p => p.category === workFilter);

  return (
    <main className="py-12 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-x-clip">
      <div className="mb-10 sm:mb-12">
        <button
          type="button"
          onClick={() => setCurrentPage('home')}
          className="text-xs font-bold text-black hover:underline mb-4 inline-flex items-center gap-1.5 cursor-pointer"
        >
          ← Back to Home
        </button>
        <h1 className="text-4xl sm:text-6xl font-black text-slate-950 tracking-tight mb-4">
          All <span className="font-italic-serif text-black">Work</span>
        </h1>
        <p className="text-base sm:text-lg text-slate-600 max-w-2xl">
          Browse the complete archive of 300+ client projects across web, mobile apps, SaaS, and branding.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pb-6 border-b border-slate-200">
        <div className="flex flex-wrap gap-2 min-w-0">
          {['All', 'Websites', 'Apps', 'Products', 'Ecommerce', 'Branding', 'Dashboards'].map((cat) => {
            const count = cat === 'All' ? publishedProjects.length : publishedProjects.filter(p => p.category === cat).length;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setWorkFilter(cat)}
                className={`px-3.5 sm:px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                  workFilter === cat
                    ? 'bg-black text-white shadow-md'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {cat} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 bg-white rounded-full p-1 border border-slate-200 self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setWorkLayout('grid')}
            aria-pressed={workLayout === 'grid'}
            className={`p-2.5 sm:p-2 rounded-full transition-colors cursor-pointer ${
              workLayout === 'grid' ? 'bg-black text-white' : 'text-slate-600 hover:text-black'
            }`}
            aria-label="Grid view"
          >
            <Grid className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setWorkLayout('list')}
            aria-pressed={workLayout === 'list'}
            className={`p-2.5 sm:p-2 rounded-full transition-colors cursor-pointer ${
              workLayout === 'list' ? 'bg-black text-white' : 'text-slate-600 hover:text-black'
            }`}
            aria-label="List view"
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {filteredAllWork.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 border border-slate-200 text-center">
          <p className="text-slate-600 font-medium mb-4">No projects found in this category.</p>
          <button
            type="button"
            onClick={() => setWorkFilter('All')}
            className="px-5 py-2.5 rounded-full bg-black text-white text-xs font-bold hover:bg-[#C8F542] hover:text-black transition-colors cursor-pointer"
          >
            Show All Projects
          </button>
        </div>
      ) : (
        <div className={workLayout === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8' : 'flex flex-col gap-4 sm:gap-5'}>
          {filteredAllWork.map((project, idx) => {
            const shortTitle = project.title.split(/\s[–—]\s/)[0] || project.title;
            const imageSrc =
              project.image ||
              PROJECT_UI_IMAGES[project.id] ||
              'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1000&auto=format&fit=crop&q=80';
            const visibleTags = (project.tags || []).slice(0, workLayout === 'list' ? 3 : 2);

            if (workLayout === 'list') {
              return (
                <article
                  key={project.id}
                  onClick={() => {
                    setSelectedProjectId(project.slug || project.id);
                    setCurrentPage('project-detail');
                  }}
                  className="w-full min-w-0 bg-white rounded-3xl p-4 sm:p-5 md:p-6 border border-slate-200 shadow-sm hover:shadow-xl transition-all cursor-pointer group flex flex-col md:flex-row md:items-center gap-4 sm:gap-5 md:gap-6 overflow-hidden"
                >
                  <div className="relative w-full md:w-64 lg:w-72 aspect-[16/10] shrink-0 rounded-2xl bg-slate-900 p-4 flex flex-col justify-between overflow-hidden">
                    <img
                      src={imageSrc}
                      alt={project.title}
                      width={800}
                      height={500}
                      decoding="async"
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/25 pointer-events-none" />
                    <span className="relative z-10 px-3 py-1 rounded-full bg-white/25 backdrop-blur-md text-white text-[11px] font-bold w-max tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="relative z-10 text-white font-bold text-base sm:text-lg truncate block max-w-full">
                      {shortTitle}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-center">
                    <span className="text-[11px] font-bold text-black uppercase tracking-wider block mb-1.5 break-words">
                      {project.originalCategory || project.category}
                    </span>
                    <h3 className="text-lg sm:text-xl font-bold text-slate-950 mb-2 group-hover:text-black transition-colors break-words leading-snug">
                      {project.subtitle || project.title}
                    </h3>
                    <p className="text-slate-600 text-sm leading-relaxed line-clamp-2 mb-3 break-words">
                      {project.shortDesc}
                    </p>
                    {visibleTags.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        {visibleTags.map((t) => (
                          <span
                            key={t}
                            className="px-2.5 py-0.5 rounded-md bg-[#F4F4EE] border border-slate-200/80 text-slate-700 text-[11px] font-semibold break-words max-w-full"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 md:pt-0 md:border-t-0 md:pl-2 flex items-center justify-end md:shrink-0">
                    <span className="w-full md:w-auto text-center px-5 py-2.5 rounded-xl bg-black text-white text-xs font-bold group-hover:bg-[#C8F542] group-hover:text-black transition-all whitespace-nowrap shrink-0">
                      View Project →
                    </span>
                  </div>
                </article>
              );
            }

            return (
              <article
                key={project.id}
                onClick={() => {
                  setSelectedProjectId(project.slug || project.id);
                  setCurrentPage('project-detail');
                }}
                className="w-full min-w-0 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 shadow-sm hover:shadow-xl transition-all cursor-pointer group flex flex-col justify-between overflow-hidden"
              >
                <div className="min-w-0">
                  <div className="relative aspect-[16/10] w-full mb-5 rounded-2xl bg-slate-900 p-4 flex flex-col justify-between overflow-hidden">
                    <img
                      src={imageSrc}
                      alt={project.title}
                      width={800}
                      height={500}
                      decoding="async"
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/25 pointer-events-none" />
                    <span className="relative z-10 px-3 py-1 rounded-full bg-white/25 backdrop-blur-md text-white text-[11px] font-bold w-max tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <h4 className="relative z-10 text-white font-bold text-lg truncate max-w-full">
                      {shortTitle}
                    </h4>
                  </div>
                  <div className="min-w-0">
                    <span className="text-[11px] font-bold text-black uppercase tracking-wider block mb-1 break-words">
                      {project.originalCategory || project.category}
                    </span>
                    <h3 className="text-xl font-bold text-slate-950 mb-2 group-hover:text-black transition-colors break-words leading-snug">
                      {project.subtitle || project.title}
                    </h3>
                    <p className="text-slate-600 text-sm line-clamp-2 mb-4 break-words">
                      {project.shortDesc}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-1.5 min-w-0 flex-1">
                    {visibleTags.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded bg-[#F4F4EE] border border-slate-200/80 text-slate-700 text-[10px] font-semibold break-words max-w-full"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <span className="px-4 py-2 rounded-xl bg-black text-white text-xs font-bold group-hover:bg-[#C8F542] group-hover:text-black transition-all whitespace-nowrap shrink-0">
                    View Project →
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
