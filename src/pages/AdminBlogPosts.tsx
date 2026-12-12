import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle,
  Edit2,
  ExternalLink,
  FileText,
  Filter,
  Info,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { BlogPost } from '../types';
import {
  BLOG_DEFAULT_CATEGORIES,
  createBlogPost,
  deleteBlogPost,
  formatBlogDate,
  getAdminBlogPosts,
  updateBlogPost,
} from '../lib/blog';
import BlogPostForm from '../components/admin/BlogPostForm';
import ConfirmDeleteModal from '../components/admin/ConfirmDeleteModal';
import Toast, { ToastMessage } from '../components/admin/Toast';

interface AdminBlogPostsProps {
  onViewLiveSite: () => void;
}

export default function AdminBlogPosts({ onViewLiveSite }: AdminBlogPostsProps) {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [viewMode, setViewMode] = useState<'list' | 'create' | 'edit'>('list');
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<'all' | 'published' | 'draft'>('all');

  const [postToDelete, setPostToDelete] = useState<BlogPost | null>(null);
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const loadPosts = async () => {
    setLoading(true);
    try {
      const items = await getAdminBlogPosts();
      setPosts(items);
    } catch (err: unknown) {
      console.error('Failed to load blogPosts from Firestore:', err);
      const message =
        (err as { message?: string })?.message ||
        'Failed to load blog posts from Firestore. Please check your connection and permissions.';
      setToast({
        type: 'error',
        message,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>(['All', ...BLOG_DEFAULT_CATEGORIES]);
    for (const post of posts) {
      if (post.category?.trim()) set.add(post.category.trim());
    }
    return Array.from(set);
  }, [posts]);

  const publishedCount = useMemo(
    () => posts.filter((p) => p.status === 'published').length,
    [posts]
  );

  const filteredPosts = useMemo(() => {
    return posts.filter((post) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchTitle = (post.title || '').toLowerCase().includes(q);
        const matchSlug = (post.slug || '').toLowerCase().includes(q);
        const matchCat = (post.category || '').toLowerCase().includes(q);
        const matchTags = (post.tags || []).some((t) =>
          t.toLowerCase().includes(q)
        );
        if (!matchTitle && !matchSlug && !matchCat && !matchTags) {
          return false;
        }
      }

      if (selectedCategory !== 'All' && post.category !== selectedCategory) {
        return false;
      }

      if (selectedStatus !== 'all' && post.status !== selectedStatus) {
        return false;
      }

      return true;
    });
  }, [posts, searchQuery, selectedCategory, selectedStatus]);

  const handleSavePost = async (
    payload: Omit<BlogPost, 'id'>,
    customId?: string
  ) => {
    setIsSaving(true);
    try {
      if (viewMode === 'edit' && selectedPost) {
        await updateBlogPost(selectedPost.id, payload);
        setToast({
          type: 'success',
          message:
            payload.status === 'published'
              ? `Article "${payload.title}" updated and published!`
              : `Draft "${payload.title}" saved.`,
        });
      } else {
        await createBlogPost(payload, customId);
        setToast({
          type: 'success',
          message:
            payload.status === 'published'
              ? `Article "${payload.title}" created and published!`
              : `Draft "${payload.title}" saved to Firestore.`,
        });
      }
      setViewMode('list');
      setSelectedPost(null);
      await loadPosts();
    } catch (err: unknown) {
      console.error('Error saving blog post:', err);
      const errorMsg =
        (err as { message?: string })?.message ||
        'Failed to save blog post to Firestore. Please try again.';
      setToast({
        type: 'error',
        message: errorMsg,
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!postToDelete) return;
    setIsDeleting(true);
    try {
      await deleteBlogPost(postToDelete.id);
      setToast({
        type: 'success',
        message: `Article "${postToDelete.title}" deleted.`,
      });
      setPostToDelete(null);
      if (selectedPost?.id === postToDelete.id) {
        setViewMode('list');
        setSelectedPost(null);
      }
      await loadPosts();
    } catch (err: unknown) {
      console.error('Error deleting blog post:', err);
      const errorMsg =
        (err as { message?: string })?.message ||
        'Failed to delete blog post. Please check administrator permissions.';
      setToast({
        type: 'error',
        message: errorMsg,
      });
    } finally {
      setIsDeleting(false);
    }
  };

  if (viewMode === 'create' || (viewMode === 'edit' && selectedPost)) {
    return (
      <div className="space-y-6">
        <Toast toast={toast} onClose={() => setToast(null)} />
        <BlogPostForm
          initialData={viewMode === 'edit' ? selectedPost : null}
          existingPosts={posts}
          onSave={handleSavePost}
          onCancel={() => {
            setViewMode('list');
            setSelectedPost(null);
          }}
          onDeleteRequest={(post) => setPostToDelete(post)}
          isSaving={isSaving}
        />
        <ConfirmDeleteModal
          isOpen={Boolean(postToDelete)}
          title="Delete Article"
          itemName={postToDelete?.title}
          isDeleting={isDeleting}
          onConfirm={handleConfirmDelete}
          onCancel={() => setPostToDelete(null)}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
              Blog{' '}
              <span className="font-italic-serif font-normal text-black text-3xl sm:text-4xl">
                Articles
              </span>
            </h2>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#C8F542] text-black shadow-2xs">
              {posts.length} Total · {publishedCount} Published
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium">
            Write, draft, and publish articles directly to /blog in Firestore
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onViewLiveSite}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-800 hover:bg-slate-100 transition-colors shadow-2xs min-h-[44px]"
          >
            <span>View Live Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => {
              setSelectedPost(null);
              setViewMode('create');
            }}
            className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-full bg-black hover:bg-slate-900 text-white text-xs font-bold transition-all shadow-md min-h-[44px] focus:outline-none focus:ring-2 focus:ring-[#C8F542]"
          >
            <Plus className="w-4 h-4 text-[#C8F542]" />
            <span>New Post</span>
          </button>
        </div>
      </div>

      {/* Fallback behaviour notice */}
      <div className="flex items-start gap-3 px-4 py-3.5 rounded-2xl bg-white border border-slate-200/90 shadow-2xs text-xs text-slate-700">
        <Info className="w-4 h-4 text-black shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong className="text-slate-950">How live blog posts work:</strong>{' '}
          While Firestore has no published posts, <code className="px-1.5 py-0.5 rounded bg-[#F4F4EE] text-black font-mono">/blog</code> shows the 12 sample articles. Publishing your first real post replaces them automatically.
        </p>
      </div>

      {/* Search & Filters */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title, slug, category, or tag..."
              className="w-full pl-10 pr-10 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-black focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-black"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl shrink-0">
            {(['all', 'published', 'draft'] as const).map((st) => (
              <button
                key={st}
                type="button"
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

        <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-1 no-scrollbar">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider shrink-0 pr-1 flex items-center gap-1">
            <Filter className="w-3 h-3" />
            Category:
          </span>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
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

      {/* Posts Table / Mobile Card List */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-[#FAFAFA] text-[11px] font-black uppercase tracking-wider text-slate-500">
                <th className="py-4 px-6">Article</th>
                <th className="py-4 px-4">Category</th>
                <th className="py-4 px-4">Status</th>
                <th className="py-4 px-4">Featured</th>
                <th className="py-4 px-4">Date</th>
                <th className="py-4 px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                [1, 2, 3, 4].map((i) => (
                  <tr key={i} className="animate-pulse">
                    <td className="py-4 px-6 flex items-center gap-3">
                      <div className="w-12 h-12 bg-slate-200 rounded-2xl" />
                      <div className="space-y-1.5">
                        <div className="h-4 w-44 bg-slate-200 rounded" />
                        <div className="h-3 w-28 bg-slate-200 rounded" />
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-6 w-20 bg-slate-200 rounded-full" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-6 w-20 bg-slate-200 rounded-full" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-5 w-16 bg-slate-200 rounded-full" />
                    </td>
                    <td className="py-4 px-4">
                      <div className="h-4 w-24 bg-slate-200 rounded" />
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="h-8 w-16 bg-slate-200 rounded ml-auto" />
                    </td>
                  </tr>
                ))
              ) : filteredPosts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-slate-500">
                    <FileText className="w-12 h-12 mx-auto text-slate-300 mb-3" />
                    <p className="text-base font-bold text-slate-800">
                      {searchQuery || selectedCategory !== 'All' || selectedStatus !== 'all'
                        ? 'No articles match your current filters'
                        : 'No blog posts in Firestore yet'}
                    </p>
                    <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                      {searchQuery || selectedCategory !== 'All' || selectedStatus !== 'all'
                        ? 'Try clearing your search or status filter above.'
                        : 'Click "New Post" to publish your first article and replace the 12 fallback sample articles.'}
                    </p>
                    {searchQuery || selectedCategory !== 'All' || selectedStatus !== 'all' ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setSelectedCategory('All');
                          setSelectedStatus('all');
                        }}
                        className="mt-4 px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-800 transition-colors"
                      >
                        Reset Filters
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPost(null);
                          setViewMode('create');
                        }}
                        className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-black text-white text-xs font-bold hover:bg-slate-900 transition-colors"
                      >
                        <Plus className="w-4 h-4 text-[#C8F542]" />
                        <span>Write First Post</span>
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                filteredPosts.map((post) => {
                  const isPublished = post.status === 'published';
                  const formattedDate =
                    formatBlogDate(post.publishedAt || post.createdAt) || '—';

                  return (
                    <tr
                      key={post.id}
                      className="group hover:bg-[#FAFAFA] transition-colors"
                    >
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3.5">
                          <div className="w-12 h-12 rounded-2xl bg-[#111111] text-[#C8F542] flex items-center justify-center font-black text-xs border border-black/5 shrink-0 overflow-hidden">
                            {post.coverImage ? (
                              <img
                                src={post.coverImage}
                                alt={post.title}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLElement).style.display = 'none';
                                }}
                              />
                            ) : (
                              post.title.substring(0, 2).toUpperCase()
                            )}
                          </div>

                          <div className="min-w-0">
                            <h4 className="font-bold text-sm text-slate-950 truncate max-w-[240px] lg:max-w-[320px]">
                              {post.title}
                            </h4>
                            <p className="text-xs text-slate-400 font-mono truncate max-w-[240px] lg:max-w-[320px] mt-0.5">
                              /blog/{post.slug}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F4F4EE] border border-slate-200 text-slate-800 whitespace-nowrap">
                          {post.category}
                        </span>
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

                      <td className="py-4 px-4">
                        {post.featured ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#C8F542] text-black">
                            <Star className="w-3 h-3 fill-black" />
                            Featured
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>

                      <td className="py-4 px-4 text-xs font-medium text-slate-600 whitespace-nowrap">
                        <div>{formattedDate}</div>
                        <div className="text-[11px] text-slate-400">
                          {post.readingTime || 1} min read
                        </div>
                      </td>

                      <td className="py-4 px-6 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPost(post);
                              setViewMode('edit');
                            }}
                            className="p-2 rounded-xl text-slate-700 hover:text-black hover:bg-slate-200/70 transition-all min-h-[44px] min-w-[44px] flex items-center justify-center"
                            title="Edit post"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setPostToDelete(post)}
                            className="p-2 rounded-xl text-red-500 hover:text-red-700 hover:bg-red-50 transition-all min-h-[44px] min-w-[44px] flex items-center justify-center"
                            title="Delete post"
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

        {/* Mobile Cards (< md) */}
        <div className="md:hidden divide-y divide-slate-100">
          {loading ? (
            [1, 2, 3].map((i) => (
              <div key={i} className="p-4 space-y-3 animate-pulse">
                <div className="h-5 w-44 bg-slate-200 rounded" />
                <div className="h-4 w-24 bg-slate-200 rounded" />
              </div>
            ))
          ) : filteredPosts.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              <FileText className="w-10 h-10 mx-auto text-slate-300 mb-2" />
              <p className="text-sm font-bold text-slate-800">
                No blog posts found
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedPost(null);
                  setViewMode('create');
                }}
                className="mt-3 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-black text-white text-xs font-bold"
              >
                <Plus className="w-3.5 h-3.5 text-[#C8F542]" />
                <span>New Post</span>
              </button>
            </div>
          ) : (
            filteredPosts.map((post) => {
              const isPublished = post.status === 'published';
              return (
                <div key={post.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-2xl bg-[#111111] text-[#C8F542] flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden">
                        {post.coverImage ? (
                          <img
                            src={post.coverImage}
                            alt={post.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          post.title.substring(0, 2).toUpperCase()
                        )}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-sm text-slate-950 truncate">
                          {post.title}
                        </h4>
                        <p className="text-xs text-slate-500 font-mono truncate">
                          /blog/{post.slug}
                        </p>
                      </div>
                    </div>

                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F4F4EE] border border-slate-200 text-slate-800 shrink-0">
                      {post.category}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          isPublished
                            ? 'bg-emerald-50 text-emerald-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {isPublished ? 'Published' : 'Draft'}
                      </span>
                      {post.featured && (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#C8F542] text-black">
                          Featured
                        </span>
                      )}
                      <span className="text-xs text-slate-500">
                        {formatBlogDate(post.publishedAt || post.createdAt)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPost(post);
                          setViewMode('edit');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold min-h-[44px] flex items-center gap-1"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPostToDelete(post)}
                        className="p-2 rounded-xl text-red-600 hover:bg-red-50 text-xs font-bold min-h-[44px] min-w-[44px] flex items-center justify-center"
                        aria-label={`Delete ${post.title}`}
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

        {/* Footer summary */}
        <div className="p-4 sm:p-5 bg-[#FAFAFA] border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <span className="font-medium">
            Showing <strong className="text-black">{filteredPosts.length}</strong>{' '}
            of <strong className="text-black">{posts.length}</strong> Firestore blog
            posts
          </span>
          <span className="text-[11px] text-slate-400">
            Cloudinary preset: portfolio (dpxc652k4)
          </span>
        </div>
      </div>

      <ConfirmDeleteModal
        isOpen={Boolean(postToDelete)}
        title="Delete Article"
        itemName={postToDelete?.title}
        isDeleting={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPostToDelete(null)}
      />
    </div>
  );
}
