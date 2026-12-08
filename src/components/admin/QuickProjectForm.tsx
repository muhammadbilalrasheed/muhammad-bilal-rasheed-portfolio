import React, { useState } from 'react';
import { QuickProject, ProjectCategory } from '../../types';
import {
  ArrowLeft,
  ArrowRight,
  Trash2,
  Image as ImageIcon,
  Upload,
  Link as LinkIcon,
  Sparkles,
  AlertCircle,
} from 'lucide-react';

interface QuickProjectFormProps {
  initialData?: QuickProject | null;
  onSave: (data: Omit<QuickProject, 'id'>, customId?: string) => Promise<void>;
  onCancel: () => void;
  onDeleteRequest?: (item: QuickProject) => void;
  isSaving: boolean;
}

const CATEGORIES: ProjectCategory[] = [
  'Products',
  'Branding',
  'Apps',
  'Websites',
  'Ecommerce',
  'Dashboards',
];

const GRADIENT_PRESETS = [
  'from-emerald-600 via-teal-700 to-slate-900',
  'from-indigo-600 via-purple-700 to-slate-900',
  'from-amber-600 via-orange-700 to-stone-900',
  'from-blue-600 via-cyan-700 to-slate-900',
  'from-rose-600 via-pink-700 to-neutral-900',
  'from-stone-800 via-neutral-800 to-black',
];

