import React, { useEffect, useState } from 'react';
import {
  FolderKanban,
  Plus,
  Search,
  Edit2,
  Trash2,
  CheckCircle,
  ExternalLink,
  Filter,
  X,
  Layers,
  Sparkles,
} from 'lucide-react';
import { Project, ProjectCategory } from '../types';
import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
  syncRealProjectsToFirestore,
} from '../lib/firestore';
import ProjectForm from '../components/admin/ProjectForm';
import ConfirmDeleteModal from '../components/admin/ConfirmDeleteModal';
import Toast, { ToastMessage } from '../components/admin/Toast';

interface AdminProjectsProps {
  initialEditingId?: string | null;
  onClearInitialEditingId?: () => void;
  onViewLiveSite: () => void;
}

const CATEGORIES: ('All' | ProjectCategory)[] = [
  'All',
  'Apps',
  'Websites',
  'Products',
  'Ecommerce',
  'Branding',
  'Dashboards',
];

export default function AdminProjects({
  initialEditingId,
  onClearInitialEditingId,
  onViewLiveSite,
}: AdminProjectsProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<'list' | 'create' | 'edit'>('list');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProjectCategory>('All');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'published' | 'draft'>('all');

  // Deletion state
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  // Saving state
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Toast state
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Fetch projects from Firestore
  const loadProjects = async () => {
    setLoading(true);
    try {
      try {
        const migrated = await syncRealProjectsToFirestore();
        if (migrated) {
          setToast({
            type: 'success',
            message: 'Synced the 12 real portfolio projects to Firestore.',
          });
        }
      } catch (syncErr) {
        console.warn('Skipping automatic project migration:', syncErr);
      }

      const items = await getProjects();
      setProjects(items);

      // If initialEditingId was passed, open edit mode immediately
      if (initialEditingId) {
        const target = items.find((p) => p.id === initialEditingId);
        if (target) {
          setSelectedProject(target);
          setViewMode('edit');
        }
        if (onClearInitialEditingId) {
          onClearInitialEditingId();
        }
      }
    } catch (err) {
      console.error('Failed to load projects:', err);
      setToast({
        type: 'error',
        message: 'Failed to load projects from Firestore. Please check connection.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  // Filter logic
  const filteredProjects = projects.filter((project) => {
    // Search query check
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchTitle = (project.title || '').toLowerCase().includes(q);
      const matchCategory = (project.category || '').toLowerCase().includes(q);
      const matchTags = (project.tags || []).some((t) => t.toLowerCase().includes(q));
      if (!matchTitle && !matchCategory && !matchTags) {
        return false;
      }
    }

    // Category filter
    if (selectedCategory !== 'All' && project.category !== selectedCategory) {
      return false;
    }

    // Status filter
    if (selectedStatus !== 'all') {
      const currentStatus = project.status || 'published';
      if (currentStatus !== selectedStatus) {
        return false;
      }
    }

    return true;
  });

  // Handle Save (Create or Update)
  const handleSaveProject = async (payload: Omit<Project, 'id'>, customId?: string) => {
    setIsSaving(true);
    try {
      if (viewMode === 'edit' && selectedProject) {
        await updateProject(selectedProject.id, payload);
        setToast({
          type: 'success',
          message: `Project "${payload.title}" updated successfully!`,
        });
      } else {
        await createProject(payload, customId);
        setToast({
          type: 'success',
          message: `Project "${payload.title}" created and published!`,
        });
      }
      setViewMode('list');
      setSelectedProject(null);
      await loadProjects();
    } catch (err: unknown) {
      console.error('Error saving project:', err);
      const errorMsg =
        (err as { message?: string })?.message ||
        'Failed to save project to Firestore. Please try again.';
      setToast({
        type: 'error',
        message: errorMsg,
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Handle Delete
  const handleConfirmDelete = async () => {
    if (!projectToDelete) return;
    setIsDeleting(true);
    try {
      await deleteProject(projectToDelete.id);
      setToast({
        type: 'success',
        message: `Project "${projectToDelete.title}" deleted from live portfolio.`,
      });
      setProjectToDelete(null);
      if (selectedProject?.id === projectToDelete.id) {
        setViewMode('list');
        setSelectedProject(null);
      }
      await loadProjects();
    } catch (err: unknown) {
      console.error('Error deleting project:', err);
      setToast({
        type: 'error',
        message: 'Failed to delete project. Please check administrator permissions.',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  // Render Create or Edit Form
  if (viewMode === 'create' || (viewMode === 'edit' && selectedProject)) {
    return (
      <div className="space-y-6">
        <Toast toast={toast} onClose={() => setToast(null)} />
        <ProjectForm
          initialData={viewMode === 'edit' ? selectedProject : null}
          onSave={handleSaveProject}
          onCancel={() => {
            setViewMode('list');
            setSelectedProject(null);
          }}
          onDeleteRequest={(proj) => setProjectToDelete(proj)}
          isSaving={isSaving}
        />
        <ConfirmDeleteModal
          isOpen={Boolean(projectToDelete)}
          title="Delete Project"
          itemName={projectToDelete?.title}
          isDeleting={isDeleting}
          onConfirm={handleConfirmDelete}
          onCancel={() => setProjectToDelete(null)}
        />
      </div>
    );
  }

  // Render Table / List View
  return (
    <div className="space-y-6 animate-fade-in">
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Page Title & Top CTA Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
              Projects <span className="font-italic-serif font-normal text-black text-3xl sm:text-4xl">Management</span>
            </h2>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#C8F542] text-black shadow-2xs">
              {projects.length} Total
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium">
            Manage portfolio case studies synced directly to the live website
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onViewLiveSite}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-800 hover:bg-slate-100 transition-colors shadow-2xs min-h-[44px]"
          >
            <span>View Live Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => {
              setSelectedProject(null);
              setViewMode('create');
            }}
            className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-black hover:bg-slate-900 text-white text-xs font-bold transition-all shadow-md min-h-[44px] focus:outline-none focus:ring-2 focus:ring-[#C8F542]"
          >
            <Plus className="w-4 h-4 text-[#C8F542]" />
            <span>Add Project</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, category, or tags..."
              className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-black focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-black"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Status Segmented Control */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl shrink-0">
            {(['all', 'published', 'draft'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setSelectedStatus(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all min-h-[36px] ${
                  selectedStatus === st
                    ? 'bg-white text-black shadow-xs font-black'
                    : 'text-slate-600 hover:text-black'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 no-scrollbar">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider shrink-0 pr-1 flex items-center gap-1">
            <Filter className="w-3 h-3" />
            Category:
          </span>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 min-h-[36px] ${
                selectedCategory === cat
                  ? 'bg-black text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Projects Table / Card List */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        {/* Table view for md+ */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-[#FAFAFA] text-[11px] font-black uppercase tracking-wider text-slate-500">
                <th className="py-4 px-6">Project</th>
                <th className="py-4 px-4">Category</th>
                <th className="py-4 px-4">Status</th>
                <th className="py-4 px-4">Order</th>
                <th className="py-4 px-4">Metrics / Tags</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                // Skeletons
                [1, 2, 3, 4, 5].map((i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-4 px-6 flex items-center gap-3">
                      <div className="w-12 h-12 bg-slate-200 rounded-2xl" />
                      <div className="space-y-1.5">
                        <div className="h-4 w-32 bg-slate-200 rounded" />
                        <div className="h-3 w-20 bg-slate-200 rounded" />
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-6 w-16 bg-slate-200 rounded-full" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-6 w-20 bg-slate-200 rounded-full" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-4 w-6 bg-slate-200 rounded" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-4 w-32 bg-slate-200 rounded" />
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="h-8 w-16 bg-slate-200 rounded ml-auto" />
                    </td>
                  </tr>
                ))
              ) : filteredProjects.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-slate-500">
                    <FolderKanban className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                    <p className="text-base font-bold text-slate-800">
                      {searchQuery || selectedCategory !== 'All' || selectedStatus !== 'all'
                        ? 'No projects match your filter criteria'
                        : 'No projects found in Firestore'}
                    </p>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                      {searchQuery || selectedCategory !== 'All' || selectedStatus !== 'all'
                        ? 'Try clearing the search or category filters above.'
                        : 'Click "Add Project" above to create your first portfolio case study.'}
                    </p>
                    {(searchQuery || selectedCategory !== 'All' || selectedStatus !== 'all') && (
                      <button
                        onClick={() => {
                          setSearchQuery('');
                          setSelectedCategory('All');
                          setSelectedStatus('all');
                        }}
                        className="mt-4 px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-800 transition-colors"
                      >
                        Reset Filters
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredProjects.map((project, idx) => {
                  const isPublished = (project.status || 'published') === 'published';

                  return (
                    <tr
                      key={project.id || idx}
                      className="group hover:bg-[#FAFAFA] transition-colors"
                    >
                      {/* Project info & visual */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3.5">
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
                            <h4 className="font-bold text-sm text-slate-950 truncate max-w-[200px] lg:max-w-[260px]">
                              {project.title}
                            </h4>
                            <p className="text-xs text-slate-400 truncate max-w-[200px] lg:max-w-[260px] mt-0.5">
                              {project.subtitle || project.shortDesc || `/${project.slug || project.id}`}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-4 px-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#C8F542] text-black">
                          {project.category}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-4 px-4">
                        {isPublished ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                            <CheckCircle className="w-3 h-3 text-emerald-600" />
                            Published
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full">
                            Draft
                          </span>
                        )}
                      </td>

                      {/* Order */}
                      <td className="py-4 px-4 font-bold text-xs text-slate-700 tabular-nums">
                        #{project.order ?? idx + 1}
                      </td>

                      {/* Metrics / Tags */}
                      <td className="py-4 px-4">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {(project.metrics && project.metrics.length > 0
                            ? project.metrics.slice(0, 1)
                            : (project.tags || []).slice(0, 2)
                          ).map((m, mIdx) => (
                            <span
                              key={mIdx}
                              className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-medium truncate max-w-[150px]"
                            >
                              {m}
                            </span>
                          ))}
                        </div>
                      </td>

                      {/* Action buttons */}
                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setSelectedProject(project);
                              setViewMode('edit');
                            }}
                            className="p-2 rounded-xl text-slate-700 hover:text-black hover:bg-slate-200/70 transition-all min-h-[44px] min-w-[44px] flex items-center justify-center font-bold text-xs"
                            title="Edit project"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => setProjectToDelete(project)}
                            className="p-2 rounded-xl text-red-500 hover:text-red-700 hover:bg-red-50 transition-all min-h-[44px] min-w-[44px] flex items-center justify-center font-bold text-xs"
                            title="Delete project"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View (< md) */}
        <div className="md:hidden divide-y divide-slate-100">
          {loading ? (
            [1, 2, 3].map((i) => (
              <div key={i} className="p-4 space-y-3 animate-pulse">
                <div className="h-5 w-40 bg-slate-200 rounded" />
                <div className="h-4 w-20 bg-slate-200 rounded" />
              </div>
            ))
          ) : filteredProjects.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              <FolderKanban className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <p className="text-sm font-bold text-slate-800">No projects found</p>
            </div>
          ) : (
            filteredProjects.map((project, idx) => (
              <div key={project.id || idx} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden"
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
                        />
                      ) : (
                        project.title.substring(0, 2).toUpperCase()
                      )}
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-slate-950">{project.title}</h4>
                      <p className="text-xs text-slate-500">#{project.order ?? idx + 1}</p>
                    </div>
                  </div>

                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#C8F542] text-black">
                    {project.category}
                  </span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-xs font-semibold text-slate-600">
                    {(project.status || 'published') === 'published' ? 'Published' : 'Draft'}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setSelectedProject(project);
                        setViewMode('edit');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold min-h-[44px] flex items-center gap-1"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => setProjectToDelete(project)}
                      className="p-2 rounded-xl text-red-600 hover:bg-red-50 text-xs font-bold min-h-[44px] min-w-[44px] flex items-center justify-center"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Table Footer Count Summary */}
        <div className="p-4 sm:p-5 bg-[#FAFAFA] border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <span className="font-medium">
            Showing <strong className="text-black">{filteredProjects.length}</strong> of{' '}
            <strong className="text-black">{projects.length}</strong> projects in Firestore database{' '}
            <code className="text-slate-700 font-mono">default</code>
          </span>

          <span className="text-[11px] text-slate-400">
            Real-time synchronization active
          </span>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={Boolean(projectToDelete)}
        title="Delete Project"
        itemName={projectToDelete?.title}
        isDeleting={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setProjectToDelete(null)}
      />
    </div>
  );
}
