import React, { useState } from 'react';
import { Project, ProjectCategory } from '../../types';
import { ArrowLeft, ArrowRight, Trash2, Image as ImageIcon, Upload, Sparkles, AlertCircle } from 'lucide-react';
import { uploadImageToCloudinary } from '../../lib/cloudinary';

interface ProjectFormProps {
  initialData?: Project | null;
  onSave: (data: Omit<Project, 'id'>, customId?: string) => Promise<void>;
  onCancel: () => void;
  onDeleteRequest?: (project: Project) => void;
  isSaving: boolean;
}

const CATEGORIES: ProjectCategory[] = [
  'Apps',
  'Websites',
  'Products',
  'Ecommerce',
  'Branding',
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

export default function ProjectForm({
  initialData,
  onSave,
  onCancel,
  onDeleteRequest,
  isSaving,
}: ProjectFormProps) {
  const isEditing = Boolean(initialData && initialData.id);

  // Form states
  const [title, setTitle] = useState(initialData?.title || '');
  const [seoTitle, setSeoTitle] = useState(initialData?.seoTitle || initialData?.title || '');
  const [metaDescription, setMetaDescription] = useState(initialData?.metaDescription || '');
  const [slug, setSlug] = useState(initialData?.slug || initialData?.id || '');
  const [category, setCategory] = useState<ProjectCategory>(initialData?.category || 'Apps');
  const [subtitle, setSubtitle] = useState(initialData?.subtitle || '');
  const [shortDesc, setShortDesc] = useState(initialData?.shortDesc || initialData?.subtitle || '');
  const [fullDesc, setFullDesc] = useState(initialData?.fullDesc || initialData?.description || '');
  const [image, setImage] = useState(initialData?.image || '');
  const [liveUrl, setLiveUrl] = useState(initialData?.liveUrl || '');
  const [githubUrl, setGithubUrl] = useState(initialData?.githubUrl || '');
  const [gradient, setGradient] = useState(
    initialData?.gradient || 'from-emerald-600 via-teal-700 to-slate-900'
  );
  const [accentColor, setAccentColor] = useState(initialData?.accentColor || '#C8F542');
  const [tagsInput, setTagsInput] = useState((initialData?.tags || []).join(', '));
  const [metricsInput, setMetricsInput] = useState((initialData?.metrics || []).join(', '));
  const [order, setOrder] = useState<number>(initialData?.order ?? 1);
  const [status, setStatus] = useState<'published' | 'draft'>(initialData?.status || 'published');
  const [featured, setFeatured] = useState<boolean>(initialData?.featured ?? true);

  // Detailed case study fields
  const [client, setClient] = useState(initialData?.client || '');
  const [duration, setDuration] = useState(initialData?.duration || '');
  const [year, setYear] = useState(initialData?.year || '');
  const [industry, setIndustry] = useState(initialData?.industry || '');
  const [deliverablesInput, setDeliverablesInput] = useState(
    (initialData?.deliverables || initialData?.servicesProvided || []).join(', ')
  );
  const [takeaway, setTakeaway] = useState(initialData?.takeaway || '');

  // Upload & validation state
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingImage(true);
    try {
      const secureUrl = await uploadImageToCloudinary(file);
      setImage(secureUrl);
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

  // Auto-generate slug when title changes (only in add mode or if slug matches old title)
  const handleTitleChange = (newTitle: string) => {
    setTitle(newTitle);
    if (!isEditing) {
      const generatedSlug = newTitle
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
      setSlug(generatedSlug);
    }
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!title.trim()) {
      newErrors.title = 'Project title is required';
    }
    if (!category) {
      newErrors.category = 'Please select a category';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    // Parse comma-separated strings to arrays
    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const parsedMetrics = metricsInput
      .split(',')
      .map((m) => m.trim())
      .filter(Boolean);

    const parsedDeliverables = deliverablesInput
      .split(',')
      .map((d) => d.trim())
      .filter(Boolean);

    const cleanSlug = slug
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    const projectPayload: Omit<Project, 'id'> = {
      title: title.trim(),
      seoTitle: seoTitle.trim() || title.trim(),
      metaDescription: metaDescription.trim() || undefined,
      slug: cleanSlug || undefined,
      subtitle: subtitle.trim() || undefined,
      shortDesc: shortDesc.trim() || subtitle.trim(),
      fullDesc: fullDesc.trim(),
      description: fullDesc.trim(),
      category,
      originalCategory: initialData?.originalCategory || undefined,
      image: image.trim() || undefined,
      liveUrl: liveUrl.trim() || undefined,
      githubUrl: githubUrl.trim() || undefined,
      gradient: gradient || undefined,
      accentColor: accentColor || '#C8F542',
      tags: parsedTags.length > 0 ? parsedTags : [category],
      metrics: parsedMetrics,
      order: Number(order) || 1,
      status,
      featured,
      client: client.trim() || undefined,
      duration: duration.trim() || undefined,
      year: year.trim() || undefined,
      industry: industry.trim() || undefined,
      deliverables: parsedDeliverables,
      servicesProvided: parsedDeliverables,
      takeaway: takeaway.trim() || undefined,
      overviewP1: initialData?.overviewP1 || undefined,
      overviewP2: initialData?.overviewP2 || undefined,
      challengeHeading: initialData?.challengeHeading || undefined,
      challengeDesc: initialData?.challengeDesc || undefined,
      challengeFlex: initialData?.challengeFlex || undefined,
      challengeStay: initialData?.challengeStay || undefined,
      toolsRow: initialData?.toolsRow || undefined,
      chapters: initialData?.chapters || undefined,
      userFlow: initialData?.userFlow || undefined,
      results: initialData?.results || undefined,
    };

    const targetId = isEditing ? initialData!.id : cleanSlug;
    await onSave(projectPayload, targetId);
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
            aria-label="Back to projects"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
              {isEditing ? (
                <>Edit <span className="font-italic-serif font-normal text-black text-2xl sm:text-3xl">Project</span></>
              ) : (
                <>New <span className="font-italic-serif font-normal text-black text-2xl sm:text-3xl">Case Study</span></>
              )}
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              {isEditing ? `Modifying project #${initialData?.order ?? ''} &bull; ${initialData?.title}` : 'Add a new case study to the public portfolio'}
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
                <span>Save Project</span>
                <div className="w-5 h-5 rounded-full bg-[#C8F542] text-black flex items-center justify-center font-bold">
                  <ArrowRight className="w-3 h-3 stroke-[2.5]" />
                </div>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Two-Column Grid: Left (Main Fields 8 cols) / Right (Sidebar & Settings 4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Core Fields */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
            <h3 className="text-lg font-black text-slate-950 tracking-tight pb-3 border-b border-slate-100">
              Basic Details
            </h3>

            {/* Title & Slug */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Project Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="e.g. Sportefy App"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                />
                {errors.title && (
                  <p className="mt-1 text-xs text-red-600 font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {errors.title}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as ProjectCategory)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Slug & Short Description */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  URL Slug
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-xs text-slate-400 font-mono">
                    /
                  </span>
                  <input
                    type="text"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="uray"
                    className="w-full pl-7 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  SEO Title
                </label>
                <input
                  type="text"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  placeholder="e.g. Uray – Beauty & Cosmetic E-Commerce Website"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                />
              </div>
            </div>

            {/* Short Description */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Short Description
              </label>
              <textarea
                rows={2}
                value={shortDesc}
                onChange={(e) => setShortDesc(e.target.value)}
                placeholder="Concise summary displayed on project cards..."
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all resize-y"
              />
            </div>

            {/* Full Description */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Long Description / Overview
              </label>
              <textarea
                rows={4}
                value={fullDesc}
                onChange={(e) => setFullDesc(e.target.value)}
                placeholder="Comprehensive description of the project..."
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all resize-y min-h-[100px]"
              />
            </div>

            {/* Meta Description & External Links */}
            <div className="space-y-4 pt-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Meta Description
                </label>
                <input
                  type="text"
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  placeholder="SEO meta description (around 140-155 characters)"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                    Live URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={liveUrl}
                    onChange={(e) => setLiveUrl(e.target.value)}
                    placeholder="https://example.com"
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                    GitHub URL (Optional)
                  </label>
                  <input
                    type="url"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/..."
                    className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Media & Styling Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
            <h3 className="text-lg font-black text-slate-950 tracking-tight pb-3 border-b border-slate-100">
              Media & Visuals
            </h3>

            <div className="space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Image URL or File Upload (Hero / Thumbnail)
              </label>

              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <ImageIcon className="w-4 h-4" />
                  </div>
                  <input
                    type="url"
                    value={image}
                    onChange={(e) => {
                      setUploadError(null);
                      setImage(e.target.value);
                    }}
                    placeholder="https://images.unsplash.com/photo-..."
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

              {image && (
                <div className="relative h-44 w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-100">
                  <img
                    src={image}
                    alt={title || 'Project cover preview'}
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

            {/* Gradient Preset Selector */}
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
                    className={`h-12 rounded-xl bg-gradient-to-br ${grad} border-2 transition-all flex items-center justify-center text-xs font-bold text-white shadow-xs ${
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

          {/* Tags & Metrics Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
            <h3 className="text-lg font-black text-slate-950 tracking-tight pb-3 border-b border-slate-100">
              Tags & Measured Impact
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Tags & Technologies
                </label>
                <input
                  type="text"
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  placeholder="Mobile App, UI/UX, React Native"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                />
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Separate tags with commas
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                  Key Metrics / Results
                </label>
                <input
                  type="text"
                  value={metricsInput}
                  onChange={(e) => setMetricsInput(e.target.value)}
                  placeholder="+240% Daily Active Users, 4.9 Rating"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                />
                <span className="text-[11px] text-slate-400 mt-1 block">
                  e.g. +240% Active Users, $1.2M Raised
                </span>
              </div>
            </div>

            {/* Extended Meta */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 pt-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Client
                </label>
                <input
                  type="text"
                  value={client}
                  onChange={(e) => setClient(e.target.value)}
                  placeholder="e.g. Acme Corp"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium focus:outline-none focus:border-black min-h-[44px]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Year
                </label>
                <input
                  type="text"
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  placeholder="2025"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium focus:outline-none focus:border-black min-h-[44px]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Duration
                </label>
                <input
                  type="text"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  placeholder="4 Months"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium focus:outline-none focus:border-black min-h-[44px]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Industry
                </label>
                <input
                  type="text"
                  value={industry}
                  onChange={(e) => setIndustry(e.target.value)}
                  placeholder="Fintech"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium focus:outline-none focus:border-black min-h-[44px]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Key Takeaway Quote
              </label>
              <input
                type="text"
                value={takeaway}
                onChange={(e) => setTakeaway(e.target.value)}
                placeholder="Key insight or core outcome of this project..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium focus:outline-none focus:border-black min-h-[44px]"
              />
            </div>
          </div>
        </div>

        {/* Right Sidebar: Publishing Settings & Live Card Preview */}
        <div className="lg:col-span-4 space-y-6">
          {/* Publishing Settings Card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-5">
            <h3 className="text-base font-black text-slate-950 tracking-tight pb-3 border-b border-slate-100">
              Publishing Options
            </h3>

            {/* Status radio toggle */}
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

            {/* Order Number */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                Display Order
              </label>
              <input
                type="number"
                min={1}
                max={99}
                value={order}
                onChange={(e) => setOrder(parseInt(e.target.value, 10) || 1)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-bold focus:outline-none focus:border-black min-h-[44px]"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                Lower numbers appear first on the site
              </span>
            </div>

            {/* Featured toggle */}
            <div className="pt-2">
              <label className="flex items-center justify-between cursor-pointer p-3 rounded-xl hover:bg-slate-50 transition-colors">
                <div>
                  <span className="text-xs font-bold text-slate-900 block">
                    Featured Project
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Display in Hero & Selected Work
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="w-5 h-5 accent-black rounded cursor-pointer min-h-[24px]"
                />
              </label>
            </div>
          </div>

          {/* Live Card Preview */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#C8F542]" />
                Live Card Preview
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#C8F542] text-black">
                {category}
              </span>
            </div>

            <div
              className={`rounded-2xl p-4 text-white bg-gradient-to-br ${gradient} shadow-md relative overflow-hidden min-h-[140px] flex flex-col justify-between`}
            >
              {image && (
                <img
                  src={image}
                  alt={title || 'Preview'}
                  className="absolute inset-0 w-full h-full object-cover opacity-30 pointer-events-none"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              )}
              <div className="relative z-10">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#C8F542]">
                  #{order} &bull; {status}
                </span>
                <h4 className="text-base font-black tracking-tight mt-0.5 leading-snug">
                  {title || 'Project Title Preview'}
                </h4>
                <p className="text-xs text-white/80 line-clamp-2 mt-1">
                  {subtitle || 'Short description preview will appear here.'}
                </p>
              </div>

              <div className="relative z-10 pt-2 flex flex-wrap gap-1">
                {tagsInput
                  .split(',')
                  .slice(0, 3)
                  .map((t, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded bg-black/40 text-[10px] font-semibold backdrop-blur-xs"
                    >
                      {t.trim() || 'Tag'}
                    </span>
                  ))}
              </div>
            </div>
          </div>

          {/* Danger zone / Delete button in edit mode */}
          {isEditing && onDeleteRequest && initialData && (
            <div className="bg-white rounded-3xl p-5 border border-red-200 shadow-xs text-center space-y-2">
              <span className="text-xs font-bold text-red-600 block uppercase tracking-wider">
                Danger Zone
              </span>
              <p className="text-xs text-slate-500">
                Permanently delete this project from Firestore and public site.
              </p>
              <button
                type="button"
                onClick={() => onDeleteRequest(initialData)}
                className="w-full mt-2 py-2.5 rounded-xl border border-red-300 text-red-600 hover:bg-red-50 text-xs font-bold transition-colors min-h-[44px] flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete Project</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