export default function QuickProjectForm({
  initialData,
  onSave,
  onCancel,
  onDeleteRequest,
  isSaving,
}: QuickProjectFormProps) {
  const isEditing = Boolean(initialData && initialData.id);

  // Exact fields read by QuickProjects.tsx and seeded Firestore docs
  const [title, setTitle] = useState(initialData?.title || '');
  const [slug, setSlug] = useState(initialData?.slug || initialData?.id || '');
  const [category, setCategory] = useState<string>(initialData?.category || 'Products');
  const [subtitle, setSubtitle] = useState(initialData?.subtitle || '');
  const [shortDesc, setShortDesc] = useState(
    initialData?.shortDesc || initialData?.description || ''
  );
  const [duration, setDuration] = useState(initialData?.duration || '1 Week');
  const [link, setLink] = useState(initialData?.link || '');
  const [image, setImage] = useState(initialData?.image || '');
  const [gradient, setGradient] = useState(
    initialData?.gradient || 'from-emerald-600 via-teal-700 to-slate-900'
  );
  const [tagsInput, setTagsInput] = useState((initialData?.tags || []).join(', '));
  const [order, setOrder] = useState<number>(initialData?.order ?? 1);
  const [status, setStatus] = useState<'published' | 'draft'>(initialData?.status || 'published');
  const [featured, setFeatured] = useState<boolean>(initialData?.featured ?? true);

  const [uploadError, setUploadError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    if (errors.title) {
      setErrors((prev) => ({ ...prev, title: '' }));
    }
    if (!isEditing) {
      const generatedSlug = newTitle
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
      setSlug(generatedSlug ? `quick-${generatedSlug.replace(/^quick-/, '')}` : '');
    }
  };

  // Handle local image upload and downscale to safe Data URL for Firestore
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image file must be under 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      const img = new Image();
      img.onload = () => {
        const maxWidth = 900;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressed = canvas.toDataURL('image/jpeg', 0.82);
          setImage(compressed);
        } else {
          setImage(dataUrl);
        }
      };
      img.onerror = () => setImage(dataUrl);
      img.src = dataUrl;
    };
    reader.onerror = () => setUploadError('Could not read the selected image file.');
    reader.readAsDataURL(file);
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!title.trim()) {
      newErrors.title = 'Quick project title is required.';
    }
    if (!category.trim()) {
      newErrors.category = 'Please choose a category.';
    }
    if (!shortDesc.trim() && !subtitle.trim()) {
      newErrors.shortDesc = 'Please enter a subtitle or short description.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const cleanSlug = slug
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    const payload: Omit<QuickProject, 'id'> = {
      title: title.trim(),
      slug: cleanSlug || undefined,
      subtitle: subtitle.trim() || shortDesc.trim(),
      shortDesc: shortDesc.trim() || subtitle.trim(),
      description: shortDesc.trim() || subtitle.trim(),
      fullDesc: initialData?.fullDesc || shortDesc.trim() || subtitle.trim(),
      category,
      duration: duration.trim() || '1 Week',
      link: link.trim(),
      image: image.trim(),
      gradient: gradient || '',
      accentColor: initialData?.accentColor || '#C8F542',
      tags: parsedTags.length > 0 ? parsedTags : [category],
      order: Number(order) || 1,
      status,
      featured,
    };

    const targetId = isEditing ? initialData!.id : cleanSlug;
    await onSave(payload, targetId);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8 animate-fade-in" noValidate>
      {/* Top action header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="p-2.5 rounded-full bg-white border border-slate-200 text-slate-800 hover:bg-slate-100 transition-colors shadow-2xs min-h-[44px] min-w-[44px] flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-[#C8F542]"
            aria-label="Back to quick projects"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
              {isEditing ? (
                <>Edit <span className="font-italic-serif font-normal text-black text-2xl sm:text-3xl">Quick Project</span></>
              ) : (
                <>New <span className="font-italic-serif font-normal text-black text-2xl sm:text-3xl">Quick Project</span></>
              )}
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              {isEditing
                ? `Modifying #${initialData?.order ?? ''} · ${initialData?.title}`
                : 'Add a standalone tool, widget, or rapid build to Quick Projects'}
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
            disabled={isSaving}
            className="px-6 py-2.5 rounded-full bg-black hover:bg-slate-900 text-white text-xs font-bold transition-all shadow-md min-h-[44px] flex items-center gap-2.5 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-[#C8F542]"
          >
            {isSaving ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <span>Save Quick Project</span>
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
        {/* Left Column: Core Fields */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
            <h3 className="text-lg font-black text-slate-950 tracking-tight pb-3 border-b border-slate-100">
              Quick Project Details
            </h3>

            {/* Title & Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="qp-title"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
                >
                  Title *
                </label>
                <input
                  id="qp-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. TaskPulse Quick"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                />
                {errors.title && (
                  <p className="mt-1.5 text-xs text-red-600 font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.title}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="qp-category"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
                >
                  Category *
                </label>
                <select
                  id="qp-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <p className="mt-1.5 text-xs text-red-600 font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.category}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Subtitle & Duration */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="qp-subtitle"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
                >
                  Card Headline (Subtitle)
                </label>
                <input
                  id="qp-subtitle"
                  type="text"
                  value={subtitle}
                  onChange={(e) => {
                    setSubtitle(e.target.value);
                    if (errors.shortDesc) setErrors((prev) => ({ ...prev, shortDesc: '' }));
                  }}
                  placeholder="e.g. Minimalist timer and task manager"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="qp-duration"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
                >
                  Turnaround / Duration
                </label>
                <input
                  id="qp-duration"
                  type="text"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="e.g. 1 Week"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                />
              </div>
            </div>

            {/* Short Description */}
            <div>
              <label
                htmlFor="qp-shortDesc"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
              >
                Description *
              </label>
              <textarea
                id="qp-shortDesc"
                rows={3}
                value={shortDesc}
                onChange={(e) => {
                  setShortDesc(e.target.value);
                  if (errors.shortDesc) setErrors((prev) => ({ ...prev, shortDesc: '' }));
                }}
                placeholder="Brief overview displayed on the Quick Projects card..."
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all resize-y min-h-[92px]"
              />
              {errors.shortDesc && (
                <p className="mt-1.5 text-xs text-red-600 font-semibold flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.shortDesc}</span>
                </p>
              )}
            </div>

            {/* Link / URL & Tags */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="qp-link"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
                >
                  Link / URL (Optional)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <LinkIcon className="w-4 h-4" />
                  </div>
                  <input
                    id="qp-link"
                    type="url"
                    value={link}
                    onChange={(e) => setLink(e.target.value)}
                    placeholder="https://example.com"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="qp-tags"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
                >
                  Tags
                </label>
                <input
                  id="qp-tags"
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="Quick Tool, Widget, React"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                />
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Separate tags with commas
                </span>
              </div>
            </div>
          </div>

          {/* Media & Visuals Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
            <h3 className="text-lg font-black text-slate-950 tracking-tight pb-3 border-b border-slate-100">
              Cover Image & Fallback Gradient
            </h3>

            <div className="space-y-3">
              <label
                htmlFor="qp-image"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700"
              >
                Image URL or File Upload
              </label>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <ImageIcon className="w-4 h-4" />
                  </div>
                  <input
                    id="qp-image"
                    type="url"
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                  />
                </div>

                <label className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#F4F4EE] border border-slate-200 hover:bg-slate-200/70 text-xs font-bold text-slate-900 cursor-pointer transition-colors min-h-[44px] shrink-0">
                  <Upload className="w-4 h-4" />
                  <span>Upload Image</span>
                  <input
                    type="file"
                    accept="image/*"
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

              {image && (
                <div className="relative h-44 w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                  <img
                    src={image}
                    alt={title || 'Quick project preview'}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setImage('')}
                    className="absolute top-3 right-3 px-3 py-1.5 rounded-full bg-black/80 text-white text-xs font-bold hover:bg-black transition-colors"
                  >
                    Remove Image
                  </button>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Fallback Gradient
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {GRADIENT_PRESETS.map((grad) => (
                  <button
                    key={grad}
                    type="button"
                    onClick={() => setGradient(grad)}
                    className={`h-11 rounded-xl bg-gradient-to-br ${grad} border-2 transition-all flex items-center justify-center text-xs font-bold text-white shadow-xs ${
                      gradient === grad
                        ? 'border-[#C8F542] ring-2 ring-black scale-[1.02]'
                        : 'border-transparent opacity-80 hover:opacity-100'
                    }`}
                  >
                    {gradient === grad && '✓ Active'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Status, Order & Live Card Preview */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-5">
            <h3 className="text-base font-black text-slate-950 tracking-tight pb-3 border-b border-slate-100">
              Publishing Options
            </h3>

            {/* Status toggle */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Status
              </label>
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-2xl">
                <button
                  type="button"
                  onClick={() => setStatus('published')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all min-h-[44px] flex items-center justify-center gap-1.5 ${
                    status === 'published'
                      ? 'bg-[#C8F542] text-black shadow-xs'
                      : 'text-slate-600 hover:text-black'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-black" />
                  <span>Published</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStatus('draft')}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all min-h-[44px] flex items-center justify-center gap-1.5 ${
                    status === 'draft'
                      ? 'bg-black text-white shadow-xs'
                      : 'text-slate-600 hover:text-black'
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-slate-400" />
                  <span>Draft</span>
                </button>
              </div>
            </div>

            {/* Display Order */}
            <div>
              <label
                htmlFor="qp-order"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
              >
                Display Order
              </label>
              <input
                id="qp-order"
                type="number"
                min={1}
                max={99}
                value={order}
                onChange={(e) => setOrder(parseInt(e.target.value, 10) || 1)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-bold focus:outline-none focus:border-black min-h-[44px]"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                Lower numbers appear first on Quick Projects
              </span>
            </div>

            {/* Featured toggle */}
            <div className="pt-1">
              <label className="flex items-center justify-between cursor-pointer p-3 rounded-xl hover:bg-slate-50 transition-colors min-h-[44px]">
                <div>
                  <span className="text-xs font-bold text-slate-900 block">
                    Featured Quick Build
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Highlight on Quick Projects showcase
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="w-5 h-5 accent-black rounded cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Live Card Preview matching QuickProjects.tsx */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#C8F542]" />
                Live Card Preview
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#C8F542] text-black">
                {status === 'published' ? 'Published' : 'Draft'}
              </span>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <div
                  className={`relative h-40 w-full mb-4 rounded-2xl bg-gradient-to-br ${gradient} p-4 flex flex-col justify-between overflow-hidden`}
                >
                  {image && (
                    <img
                      src={image}
                      alt={title || 'Preview'}
                      className="absolute inset-0 w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLElement).style.display = 'none';
                      }}
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/25 pointer-events-none" />
                  <span className="relative z-10 px-3 py-1 rounded-full bg-white/25 backdrop-blur-md text-white text-[11px] font-bold w-max">
                    Quick {String(order).padStart(2, '0')}
                  </span>
                  <h4 className="relative z-10 text-white font-bold text-base truncate">
                    {title || 'Quick Project Title'}
                  </h4>
                </div>
                <span className="text-[10px] font-bold text-black uppercase tracking-wider block mb-1">
                  {category}
                </span>
                <h3 className="text-base font-bold text-slate-950 mb-1.5 line-clamp-2">
                  {subtitle || 'Card headline preview'}
                </h3>
                <p className="text-slate-600 text-xs mb-4 line-clamp-2">
                  {shortDesc || 'Short description will appear here.'}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500">{duration || '1 Week'}</span>
                <span className="px-3 py-1.5 rounded-xl bg-black text-white text-xs font-bold">
                  View Tool →
                </span>
              </div>
            </div>
          </div>

          {/* Delete button in edit mode */}
          {isEditing && onDeleteRequest && initialData && (
            <div className="bg-white rounded-3xl p-5 border border-red-200 shadow-xs text-center space-y-2">
              <span className="text-xs font-bold text-red-600 block uppercase tracking-wider">
                Danger Zone
              </span>
              <p className="text-xs text-slate-500">
                Permanently remove this quick project from Firestore and public site.
              </p>
              <button
                type="button"
                onClick={() => onDeleteRequest(initialData)}
                className="w-full mt-2 py-2.5 rounded-xl border border-red-300 text-red-600 hover:bg-red-50 text-xs font-bold transition-colors min-h-[44px] flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete Quick Project</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
