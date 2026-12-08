import React, { useEffect, useState } from 'react';
import {
  Quote,
  Plus,
  Search,
  Edit2,
  Trash2,
  CheckCircle,
  ExternalLink,
  Star,
  X,
} from 'lucide-react';
import { Testimonial } from '../types';
import {
  getTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
} from '../lib/firestore';
import TestimonialForm from '../components/admin/TestimonialForm';
import ConfirmDeleteModal from '../components/admin/ConfirmDeleteModal';
import Toast, { ToastMessage } from '../components/admin/Toast';

interface AdminTestimonialsProps {
  onViewLiveSite: () => void;
}

export default function AdminTestimonials({ onViewLiveSite }: AdminTestimonialsProps) {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<'list' | 'create' | 'edit'>('list');
  const [selectedItem, setSelectedItem] = useState<Testimonial | null>(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'published' | 'draft'>('all');

  // Deletion state
  const [itemToDelete, setItemToDelete] = useState<Testimonial | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);

  // Saving state
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Toast state
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Fetch testimonials from Firestore
  const loadTestimonials = async () => {
    setLoading(true);
    try {
      const items = await getTestimonials();
      setTestimonials(items);
    } catch (err) {
      console.error('Failed to load testimonials:', err);
      setToast({
        type: 'error',
        message: 'Failed to load testimonials from Firestore. Please check connection.',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTestimonials();
  }, []);

  // Filter logic: real-time search by name, role, or company + Published/Draft filter
  const filteredItems = testimonials.filter((item) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchName = (item.name || '').toLowerCase().includes(q);
      const matchRole = (item.role || '').toLowerCase().includes(q);
      const matchCompany = (item.company || '').toLowerCase().includes(q);
      if (!matchName && !matchRole && !matchCompany) {
        return false;
      }
    }

    if (selectedStatus !== 'all') {
      const currentStatus = item.status || 'published';
      if (currentStatus !== selectedStatus) {
        return false;
      }
    }

    return true;
  });

  // Handle Save (Create or Update)
  const handleSave = async (payload: Omit<Testimonial, 'id'>, customId?: string) => {
    setIsSaving(true);
    try {
      if (viewMode === 'edit' && selectedItem) {
        await updateTestimonial(selectedItem.id, payload);
        setToast({
          type: 'success',
          message: `Testimonial from "${payload.name}" updated successfully!`,
        });
      } else {
        await createTestimonial(payload, customId);
        setToast({
          type: 'success',
          message: `Testimonial from "${payload.name}" created and saved!`,
        });
      }
      setViewMode('list');
      setSelectedItem(null);
      await loadTestimonials();
    } catch (err: unknown) {
      console.error('Error saving testimonial:', err);
      const errorMsg =
        (err as { message?: string })?.message ||
        'Failed to save testimonial to Firestore. Please try again.';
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
    if (!itemToDelete) return;
    setIsDeleting(true);
    try {
      await deleteTestimonial(itemToDelete.id);
      setToast({
        type: 'success',
        message: `Testimonial from "${itemToDelete.name}" deleted.`,
      });
      setItemToDelete(null);
      if (selectedItem?.id === itemToDelete.id) {
        setViewMode('list');
        setSelectedItem(null);
      }
      await loadTestimonials();
    } catch (err: unknown) {
      console.error('Error deleting testimonial:', err);
      setToast({
        type: 'error',
        message: 'Failed to delete testimonial. Please check administrator permissions.',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const getInitials = (name: string) =>
    (name || 'CL')
      .split(/\s+/)
      .map((part) => part[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();

  // Render Create or Edit Form
  if (viewMode === 'create' || (viewMode === 'edit' && selectedItem)) {
    return (
      <div className="space-y-6">
        <Toast toast={toast} onClose={() => setToast(null)} />
        <TestimonialForm
          initialData={viewMode === 'edit' ? selectedItem : null}
          onSave={handleSave}
          onCancel={() => {
            setViewMode('list');
            setSelectedItem(null);
          }}
          onDeleteRequest={(item) => setItemToDelete(item)}
          isSaving={isSaving}
        />
        <ConfirmDeleteModal
          isOpen={Boolean(itemToDelete)}
          title="Delete Testimonial"
          itemName={itemToDelete?.name}
          message="Are you sure you want to delete this testimonial? This action will remove it from your live Reviews section and cannot be undone."
          isDeleting={isDeleting}
          onConfirm={handleConfirmDelete}
          onCancel={() => setItemToDelete(null)}
        />
      </div>
    );
  }

  // Render List View
  return (
    <div className="space-y-6 animate-fade-in">
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Page Title & Top CTA Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
              Client{' '}
              <span className="font-italic-serif font-normal text-black text-3xl sm:text-4xl">
                Testimonials
              </span>
            </h2>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#C8F542] text-black shadow-2xs">
              {testimonials.length} Total
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium">
            Manage verified client reviews and ratings synced to the public Reviews section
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
              setSelectedItem(null);
              setViewMode('create');
            }}
            className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-black hover:bg-slate-900 text-white text-xs font-bold transition-all shadow-md min-h-[44px] focus:outline-none focus:ring-2 focus:ring-[#C8F542]"
          >
            <Plus className="w-4 h-4 text-[#C8F542]" />
            <span>Add Testimonial</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs">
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
              placeholder="Search by name, role, or company..."
              className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-black focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-black min-h-[44px]"
                aria-label="Clear search"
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
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize transition-all min-h-[36px] ${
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
      </div>

      {/* Testimonials Table / Mobile Cards */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-[#FAFAFA] text-[11px] font-black uppercase tracking-wider text-slate-500">
                <th className="py-4 px-6">Client</th>
                <th className="py-4 px-4">Role / Company</th>
                <th className="py-4 px-4">Rating</th>
                <th className="py-4 px-4">Status</th>
                <th className="py-4 px-4">Order</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                [1, 2, 3, 4].map((i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-4 px-6 flex items-center gap-3">
                      <div className="w-11 h-11 bg-slate-200 rounded-full shrink-0" />
                      <div className="space-y-1.5">
                        <div className="h-4 w-32 bg-slate-200 rounded" />
                        <div className="h-3 w-48 bg-slate-200 rounded" />
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-4 w-32 bg-slate-200 rounded" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-4 w-20 bg-slate-200 rounded" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-6 w-20 bg-slate-200 rounded-full" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-4 w-6 bg-slate-200 rounded" />
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="h-8 w-16 bg-slate-200 rounded ml-auto" />
                    </td>
                  </tr>
                ))
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-slate-500">
                    <Quote className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                    <p className="text-base font-bold text-slate-800">
                      {searchQuery || selectedStatus !== 'all'
                        ? 'No testimonials match your filter criteria'
                        : 'No testimonials found in Firestore'}
                    </p>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                      {searchQuery || selectedStatus !== 'all'
                        ? 'Try clearing your search or status filter above.'
                        : 'Click "Add Testimonial" above to add your first verified client review.'}
                    </p>
                    {(searchQuery || selectedStatus !== 'all') && (
                      <button
                        onClick={() => {
                          setSearchQuery('');
                          setSelectedStatus('all');
                        }}
                        className="mt-4 px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-800 transition-colors min-h-[44px]"
                      >
                        Reset Filters
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredItems.map((item, idx) => {
                  const isPublished = (item.status || 'published') === 'published';
                  const ratingVal = Math.min(5, Math.max(1, item.rating || 5));

                  return (
                    <tr
                      key={item.id || idx}
                      className="group hover:bg-[#FAFAFA] transition-colors"
                    >
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3.5">
                          <div className="w-11 h-11 rounded-full bg-black text-[#C8F542] flex items-center justify-center font-black text-xs shadow-2xs border border-black/10 shrink-0 overflow-hidden">
                            {item.photo ? (
                              <img
                                src={item.photo}
                                alt={item.name}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLElement).style.display = 'none';
                                }}
                              />
                            ) : (
                              getInitials(item.name)
                            )}
                          </div>

                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <h4 className="font-bold text-sm text-slate-950 truncate max-w-[180px] lg:max-w-[220px]">
                                {item.name}
                              </h4>
                              {item.featured && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#C8F542] text-black shrink-0">
                                  Featured
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-500 truncate max-w-[220px] lg:max-w-[280px] mt-0.5 italic">
                              &ldquo;{item.text}&rdquo;
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <div className="text-xs font-bold text-slate-800 truncate max-w-[180px]">
                          {item.role}
                        </div>
                        {item.company && (
                          <div className="text-[11px] text-slate-500 truncate max-w-[180px]">
                            {item.company}
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-4">
                        <div className="flex items-center gap-0.5 text-amber-500">
                          {Array.from({ length: 5 }).map((_, starIdx) => (
                            <Star
                              key={starIdx}
                              className={`w-3.5 h-3.5 ${
                                starIdx < ratingVal
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-slate-200'
                              }`}
                            />
                          ))}
                        </div>
                      </td>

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

                      <td className="py-4 px-4 font-bold text-xs text-slate-700 tabular-nums">
                        #{item.order ?? idx + 1}
                      </td>

                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              setSelectedItem(item);
                              setViewMode('edit');
                            }}
                            className="p-2 rounded-xl text-slate-700 hover:text-black hover:bg-slate-200/70 transition-all min-h-[44px] min-w-[44px] flex items-center justify-center font-bold text-xs"
                            title="Edit testimonial"
                            aria-label={`Edit ${item.name}`}
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => setItemToDelete(item)}
                            className="p-2 rounded-xl text-red-500 hover:text-red-700 hover:bg-red-50 transition-all min-h-[44px] min-w-[44px] flex items-center justify-center font-bold text-xs"
                            title="Delete testimonial"
                            aria-label={`Delete ${item.name}`}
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
                <div className="h-4 w-28 bg-slate-200 rounded" />
              </div>
            ))
          ) : filteredItems.length === 0 ? (
            <div className="p-8 text-center text-slate-500 space-y-3">
              <Quote className="w-10 h-10 mx-auto text-slate-300" />
              <p className="text-sm font-bold text-slate-800">No testimonials found</p>
              {(searchQuery || selectedStatus !== 'all') && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedStatus('all');
                  }}
                  className="px-4 py-2 rounded-full bg-slate-100 text-xs font-bold text-slate-800 min-h-[44px]"
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const ratingVal = Math.min(5, Math.max(1, item.rating || 5));
              return (
                <div key={item.id || idx} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-full bg-black text-[#C8F542] flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden">
                        {item.photo ? (
                          <img
                            src={item.photo}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          getInitials(item.name)
                        )}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-sm text-slate-950 truncate">{item.name}</h4>
                        <p className="text-xs text-slate-500 truncate">
                          {item.role}
                          {item.company ? ` · ${item.company}` : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-0.5 text-amber-400 shrink-0 pt-1">
                      {Array.from({ length: ratingVal }).map((_, sIdx) => (
                        <Star key={sIdx} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 italic line-clamp-2 leading-relaxed">
                    &ldquo;{item.text}&rdquo;
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <span className="text-xs font-semibold text-slate-600">
                      {(item.status || 'published') === 'published' ? 'Published' : 'Draft'} · #
                      {item.order ?? idx + 1}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedItem(item);
                          setViewMode('edit');
                        }}
                        className="px-3.5 py-2 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold min-h-[44px] flex items-center gap-1.5"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => setItemToDelete(item)}
                        className="p-2 rounded-xl text-red-600 hover:bg-red-50 text-xs font-bold min-h-[44px] min-w-[44px] flex items-center justify-center"
                        aria-label={`Delete ${item.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer Count Summary */}
        <div className="p-4 sm:p-5 bg-[#FAFAFA] border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <span className="font-medium">
            Showing <strong className="text-black">{filteredItems.length}</strong> of{' '}
            <strong className="text-black">{testimonials.length}</strong> testimonials in Firestore
            database <code className="text-slate-700 font-mono">default</code>
          </span>

          <span className="text-[11px] text-slate-400">Real-time synchronization active</span>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmDeleteModal
        isOpen={Boolean(itemToDelete)}
        title="Delete Testimonial"
        itemName={itemToDelete?.name}
        message="Are you sure you want to delete this testimonial? This action will remove it from your live Reviews section and cannot be undone."
        isDeleting={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setItemToDelete(null)}
      />
    </div>
  );
}
