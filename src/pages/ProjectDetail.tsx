import React, { useEffect, useState } from 'react';
import { ArrowRight, ExternalLink, Check } from 'lucide-react';
import { projectsData, quickProjectsFallbackData } from '../data/projects';
import { getProjects, getQuickProjects } from '../lib/firestore';
import { Project } from '../types';
import { PublicRoute } from '../lib/router';

interface ProjectDetailProps {
  selectedProjectId: string;
  setCurrentPage: (page: PublicRoute) => void;
  setSelectedProjectId: (id: string) => void;
  onBack?: () => void;
  onNavigateToSection?: (sectionId: string) => void;
  onResolvedProject?: (project: Project | null) => void;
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

export default function ProjectDetail({
  selectedProjectId,
  setCurrentPage,
  setSelectedProjectId,
  onBack,
  onNavigateToSection,
  onResolvedProject,
}: ProjectDetailProps) {
  const [allProjects, setAllProjects] = useState<Project[]>(projectsData);
  const [quickProjects, setQuickProjects] = useState<Project[]>(quickProjectsFallbackData);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    Promise.allSettled([getProjects(), getQuickProjects()])
      .then(([projRes, quickRes]) => {
        if (!isMounted) return;
        if (projRes.status === 'fulfilled' && projRes.value && projRes.value.length > 0) {
          setAllProjects(projRes.value);
        } else {
          setAllProjects(projectsData);
        }

        if (quickRes.status === 'fulfilled' && quickRes.value && quickRes.value.length > 0) {
          setQuickProjects(quickRes.value as unknown as Project[]);
        } else {
          setQuickProjects(quickProjectsFallbackData);
        }
      })
      .catch((err) => {
        console.warn('Error fetching projects from Firestore in ProjectDetail, falling back to static:', err);
        if (isMounted) {
          setAllProjects(projectsData);
          setQuickProjects(quickProjectsFallbackData);
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  const publishedProjects = allProjects.filter((p) => (p.status || 'published') !== 'draft');
  const displayProjects = publishedProjects.length > 0 ? publishedProjects : allProjects;
  const publishedQuick = quickProjects.filter((p) => (p.status || 'published') !== 'draft');

  const normalizedSelected = decodeURIComponent(selectedProjectId || '').toLowerCase();
  const matchProject = (p: Project) =>
    (p.slug && p.slug.toLowerCase() === normalizedSelected) ||
    p.id.toLowerCase() === normalizedSelected;

  const currentIndex = displayProjects.findIndex(matchProject);
  const matchedQuick = currentIndex === -1 ? publishedQuick.find(matchProject) : undefined;
  const isMatched = currentIndex >= 0 || Boolean(matchedQuick);
  const projectNumber = currentIndex >= 0 ? currentIndex + 1 : 1;
  const currentProject = isMatched
    ? (currentIndex >= 0 ? displayProjects[currentIndex] : matchedQuick) || null
    : null;

  useEffect(() => {
    if (!loading && onResolvedProject) {
      onResolvedProject(currentProject);
    }
  }, [loading, currentProject, onResolvedProject]);

  if (loading) {
    return (
      <main className="py-16 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="animate-pulse">
          <div className="h-5 w-40 bg-[#E4DFD3] rounded-full mb-8" />
          <div className="h-10 w-3/4 bg-[#E4DFD3] rounded-2xl mb-4" />
          <div className="h-6 w-1/2 bg-[#E4DFD3] rounded-full mb-8" />
          <div className="aspect-[16/10] w-full bg-[#E4DFD3] rounded-[2rem] mb-8" />
          <div className="h-5 w-full bg-[#E4DFD3] rounded-full mb-3" />
          <div className="h-5 w-5/6 bg-[#E4DFD3] rounded-full" />
        </div>
      </main>
    );
  }

  if (!currentProject) {
    return (
      <main className="py-16 sm:py-24 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <section className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 text-center shadow-xs">
          <h1 className="text-3xl sm:text-4xl font-black text-[#111111] tracking-tight mb-3">
            Project Not Found
          </h1>
          <p className="text-base text-slate-600 leading-relaxed max-w-md mx-auto mb-8">
            No case study matched that URL. Browse the portfolio archive to explore completed client work.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setCurrentPage('all-work')}
              className="min-h-[44px] px-6 py-3 rounded-full bg-[#111111] text-white text-sm font-bold hover:bg-[#C8F542] hover:text-[#111111] transition-colors cursor-pointer"
            >
              Browse All Work
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage('home')}
              className="min-h-[44px] px-6 py-3 rounded-full bg-[#F4F4EE] border border-slate-200 text-[#111111] text-sm font-bold hover:bg-[#C8F542] transition-colors cursor-pointer"
            >
              Back to Home
            </button>
          </div>
        </section>
      </main>
    );
  }

  const titleParts = currentProject.title.split(/\s[–—]\s/);
  const primaryHeadline = currentProject.subtitle
    ? currentProject.title
    : titleParts[0] || currentProject.title;
  const secondaryHeadline =
    currentProject.subtitle || (titleParts.length > 1 ? titleParts.slice(1).join(' — ') : '');

  const hasChallenge = Boolean(
    currentProject.challengeHeading ||
      currentProject.challengeDesc ||
      (currentProject.challengeFlex && currentProject.challengeFlex.length > 0) ||
      (currentProject.challengeStay && currentProject.challengeStay.length > 0)
  );
  const hasDelivery = Boolean(
    (currentProject.deliverables && currentProject.deliverables.length > 0) ||
      (currentProject.toolsRow && currentProject.toolsRow.length > 0)
  );
  const hasUserFlow = Boolean(currentProject.userFlow && currentProject.userFlow.length > 0);
  const hasChapters = Boolean(currentProject.chapters && currentProject.chapters.length > 0);
  const hasResults = Boolean(currentProject.results && currentProject.results.length > 0);
  const hasTakeawayOrReview = Boolean(currentProject.takeaway || currentProject.reviewText);

  return (
    <main className="py-16 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
      <button
        type="button"
        onClick={() => (onBack ? onBack() : window.history.back())}
        className="text-xs font-bold text-black hover:underline mb-4 inline-flex items-center gap-1.5"
      >
        ← Back
      </button>

      <div className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-8">
        <button onClick={() => setCurrentPage('home')} className="hover:text-black">Home</button>
        <span>&gt;</span>
        <button onClick={() => setCurrentPage('all-work')} className="hover:text-black">My Work</button>
        <span>&gt;</span>
        <span className="text-slate-900 font-bold">{currentProject.title}</span>
      </div>

      <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-slate-950 tracking-tight mb-4">
        {primaryHeadline}{secondaryHeadline ? '.' : ''}
        {secondaryHeadline && (
          <>
            {' '}<br />
            <span className="font-italic-serif font-normal text-black text-5xl sm:text-7xl lowercase">
              {secondaryHeadline}
            </span>
          </>
        )}
      </h1>

      <p className="text-lg text-slate-600 mb-8 max-w-3xl leading-relaxed">
        {currentProject.shortDesc || currentProject.fullDesc}
      </p>

      <div className="flex flex-wrap gap-4 mb-12">
        <a
          href="#contact"
          onClick={(e) => {
            e.preventDefault();
            if (onNavigateToSection) {
              onNavigateToSection('contact');
            } else {
              setCurrentPage('home');
            }
          }}
          className="px-8 py-4 rounded-2xl bg-black text-white font-bold text-sm hover:bg-slate-900 shadow-lg flex items-center gap-3"
        >
          <span>Start A Similar Project</span>
          <ArrowRight className="w-4 h-4 text-[#C8F542]" />
        </a>
        {currentProject.liveUrl && (
          <a
            href={currentProject.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-8 py-4 rounded-2xl bg-[#C8F542] text-black font-bold text-sm hover:brightness-95 shadow-sm flex items-center gap-2"
          >
            <span>Visit Live Site</span>
            <ExternalLink className="w-4 h-4 text-black" />
          </a>
        )}
        {currentProject.githubUrl && (
          <a
            href={currentProject.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-8 py-4 rounded-2xl bg-white text-slate-900 border border-slate-200 font-bold text-sm hover:bg-slate-100 shadow-sm flex items-center gap-2"
          >
            <span>View on GitHub</span>
            <ExternalLink className="w-4 h-4 text-black" />
          </a>
        )}
        {!currentProject.liveUrl && !currentProject.githubUrl && (
          <button
            onClick={() => setCurrentPage('all-work')}
            className="px-8 py-4 rounded-2xl bg-white text-slate-900 border border-slate-200 font-bold text-sm hover:bg-slate-100 shadow-sm flex items-center gap-2"
          >
            <span>Browse All Work</span>
            <ArrowRight className="w-4 h-4 text-black" />
          </button>
        )}
      </div>

      <div className="relative h-96 sm:h-[500px] w-full rounded-3xl bg-slate-900 p-8 mb-16 flex flex-col justify-between overflow-hidden shadow-2xl">
        <img
          src={
            currentProject.image ||
            PROJECT_UI_IMAGES[currentProject.id] ||
            'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1000&auto=format&fit=crop&q=80'
          }
          alt={currentProject.title}
          width={1200}
          height={625}
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/30 pointer-events-none" />
        <div className="relative z-10 flex items-center justify-between">
          <span className="px-4 py-1.5 rounded-full bg-white/25 backdrop-blur-md text-white text-xs font-bold">
            Project {String(projectNumber).padStart(2, '0')}
          </span>
          <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center text-center font-bold text-xs uppercase tracking-widest animate-spin-slow">
            READ STORY ★
          </div>
        </div>
        <div className="relative z-10">
          {(currentProject.client || currentProject.originalCategory) && (
            <span className="text-sm text-white/80 font-bold uppercase tracking-widest block mb-2">
              {currentProject.client || currentProject.originalCategory}
            </span>
          )}
          <h2 className="text-3xl sm:text-5xl font-black text-white">{primaryHeadline}</h2>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 p-8 rounded-3xl bg-white border border-slate-200 shadow-xl mb-16">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
            {currentProject.industry ? 'Industry' : 'Category'}
          </span>
          <span className="text-base font-bold text-slate-900">
            {currentProject.industry || currentProject.originalCategory || currentProject.category}
          </span>
        </div>
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">Project Type</span>
          <span className="text-base font-bold text-slate-900">{currentProject.category}</span>
        </div>
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">
            {(currentProject.servicesProvided || []).length > 0 ? 'Services Provided' : 'Tags'}
          </span>
          <div className="flex flex-wrap gap-1">
            {((currentProject.servicesProvided && currentProject.servicesProvided.length > 0)
              ? currentProject.servicesProvided
              : currentProject.tags || []
            ).map(s => (
              <span key={s} className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 text-xs font-semibold">{s}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white p-8 sm:p-12 rounded-3xl border border-slate-200 shadow-xl mb-16">
        <span className="text-xs font-bold uppercase tracking-wider text-black block mb-2">Project Background</span>
        <h3 className="text-2xl sm:text-3xl font-black text-slate-950 mb-6">Overview</h3>
        <p className="text-base sm:text-lg text-slate-700 leading-relaxed mb-4">
          {currentProject.overviewP1 || currentProject.fullDesc || currentProject.description}
        </p>
        {currentProject.overviewP2 && (
          <p className="text-base sm:text-lg text-slate-700 leading-relaxed">
            {currentProject.overviewP2}
          </p>
        )}
      </div>

      {hasChallenge && (
        <div className="bg-white p-8 sm:p-12 rounded-3xl border border-slate-200 shadow-xl mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-black block mb-2">Obstacles & Requirements</span>
          <h3 className="text-2xl sm:text-3xl font-black text-slate-950 mb-4">{currentProject.challengeHeading}</h3>
          <p className="text-base text-slate-600 leading-relaxed mb-8">
            {currentProject.challengeDesc}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
              <h4 className="text-lg font-bold text-slate-950 mb-4 flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-black" />
                <span>Had to Flex</span>
              </h4>
              <ul className="space-y-3">
                {(currentProject.challengeFlex || []).map((item, i) => (
                  <li key={i} className="text-sm font-medium text-slate-700 flex items-start gap-2">
                    <span className="text-black font-bold">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
              <h4 className="text-lg font-bold text-slate-950 mb-4 flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500" />
                <span>Had to Stay</span>
              </h4>
              <ul className="space-y-3">
                {(currentProject.challengeStay || []).map((item, i) => (
                  <li key={i} className="text-sm font-medium text-slate-700 flex items-start gap-2">
                    <span className="text-emerald-500 font-bold">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {hasDelivery && (
        <div className="bg-white p-8 sm:p-12 rounded-3xl border border-slate-200 shadow-xl mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-black block mb-2">Execution & Delivery</span>
          <h3 className="text-2xl sm:text-3xl font-black text-slate-950 mb-6">Tech Stack & Delivery</h3>

          {(currentProject.deliverables || []).length > 0 && (
            <>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">What I Delivered:</h4>
              <ul className="space-y-3 mb-8">
                {(currentProject.deliverables || []).map((d, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm font-semibold text-slate-800">
                    <Check className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </>
          )}

          {(currentProject.toolsRow || []).length > 0 && (
            <>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">Tools & Technologies Used:</h4>
              <div className="flex flex-wrap gap-2">
                {(currentProject.toolsRow || []).map((t, i) => (
                  <span key={i} className="px-3.5 py-1.5 rounded-xl bg-slate-100 text-slate-900 text-xs font-bold">
                    {t}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {hasUserFlow && (
        <div className="bg-white p-8 sm:p-12 rounded-3xl border border-slate-200 shadow-xl mb-16">
          <span className="text-xs font-bold uppercase tracking-wider text-black block mb-2">User Journey Mapping</span>
          <h3 className="text-2xl sm:text-3xl font-black text-slate-950 mb-8">User Flow & Decision Tree</h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-6">
            <div className="bg-slate-900 text-white p-6 rounded-2xl">
              <h4 className="font-bold text-[#C8F542] mb-4 uppercase text-xs tracking-widest">User Action (User Does)</h4>
              <div className="space-y-4">
                {(currentProject.userFlow || []).map((step, idx) => (
                  <div key={idx} className="p-3 bg-white/10 rounded-xl text-xs font-medium">
                    <span className="text-[#C8F542] font-bold block mb-1">Step 0{idx + 1}</span>
                    <span>{step.user}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-100 text-slate-900 p-6 rounded-2xl border border-slate-200">
              <h4 className="font-bold text-black mb-4 uppercase text-xs tracking-widest">System Response (Product Does)</h4>
              <div className="space-y-4">
                {(currentProject.userFlow || []).map((step, idx) => (
                  <div key={idx} className="p-3 bg-white rounded-xl text-xs font-medium border border-slate-200 shadow-xs">
                    <span className="text-black font-bold block mb-1">Response 0{idx + 1}</span>
                    <span className="block mb-1">{step.system}</span>
                    {step.marker && (
                      <span className="inline-block px-2 py-0.5 bg-black text-[#C8F542] text-[10px] font-bold rounded">
                        {step.marker}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {hasChapters && (
        <div className="space-y-8 mb-16">
          <h3 className="text-2xl font-black text-slate-950">Detailed Chapters & Architecture</h3>
          {(currentProject.chapters || []).map((ch, idx) => (
            <div key={idx} className="bg-white p-8 rounded-3xl border border-slate-200 shadow-md">
              <span className="text-xs font-bold text-black uppercase tracking-wider block mb-1">Chapter 0{idx + 1}</span>
              <h4 className="text-xl font-bold text-slate-900 mb-2">{ch.title}</h4>
              <p className="text-slate-600 text-sm leading-relaxed">{ch.desc}</p>
            </div>
          ))}
        </div>
      )}

      {hasResults && (
        <div className="bg-black text-white p-10 rounded-3xl shadow-2xl mb-16 text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-[#C8F542] block mb-4">Measured Impact & ROI</span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {(currentProject.results || []).map((res, i) => (
              <div key={i}>
                <div className="text-4xl sm:text-5xl font-black text-[#C8F542] mb-1">{res.stat}</div>
                <div className="text-xs font-semibold text-slate-400">{res.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {hasTakeawayOrReview && (
        <div className="bg-slate-100 p-8 sm:p-12 rounded-3xl border border-slate-200 mb-16">
          {currentProject.takeaway && (
            <>
              <h4 className="text-xs font-bold uppercase tracking-wider text-black mb-2">Key Takeaway</h4>
              <p className="text-lg font-bold text-slate-900 mb-6">"{currentProject.takeaway}"</p>
            </>
          )}
          {currentProject.reviewText && (
            <div className={currentProject.takeaway ? 'pt-6 border-t border-slate-200' : ''}>
              <p className="text-sm italic text-slate-700 mb-2">"{currentProject.reviewText}"</p>
              <span className="text-xs font-bold text-slate-900 block">— {currentProject.reviewAuthor}, {currentProject.reviewRole}</span>
            </div>
          )}
        </div>
      )}

      <div>
        <h3 className="text-2xl font-black text-slate-950 mb-6">More Projects</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayProjects.map((p) => (
            <div
              key={p.id}
              onClick={() => setSelectedProjectId(p.slug || p.id)}
              className={`bg-white rounded-2xl p-5 border shadow-sm hover:shadow-md cursor-pointer group ${p.id === currentProject.id ? 'border-black ring-2 ring-black/10' : 'border-slate-200'}`}
            >
              <div className={`relative h-32 rounded-xl bg-gradient-to-br ${p.gradient || 'from-stone-800 via-neutral-800 to-black'} mb-4 p-3 flex items-end overflow-hidden`}>
                {p.image && (
                  <img
                    src={p.image}
                    alt={p.title}
                    width={600}
                    height={320}
                    decoding="async"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    loading="lazy"
                  />
                )}
                <div className="absolute inset-0 bg-black/25 pointer-events-none" />
                <span className="relative z-10 text-xs font-bold text-white bg-black/50 px-2 py-0.5 rounded backdrop-blur-md">
                  {p.id === currentProject.id ? "Current Project" : "View Project"}
                </span>
              </div>
              <h4 className="font-bold text-slate-900 group-hover:text-black">{p.title}</h4>
              <span className="text-xs text-slate-500">{p.originalCategory || p.category}</span>
            </div>
          ))}
        </div>
      </div>

    </main>
  );
}
