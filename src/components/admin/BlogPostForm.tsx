import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Clock,
  Image as ImageIcon,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { BlogPost } from '../../types';
import {
  BLOG_DEFAULT_CATEGORIES,
  computeReadingTime,
  isValidBlogSlug,
  normalizeBlogSlug,
} from '../../lib/blog';
import { uploadImageToCloudinary } from '../../lib/cloudinary';

interface BlogPostFormProps {
  initialData?: BlogPost | null;
  existingPosts: BlogPost[];
  onSave: (data: Omit<BlogPost, 'id'>, customId?: string) => Promise<void>;
  onCancel: () => void;
  onDeleteRequest?: (post: BlogPost) => void;
  isSaving: boolean;
}

function toDateInputValue(raw: unknown): string {
  if (!raw) return new Date().toISOString().slice(0, 10);
  const parsed = new Date(raw as string | number | Date);
  if (Number.isNaN(parsed.getTime())) {
    return new Date().toISOString().slice(0, 10);
  }
  return parsed.toISOString().slice(0, 10);
}

export default function BlogPostForm({
  initialData,
  existingPosts,
  onSave,
  onCancel,
  onDeleteRequest,
  isSaving,
}: BlogPostFormProps) {
  const isEditing = Boolean(initialData && initialData.id);

  const availableCategories = useMemo(() => {
    const set = new Set<string>(BLOG_DEFAULT_CATEGORIES);
    for (const p of existingPosts) {
      if (p.category && p.category.trim()) set.add(p.category.trim());
    }
    if (initialData?.category?.trim()) {
      set.add(initialData.category.trim());
    }
    return Array.from(set);
  }, [existingPosts, initialData]);

  const [title, setTitle] = useState(initialData?.title || '');
  const [slug, setSlug] = useState(initialData?.slug || initialData?.id || '');
  const [slugTouched, setSlugTouched] = useState(isEditing);
  const [excerpt, setExcerpt] = useState(initialData?.excerpt || '');
  const [categorySelect, setCategorySelect] = useState<string>(
    initialData?.category?.trim() || availableCategories[0] || 'Web Design'
  );
  const [customCategory, setCustomCategory] = useState('');
  const [tagsInput, setTagsInput] = useState((initialData?.tags || []).join(', '));
  const [coverImage, setCoverImage] = useState(initialData?.coverImage || '');
  const [content, setContent] = useState(initialData?.content || '');
  const [featured, setFeatured] = useState<boolean>(Boolean(initialData?.featured));
  const [status, setStatus] = useState<'published' | 'draft'>(
    initialData?.status === 'published' ? 'published' : 'draft'
  );
  const [seoTitle, setSeoTitle] = useState(initialData?.seoTitle || '');
  const [seoDescription, setSeoDescription] = useState(
    initialData?.seoDescription || ''
  );
  const [publishedDate, setPublishedDate] = useState<string>(
    toDateInputValue(initialData?.publishedAt || initialData?.createdAt)
  );

  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const resolvedCategory =
    categorySelect === '__custom__' ? customCategory.trim() : categorySelect;

  const estimatedMinutes = useMemo(
    () => computeReadingTime(content),
    [content]
  );

  const wordCount = useMemo(() => {
    const cleaned = (content || '')
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/[#>*_`[\]()]/g, ' ')
      .trim();
    return cleaned ? cleaned.split(/\s+/).filter(Boolean).length : 0;
  }, [content]);

  const handleTitleChange = (nextTitle: string) => {
    setTitle(nextTitle);
    if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
    if (!isEditing && !slugTouched) {
      setSlug(normalizeBlogSlug(nextTitle));
    }
  };

  const handleSlugChange = (nextSlug: string) => {
    setSlugTouched(true);
    setSlug(nextSlug.toLowerCase().replace(/\s+/g, '-'));
    if (errors.slug) setErrors((prev) => ({ ...prev, slug: '' }));
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingImage(true);
    try {
      const secureUrl = await uploadImageToCloudinary(file);
      setCoverImage(secureUrl);
    } catch (err: unknown) {
      const msg =
        (err as { message?: string })?.message ||
        'Could not upload image to Cloudinary.';
      setUploadError(msg);
    } finally {
      setIsUploadingImage(false);
      e.target.value = '';
    }
  };

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};
    if (!title.trim()) {
      nextErrors.title = 'Article title is required.';
    }

    const normalizedSlug = normalizeBlogSlug(slug);
    if (!normalizedSlug || !isValidBlogSlug(normalizedSlug)) {
      nextErrors.slug =
        'Slug must contain lowercase letters, numbers, and hyphens only.';
    } else {
      const duplicate = existingPosts.find((p) => {
        if (isEditing && p.id === initialData?.id) return false;
        return (
          normalizeBlogSlug(p.slug || p.id) === normalizedSlug ||
          p.id.toLowerCase() === normalizedSlug
        );
      });
      if (duplicate) {
        nextErrors.slug = `Slug "${normalizedSlug}" is already in use.`;
      }
    }

    if (!resolvedCategory) {
      nextErrors.category = 'Please choose or enter a category.';
    }

    if (!excerpt.trim()) {
      nextErrors.excerpt = 'Short excerpt is required for article cards and SEO.';
    }

    if (!content.trim()) {
      nextErrors.content = 'Article body content is required.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const cleanSlug = normalizeBlogSlug(slug);
    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const publishedIso = publishedDate
      ? `${publishedDate}T12:00:00.000Z`
      : new Date().toISOString();

    const payload: Omit<BlogPost, 'id'> = {
      title: title.trim(),
      slug: cleanSlug,
      excerpt: excerpt.trim(),
      category: resolvedCategory,
      tags: parsedTags,
      coverImage: coverImage.trim(),
      content: content.trim(),
      featured,
      status,
      seoTitle: seoTitle.trim() || undefined,
      seoDescription: seoDescription.trim() || undefined,
      publishedAt: publishedIso,
      readingTime: computeReadingTime(content),
      author: initialData?.author || 'Muhammad Bilal Rasheed',
    };

    await onSave(payload, isEditing ? initialData!.id : cleanSlug);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 animate-fade-in">
      {/* Top action header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="p-2.5 rounded-full bg-white border border-slate-200 text-slate-800 hover:bg-slate-100 transition-colors shadow-2xs min-h-[44px] min-w-[44px] flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-[#C8F542]"
            aria-label="Back to blog posts"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
              {isEditing ? (
                <>
                  Edit{' '}
                  <span className="font-italic-serif font-normal text-black text-2xl sm:text-3xl">
                    Article
                  </span>
                </>
              ) : (
                <>
                  New{' '}
                  <span className="font-italic-serif font-normal text-black text-2xl sm:text-3xl">
                    Blog Post
                  </span>
                </>
              )}
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              {isEditing
                ? `Editing /blog/${initialData?.slug}`
                : 'Write and publish an article directly to /blog'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-800 hover:bg-slate-100 transition-colors shadow-2xs min-h-[44px]"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSaving || isUploadingImage}
            className="px-6 py-2.5 rounded-full bg-black hover:bg-slate-900 text-white text-xs font-bold transition-all shadow-md min-h-[44px] flex items-center gap-2.5 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-[#C8F542]"
          >
            {isSaving ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <span>Save Post</span>
                <div className="w-5 h-5 rounded-full bg-[#C8F542] text-black flex items-center justify-center font-bold">
                  <ArrowRight className="w-3 h-3 stroke-[2.5]" />
                </div>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Main Article Fields */}
        <div className="lg:col-span-8 space-y-6">
          {/* Core Article Metadata */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
            <h3 className="text-lg font-black text-slate-950 tracking-tight pb-3 border-b border-slate-100">
              Article Details
            </h3>

            {/* Title & Slug */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. Design Systems That Survive Real Product Velocity"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                />
                {errors.title && (
                  <p className="mt-1 text-xs text-red-600 font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.title}</span>
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  URL Slug *
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-xs text-slate-400 font-mono">
                    /blog/
                  </span>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => handleSlugChange(e.target.value)}
                    onBlur={() => setSlug(normalizeBlogSlug(slug))}
                    placeholder="design-systems-velocity"
                    className="w-full pl-14 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-mono focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                  />
                </div>
                {errors.slug && (
                  <p className="mt-1 text-xs text-red-600 font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.slug}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Category & Tags */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Category *
                </label>
                <select
                  value={categorySelect}
                  onChange={(e) => {
                    setCategorySelect(e.target.value);
                    if (errors.category) setErrors((prev) => ({ ...prev, category: '' }));
                  }}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                >
                  {availableCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                  <option value="__custom__">+ Type new category...</option>
                </select>

                {categorySelect === '__custom__' && (
                  <input
                    type="text"
                    value={customCategory}
                    onChange={(e) => {
                      setCustomCategory(e.target.value);
                      if (errors.category) setErrors((prev) => ({ ...prev, category: '' }));
                    }}
                    placeholder="Enter new category name"
                    className="mt-2.5 w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                  />
                )}

                {errors.category && (
                  <p className="mt-1 text-xs text-red-600 font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.category}</span>
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Tags
                </label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="React, TypeScript, UI Architecture"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                />
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Separate tags with commas
                </span>
              </div>
            </div>

            {/* Excerpt */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Excerpt / Standfirst *
              </label>
              <textarea
                rows={2}
                required
                value={excerpt}
                onChange={(e) => {
                  setExcerpt(e.target.value);
                  if (errors.excerpt) setErrors((prev) => ({ ...prev, excerpt: '' }));
                }}
                placeholder="Concise summary displayed on blog cards and article header..."
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all resize-y"
              />
              {errors.excerpt && (
                <p className="mt-1 text-xs text-red-600 font-semibold flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.excerpt}</span>
                </p>
              )}
            </div>
          </div>

          {/* Cover Image Upload (Cloudinary) */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-5">
            <h3 className="text-lg font-black text-slate-950 tracking-tight pb-3 border-b border-slate-100">
              Cover Image
            </h3>

            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Cover Image URL or Cloudinary Upload (Max 5 MB)
              </label>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <ImageIcon className="w-4 h-4" />
                  </div>
                  <input
                    type="url"
                    value={coverImage}
                    onChange={(e) => {
                      setUploadError(null);
                      setCoverImage(e.target.value);
                    }}
                    placeholder="https://res.cloudinary.com/..."
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                  />
                </div>

                <label
                  className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#F4F4EE] border border-slate-200 hover:bg-slate-200/70 text-xs font-bold text-slate-900 cursor-pointer transition-colors min-h-[44px] shrink-0 ${
                    isUploadingImage ? 'opacity-60 pointer-events-none' : ''
                  }`}
                >
                  <Upload className="w-4 h-4" />
                  <span>{isUploadingImage ? 'Uploading...' : 'Upload Image'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={isUploadingImage}
                    onChange={handleImageFileChange}
                    className="sr-only"
                  />
                </label>
              </div>

              {uploadError && (
                <p className="text-xs text-red-600 font-semibold flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{uploadError}</span>
                </p>
              )}

              {coverImage && (
                <div className="relative h-48 w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                  <img
                    src={coverImage}
                    alt={title || 'Article cover preview'}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setCoverImage('')}
                    className="absolute top-3 right-3 px-3 py-1.5 rounded-full bg-black/80 text-white text-xs font-bold hover:bg-black transition-colors"
                  >
                    Remove Image
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Article Body Content */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <h3 className="text-lg font-black text-slate-950 tracking-tight">
                Article Content *
              </h3>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F4F4EE] text-slate-700 text-xs font-bold">
                <Clock className="w-3.5 h-3.5" />
                {wordCount} words · {estimatedMinutes} min read
              </span>
            </div>

            <textarea
              rows={16}
              required
              value={content}
              onChange={(e) => {
                setContent(e.target.value);
                if (errors.content) setErrors((prev) => ({ ...prev, content: '' }));
              }}
              placeholder={`## Section Heading\n\nWrite your article paragraphs here...\n\n> "Pull quote or key insight."\n\n:::callout Key Takeaway\nHighlighted note for readers.\n:::`}
              className="w-full px-4 py-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-mono leading-relaxed focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all resize-y min-h-[280px]"
            />

            <p className="text-[11px] text-slate-500 leading-relaxed bg-[#F4F4EE] rounded-xl px-3.5 py-2.5 border border-slate-200/80">
              <strong className="text-slate-800">Format:</strong>{' '}
              <code>## heading</code>, <code>### subheading</code>, <code>- bullet</code>,{' '}
              <code>1. step</code>, <code>&gt; quote</code>,{' '}
              <code>:::callout Title ... :::</code>, <code>``` code ```</code>
            </p>

            {errors.content && (
              <p className="text-xs text-red-600 font-semibold flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.content}</span>
              </p>
            )}
          </div>

          {/* SEO Settings */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-5">
            <h3 className="text-lg font-black text-slate-950 tracking-tight pb-3 border-b border-slate-100">
              SEO Metadata
            </h3>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                SEO Title (Optional)
              </label>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="Defaults to article title if left blank"
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                SEO Meta Description (Optional)
              </label>
              <textarea
                rows={2}
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                placeholder="Defaults to excerpt if left blank (recommended ~140-155 characters)"
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all resize-y"
              />
            </div>
          </div>
        </div>

        {/* Right Sidebar: Publishing & Featured */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-5">
            <h3 className="text-base font-black text-slate-950 tracking-tight pb-3 border-b border-slate-100">
              Publishing Options
            </h3>

            {/* Status */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Visibility Status
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setStatus('published')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all min-h-[44px] ${
                    status === 'published'
                      ? 'bg-[#C8F542] text-black border-[#C8F542] shadow-xs'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Published
                </button>
                <button
                  type="button"
                  onClick={() => setStatus('draft')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all min-h-[44px] ${
                    status === 'draft'
                      ? 'bg-black text-white border-black shadow-xs'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  Draft
                </button>
              </div>
              <p className="text-[11px] text-slate-500 mt-1.5">
                Drafts remain hidden from the public blog and sitemap.
              </p>
            </div>

            {/* Published Date */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Published Date
              </label>
              <input
                type="date"
                value={publishedDate}
                onChange={(e) => setPublishedDate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] min-h-[44px]"
              />
            </div>

            {/* Featured Toggle */}
            <label className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#F4F4EE] border border-slate-200/80 cursor-pointer">
              <span className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <Star
                  className={`w-4 h-4 ${
                    featured ? 'fill-[#C8F542] text-black' : 'text-slate-400'
                  }`}
                />
                Feature on /blog top banner
              </span>
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="w-4 h-4 accent-black rounded cursor-pointer"
              />
            </label>

            {isEditing && onDeleteRequest && initialData && (
              <div className="pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => onDeleteRequest(initialData)}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete Post</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
