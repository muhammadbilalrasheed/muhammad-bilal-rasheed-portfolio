import React, { useEffect, useState } from 'react';
import {
  FolderKanban,
  Quote,
  Mail,
  Zap,
  Layers,
  ArrowUpRight,
  Star,
  CheckCircle,
  Plus,
  Edit2,
  Inbox,
  HelpCircle,
  Sliders,
  Users,
} from 'lucide-react';
import { AdminTab } from '../components/admin/AdminSidebar';
import { AdminDashboardData, fetchAdminDashboardData } from '../lib/admin';
import { Project, Testimonial, ContactMessage } from '../types';

interface AdminDashboardProps {
  currentTab: AdminTab;
  onSelectTab: (tab: AdminTab) => void;
  onEditProject?: (id: string) => void;
  onViewLiveSite: () => void;
  searchQuery: string;
}

export default function AdminDashboard({
  currentTab,
  onSelectTab,
  onEditProject,
  onViewLiveSite,
  searchQuery,
}: AdminDashboardProps) {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      setLoading(true);
      try {
        const dashboardData = await fetchAdminDashboardData();
        if (isMounted) {
          setData(dashboardData);
        }
      } catch (err) {
        console.error('Failed to load admin dashboard data:', err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  // Filter projects based on top bar search
  const filteredProjects = (data?.recentProjects || []).filter((p) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      p.title.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      (p.tags || []).some((t) => t.toLowerCase().includes(q))
    );
  });

  // Render placeholder for sub-pages scheduled in Phase 2 Steps 10-13
  if (
    currentTab !== 'dashboard' &&
    currentTab !== 'projects' &&
    currentTab !== 'quick-projects' &&
    currentTab !== 'testimonials' &&
    currentTab !== 'services'
  ) {
    const tabDetails: Record<
      Exclude<AdminTab, 'dashboard' | 'projects' | 'quick-projects' | 'testimonials' | 'services'>,
      { title: string; phase: string; icon: React.ElementType; description: string }
    > = {
      faq: {
        title: 'Frequently Asked Questions',
        phase: 'Phase 2 Step 10',
        icon: HelpCircle,
        description: 'Update client FAQ questions, answers, and accordions.',
      },
      'site-settings': {
        title: 'Site Settings & Bio',
        phase: 'Phase 2 Step 11',
        icon: Sliders,
        description:
          'Manage hero copy, Upwork availability, stats, contact details, and social links.',
      },
      users: {
        title: 'User Management & Roles',
        phase: 'Phase 2 Step 12',
        icon: Users,
        description: 'Configure admin permissions, editors, and security access controls.',
      },
      messages: {
        title: 'Inquiries & Messages',
        phase: 'Phase 2 Step 13',
        icon: Mail,
        description: 'View client inquiries, contact submissions, and communication logs.',
      },
    };

    const info = tabDetails[currentTab];
    const TabIcon = info.icon;

    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-black text-[#C8F542] flex items-center justify-center shadow-xs">
                <TabIcon className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-2xl font-black text-slate-950 tracking-tight">{info.title}</h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{info.description}</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-full text-xs font-bold bg-[#C8F542] text-black">
              {info.phase}
            </span>
            <button
              onClick={() => onSelectTab('dashboard')}
              className="px-4 py-2 rounded-full text-xs font-bold bg-black text-white hover:bg-slate-900 transition-colors min-h-[44px]"
            >
              Back to Dashboard
            </button>
          </div>
        </div>

        {/* Content module container */}
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-xl text-center max-w-2xl mx-auto my-8">
          <div className="w-16 h-16 rounded-2xl bg-[#F4F4EE] flex items-center justify-center mx-auto mb-4 text-black">
            <TabIcon className="w-8 h-8 text-black" />
          </div>
          <h3 className="text-2xl font-black text-slate-950 mb-2">{info.title} Module</h3>
          <p className="text-sm text-slate-600 mb-6 leading-relaxed">
            Data is connected and synced with Firestore database{' '}
            <code className="px-2 py-0.5 bg-slate-100 rounded-md text-xs font-mono font-bold text-slate-800">
              default
            </code>
            . Full CRUD management workflows will be activated in {info.phase}.
          </p>

          <div className="inline-flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => onSelectTab('dashboard')}
              className="px-6 py-3 rounded-full bg-black text-white text-xs font-bold hover:bg-slate-900 transition-colors min-h-[44px] shadow-sm"
            >
              Return to Overview
            </button>
            <button
              onClick={onViewLiveSite}
              className="px-6 py-3 rounded-full bg-white border border-slate-200 text-slate-800 text-xs font-bold hover:bg-slate-100 transition-colors min-h-[44px] shadow-2xs"
            >
              View on Live Site
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Dashboard Home View
  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
            Portfolio <span className="font-italic-serif font-normal text-3xl sm:text-4xl text-black">Overview</span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium">
            Live synchronization with Firestore &bull; <span className="font-bold text-black">nam5 &bull; default</span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onViewLiveSite}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-800 hover:bg-slate-100 transition-colors shadow-2xs min-h-[44px]"
          >
            <span>Live Portfolio</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => onSelectTab('projects')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-black hover:bg-slate-900 text-white text-xs font-bold transition-all shadow-md min-h-[44px]"
          >
            <Plus className="w-3.5 h-3.5 text-[#C8F542]" />
            <span>Manage Projects</span>
          </button>
        </div>
      </div>

      {/* EXACTLY FIVE Live Stat Cards from Firestore */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="bg-white rounded-2xl p-5 border border-slate-200/90 shadow-xs animate-pulse h-36 flex flex-col justify-between"
            >
              <div className="flex justify-between items-start">
                <div className="h-3 w-16 bg-slate-200 rounded" />
                <div className="w-8 h-8 rounded-full bg-slate-200" />
              </div>
              <div className="h-8 w-14 bg-slate-200 rounded" />
              <div className="h-3 w-20 bg-slate-200 rounded" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {/* Card 1: Projects (8) */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md transition-all text-left flex flex-col justify-between min-h-[148px]">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  Projects
                </span>
                <div className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight mt-1 tabular-nums">
                  {data?.stats.totalProjects ?? 8}
                </div>
              </div>
              <div className="w-9 h-9 rounded-full bg-[#C8F542] text-black flex items-center justify-center font-bold shadow-2xs shrink-0">
                <FolderKanban className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-black font-semibold">8 Published</span> &bull; Case Studies
            </div>
          </div>

          {/* Card 2: Quick Projects (3) */}
          <button
            type="button"
            onClick={() => onSelectTab('quick-projects')}
            className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md hover:border-black/20 transition-all text-left flex flex-col justify-between min-h-[148px] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#C8F542]"
          >
            <div className="flex items-start justify-between w-full">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  Quick Projects
                </span>
                <div className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight mt-1 tabular-nums">
                  {data?.stats.quickProjects ?? 3}
                </div>
              </div>
              <div className="w-9 h-9 rounded-full bg-[#C8F542] text-black flex items-center justify-center font-bold shadow-2xs shrink-0">
                <Zap className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
              <span className="w-2 h-2 rounded-full bg-[#C8F542]" />
              <span className="text-black font-semibold">{data?.stats.quickProjects ?? 3} Active</span> &bull; Micro-Builds
            </div>
          </button>

          {/* Card 3: Testimonials (8) */}
          <button
            type="button"
            onClick={() => onSelectTab('testimonials')}
            className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md hover:border-black/20 transition-all text-left flex flex-col justify-between min-h-[148px] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#C8F542]"
          >
            <div className="flex items-start justify-between w-full">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  Testimonials
                </span>
                <div className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight mt-1 tabular-nums">
                  {data?.stats.testimonials ?? 8}
                </div>
              </div>
              <div className="w-9 h-9 rounded-full bg-[#C8F542] text-black flex items-center justify-center font-bold shadow-2xs shrink-0">
                <Quote className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
              <div className="flex items-center text-amber-500">
                <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
              </div>
              <span className="text-black font-semibold">100% 5-Star</span> &bull; Verified
            </div>
          </button>

          {/* Card 4: Messages (contactMessages count) */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md transition-all text-left flex flex-col justify-between min-h-[148px]">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  Messages
                </span>
                <div className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight mt-1 tabular-nums">
                  {data?.stats.totalMessages ?? 0}
                </div>
              </div>
              <div className="w-9 h-9 rounded-full bg-[#C8F542] text-black flex items-center justify-center font-bold shadow-2xs shrink-0">
                <Mail className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
              {(data?.stats.unreadMessages ?? 0) > 0 ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-black font-semibold">{data?.stats.unreadMessages} Unread</span>
                </>
              ) : (
                <>
                  <span className="w-2 h-2 rounded-full bg-slate-300" />
                  <span>Inbox Clear</span>
                </>
              )}
            </div>
          </div>

          {/* Card 5: Services (6) */}
          <button
            type="button"
            onClick={() => onSelectTab('services')}
            className="p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md hover:border-black/20 transition-all text-left flex flex-col justify-between min-h-[148px] cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#C8F542]"
          >
            <div className="flex items-start justify-between w-full">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
                  Services
                </span>
                <div className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight mt-1 tabular-nums">
                  {data?.stats.services ?? 6}
                </div>
              </div>
              <div className="w-9 h-9 rounded-full bg-[#C8F542] text-black flex items-center justify-center font-bold shadow-2xs shrink-0">
                <Layers className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-3 flex items-center gap-1.5 text-[11px] font-medium text-slate-500">
              <span className="w-2 h-2 rounded-full bg-black" />
              <span className="text-black font-semibold">{data?.stats.services ?? 6} Packages</span> &bull; Active
            </div>
          </button>
        </div>
      )}

      {/* Two Column Layout: Left (Recent Projects) / Right (Recent Messages & Testimonials) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Column (7 cols): Recent Projects */}
        <section className="lg:col-span-7 space-y-4">
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-xl font-black text-slate-950 tracking-tight">
                  Recent Projects
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 font-medium">
                  Case studies published to your live portfolio
                </p>
              </div>

              <button
                onClick={() => onSelectTab('projects')}
                className="text-xs font-bold text-black hover:text-slate-700 underline underline-offset-4 min-h-[44px] flex items-center"
              >
                View all ({data?.stats.totalProjects || 8})
              </button>
            </div>

            {loading ? (
              <div className="divide-y divide-slate-100 mt-2">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="py-4 flex items-center gap-4 animate-pulse">
                    <div className="w-14 h-12 bg-slate-200 rounded-xl" />
                    <div className="flex-1 space-y-2">
                      <div className="h-4 w-40 bg-slate-200 rounded" />
                      <div className="h-3 w-20 bg-slate-200 rounded" />
                    </div>
                    <div className="w-16 h-7 bg-slate-200 rounded-full" />
                  </div>
                ))}
              </div>
            ) : filteredProjects.length === 0 ? (
              <div className="py-12 text-center text-slate-500">
                <FolderKanban className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                <p className="text-sm font-bold text-slate-800">No projects found</p>
                <p className="text-xs text-slate-500 mt-1">Try clearing your search query</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 mt-1">
                {filteredProjects.map((project: Project, idx) => (
                  <div
                    key={project.id || idx}
                    className="py-3.5 flex items-center justify-between gap-3 group hover:bg-[#FAFAFA] rounded-2xl px-2 transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      {/* Project visual thumbnail / gradient fallback */}
                      <div
                        className="w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xs shadow-2xs border border-black/5 shrink-0 overflow-hidden"
                        style={{
                          background:
                            project.gradient ||
                            'linear-gradient(135deg, #111111 0%, #222222 100%)',
                          color: '#C8F542',
                        }}
                      >
                        {project.image ? (
                          <img
                            src={project.image}
                            alt={project.title}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLElement).style.display = 'none';
                            }}
                          />
                        ) : (
                          project.title.substring(0, 2).toUpperCase()
                        )}
                      </div>

                      <div className="min-w-0">
                        <h4 className="font-bold text-sm text-slate-950 truncate group-hover:text-black">
                          {project.title}
                        </h4>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#C8F542] text-black">
                            {project.category}
                          </span>
                          <span className="text-[11px] font-medium text-slate-400">
                            #{project.order ?? idx + 1}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full font-bold">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                        Published
                      </span>

                      <button
                        onClick={() => {
                          if (onEditProject && project.id) {
                            onEditProject(project.id);
                          } else {
                            onSelectTab('projects');
                          }
                        }}
                        className="p-2 rounded-xl text-slate-600 hover:text-black hover:bg-slate-100 transition-all min-h-[44px] min-w-[44px] flex items-center justify-center text-xs font-bold"
                        title="Edit Project"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span className="hidden md:inline ml-1 text-xs">Edit</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-4 pt-3 border-t border-slate-100 flex justify-between items-center text-xs text-slate-500">
              <span className="font-medium">Showing {filteredProjects.length} seeded case studies</span>
              <button
                onClick={() => onSelectTab('projects')}
                className="font-bold text-black hover:underline min-h-[44px] flex items-center"
              >
                Manage all &rarr;
              </button>
            </div>
          </div>
        </section>

        {/* Right Column (5 cols): Recent Messages & Testimonials */}
        <section className="lg:col-span-5 space-y-6">
          {/* Card: Recent Messages */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-black text-slate-950 tracking-tight">
                  Recent Messages
                </h3>
                {(data?.stats.unreadMessages ?? 0) > 0 && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-black text-[#C8F542]">
                    {data?.stats.unreadMessages} New
                  </span>
                )}
              </div>

              <button
                onClick={() => onSelectTab('messages')}
                className="text-xs font-bold text-black hover:text-slate-700 underline underline-offset-4 min-h-[44px] flex items-center"
              >
                Inbox
              </button>
            </div>

            {loading ? (
              <div className="py-4 space-y-3 animate-pulse">
                <div className="h-14 bg-slate-100 rounded-xl" />
                <div className="h-14 bg-slate-100 rounded-xl" />
              </div>
            ) : (data?.recentMessages || []).length === 0 ? (
              <div className="py-8 text-center text-slate-500">
                <Inbox className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                <p className="text-xs font-bold text-slate-800">Inbox is clean</p>
                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed max-w-xs mx-auto">
                  Client inquiries sent via your portfolio contact form will stream directly here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 mt-1">
                {(data?.recentMessages || []).map((msg: ContactMessage, idx) => (
                  <div key={msg.id || idx} className="py-3 flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        {(!msg.read || msg.status === 'new') && (
                          <span className="w-2 h-2 rounded-full bg-[#C8F542]" />
                        )}
                        <span className="font-bold text-xs text-slate-950">
                          {msg.name}
                        </span>
                      </div>
                      <span className="text-[10px] font-medium text-slate-400">
                        {msg.createdAt ? new Date(msg.createdAt).toLocaleDateString() : 'Recent'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-1 font-medium">{msg.message}</p>
                    <span className="text-[11px] text-slate-400 truncate">{msg.email}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Card: Recent Testimonials */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-xl font-black text-slate-950 tracking-tight">
                Recent Testimonials
              </h3>
              <button
                onClick={() => onSelectTab('testimonials')}
                className="text-xs font-bold text-black hover:text-slate-700 underline underline-offset-4 min-h-[44px] flex items-center"
              >
                View all
              </button>
            </div>

            {loading ? (
              <div className="py-4 space-y-3 animate-pulse">
                <div className="h-16 bg-slate-100 rounded-xl" />
                <div className="h-16 bg-slate-100 rounded-xl" />
              </div>
            ) : (data?.recentTestimonials || []).length === 0 ? (
              <div className="py-6 text-center text-slate-400 text-xs font-medium">
                No testimonials loaded.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 mt-1">
                {(data?.recentTestimonials || []).map((t: Testimonial, idx) => (
                  <div key={t.id || idx} className="py-3.5 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-xs font-bold text-slate-950">{t.name}</span>
                        <span className="text-[11px] text-slate-500 block font-medium">
                          {t.role} {t.company ? `• ${t.company}` : ''}
                        </span>
                      </div>
                      <div className="flex items-center text-amber-500">
                        {Array.from({ length: t.rating || 5 }).map((_, starI) => (
                          <Star key={starI} className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 italic line-clamp-2 leading-relaxed">
                      &ldquo;{t.text}&rdquo;
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
