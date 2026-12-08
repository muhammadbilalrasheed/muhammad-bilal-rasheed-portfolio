import React, { useState } from 'react';
import { Testimonial } from '../../types';
import {
  ArrowLeft,
  ArrowRight,
  Trash2,
  Image as ImageIcon,
  Upload,
  Star,
  Sparkles,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';

interface TestimonialFormProps {
  initialData?: Testimonial | null;
  onSave: (data: Omit<Testimonial, 'id'>, customId?: string) => Promise<void>;
  onCancel: () => void;
  onDeleteRequest?: (item: Testimonial) => void;
  isSaving: boolean;
}

const getDefaultMonthYear = () => {
  return new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
};

export default function TestimonialForm({
  initialData,
  onSave,
  onCancel,
  onDeleteRequest,
  isSaving,
}: TestimonialFormProps) {
  const isEditing = Boolean(initialData && initialData.id);

  // Exact fields read by Reviews.tsx and seeded Firestore testimonials collection
  const [name, setName] = useState(initialData?.name || '');
  const [role, setRole] = useState(initialData?.role || '');
  const [company, setCompany] = useState(initialData?.company || '');
  const [text, setText] = useState(initialData?.text || '');
  const [photo, setPhoto] = useState(initialData?.photo || '');
  const [rating, setRating] = useState<number>(initialData?.rating ?? 5);
  const [date, setDate] = useState(initialData?.date || getDefaultMonthYear());
  const [status, setStatus] = useState<'published' | 'draft'>(initialData?.status || 'published');
  const [order, setOrder] = useState<number>(initialData?.order ?? 1);
  const [featured, setFeatured] = useState<boolean>(initialData?.featured ?? false);

  const [uploadError, setUploadError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Handle local avatar image upload and downscale to safe Data URL for Firestore
  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
        const maxWidth = 400;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const compressed = canvas.toDataURL('image/jpeg', 0.85);
          setPhoto(compressed);
        } else {
          setPhoto(dataUrl);
        }
      };
      img.onerror = () => setPhoto(dataUrl);
      img.src = dataUrl;
    };
    reader.onerror = () => setUploadError('Could not read the selected image file.');
    reader.readAsDataURL(file);
  };

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) {
      newErrors.name = 'Client name is required.';
    }
    if (!role.trim()) {
      newErrors.role = 'Client role is required.';
    }
    if (!text.trim()) {
      newErrors.text = 'Testimonial text is required.';
    }
    if (rating < 1 || rating > 5) {
      newErrors.rating = 'Rating must be between 1 and 5 stars.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const cleanSlug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    const payload: Omit<Testimonial, 'id'> = {
      name: name.trim(),
      role: role.trim(),
      company: company.trim(),
      photo: photo.trim(),
      rating: Math.min(5, Math.max(1, Number(rating) || 5)),
      text: text.trim(),
      date: date.trim() || getDefaultMonthYear(),
      status,
      order: Number(order) || 1,
      featured,
    };

    const targetId = isEditing ? initialData!.id : cleanSlug || `testimonial-${Date.now()}`;
    await onSave(payload, targetId);
  };

  const previewRoleLine = company.trim()
    ? `${role.trim() || 'Role'}, ${company.trim()}`
    : role.trim() || 'VP of Product, Company';

  const initials = (name.trim() || 'CL')
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <form onSubmit={handleSubmit} className="space-y-8 animate-fade-in" noValidate>
      {/* Top action header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="p-2.5 rounded-full bg-white border border-slate-200 text-slate-800 hover:bg-slate-100 transition-colors shadow-2xs min-h-[44px] min-w-[44px] flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-[#C8F542]"
            aria-label="Back to testimonials"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
              {isEditing ? (
                <>
                  Edit{' '}
                  <span className="font-italic-serif font-normal text-black text-2xl sm:text-3xl">
                    Testimonial
                  </span>
                </>
              ) : (
                <>
                  New{' '}
                  <span className="font-italic-serif font-normal text-black text-2xl sm:text-3xl">
                    Testimonial
                  </span>
                </>
              )}
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              {isEditing
                ? `Modifying #${initialData?.order ?? ''} · ${initialData?.name}`
                : 'Add a verified client review to your live portfolio Reviews section'}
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
                <span>Save Testimonial</span>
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
        {/* Left Column: Client Info, Testimonial Text & Avatar */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
            <h3 className="text-lg font-black text-slate-950 tracking-tight pb-3 border-b border-slate-100">
              Client & Review Details
            </h3>

            {/* Name & Role */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="testimonial-name"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
                >
                  Client Name *
                </label>
                <input
                  id="testimonial-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                  }}
                  placeholder="e.g. Alexander Wright"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                />
                {errors.name && (
                  <p className="mt-1.5 text-xs text-red-600 font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.name}</span>
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="testimonial-role"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
                >
                  Role / Title *
                </label>
                <input
                  id="testimonial-role"
                  type="text"
                  required
                  value={role}
                  onChange={(e) => {
                    setRole(e.target.value);
                    if (errors.role) setErrors((prev) => ({ ...prev, role: '' }));
                  }}
                  placeholder="e.g. VP of Product"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                />
                {errors.role && (
                  <p className="mt-1.5 text-xs text-red-600 font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{errors.role}</span>
                  </p>
                )}
              </div>
            </div>

            {/* Company & Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="testimonial-company"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
                >
                  Company
                </label>
                <input
                  id="testimonial-company"
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Nova Analytics"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="testimonial-date"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
                >
                  Review Date Label
                </label>
                <input
                  id="testimonial-date"
                  type="text"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  placeholder="e.g. January 2025"
                  className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                />
              </div>
            </div>

            {/* Testimonial Text */}
            <div>
              <label
                htmlFor="testimonial-text"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
              >
                Testimonial Quote *
              </label>
              <textarea
                id="testimonial-text"
                rows={4}
                required
                value={text}
                onChange={(e) => {
                  setText(e.target.value);
                  if (errors.text) setErrors((prev) => ({ ...prev, text: '' }));
                }}
                placeholder="Write the client's testimonial feedback..."
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all resize-y min-h-[116px]"
              />
              {errors.text && (
                <p className="mt-1.5 text-xs text-red-600 font-semibold flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.text}</span>
                </p>
              )}
            </div>
          </div>

          {/* Client Avatar Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-5">
            <h3 className="text-lg font-black text-slate-950 tracking-tight pb-3 border-b border-slate-100">
              Client Avatar Photo
            </h3>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
              {/* Live Avatar Preview Circle */}
              <div className="w-20 h-20 rounded-full bg-black text-[#C8F542] flex items-center justify-center font-black text-lg border-2 border-slate-200 shrink-0 overflow-hidden shadow-xs">
                {photo ? (
                  <img
                    src={photo}
                    alt={name || 'Client avatar'}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = 'none';
                    }}
                  />
                ) : (
                  initials
                )}
              </div>

              <div className="flex-1 w-full space-y-3">
                <label
                  htmlFor="testimonial-photo"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700"
                >
                  Avatar Image URL or File Upload
                </label>

                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative flex-1">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                      <ImageIcon className="w-4 h-4" />
                    </div>
                    <input
                      id="testimonial-photo"
                      type="url"
                      value={photo}
                      onChange={(e) => setPhoto(e.target.value)}
                      placeholder="https://images.unsplash.com/photo-..."
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                    />
                  </div>

                  <label className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#F4F4EE] border border-slate-200 hover:bg-slate-200/70 text-xs font-bold text-slate-900 cursor-pointer transition-colors min-h-[44px] shrink-0">
                    <Upload className="w-4 h-4" />
                    <span>Upload Avatar</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoFileChange}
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

                {photo && (
                  <button
                    type="button"
                    onClick={() => setPhoto('')}
                    className="text-xs font-bold text-red-600 hover:underline min-h-[36px] inline-flex items-center"
                  >
                    Remove Avatar Photo
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar: Star Rating, Status, Order & Live Card Preview */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-5">
            <h3 className="text-base font-black text-slate-950 tracking-tight pb-3 border-b border-slate-100">
              Rating & Publishing
            </h3>

            {/* Star Rating Selector (1-5) */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Star Rating *
                </label>
                <span className="text-xs font-black text-slate-900 tabular-nums">
                  {rating} / 5
                </span>
              </div>

              <div className="flex items-center gap-1.5 p-2 bg-slate-50 rounded-2xl border border-slate-200">
                {[1, 2, 3, 4, 5].map((starValue) => {
                  const active = starValue <= rating;
                  return (
                    <button
                      key={starValue}
                      type="button"
                      onClick={() => setRating(starValue)}
                      aria-label={`Set rating to ${starValue} star${starValue > 1 ? 's' : ''}`}
                      className={`flex-1 min-h-[44px] rounded-xl flex items-center justify-center transition-all focus:outline-none focus:ring-2 focus:ring-[#C8F542] ${
                        active
                          ? 'bg-white shadow-2xs text-amber-500'
                          : 'text-slate-300 hover:text-amber-400'
                      }`}
                    >
                      <Star
                        className={`w-5 h-5 ${
                          active ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
              {errors.rating && (
                <p className="mt-1.5 text-xs text-red-600 font-semibold flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.rating}</span>
                </p>
              )}
            </div>

            {/* Status Toggle */}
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
                htmlFor="testimonial-order"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
              >
                Display Order
              </label>
              <input
                id="testimonial-order"
                type="number"
                min={1}
                max={999}
                value={order}
                onChange={(e) => setOrder(parseInt(e.target.value, 10) || 1)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-bold focus:outline-none focus:border-black min-h-[44px]"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                Lower numbers appear first in Reviews
              </span>
            </div>

            {/* Featured toggle */}
            <div className="pt-1">
              <label className="flex items-center justify-between cursor-pointer p-3 rounded-xl hover:bg-slate-50 transition-colors min-h-[44px]">
                <div>
                  <span className="text-xs font-bold text-slate-900 block">
                    Featured Testimonial
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Highlight among primary client reviews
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

          {/* Live Card Preview matching public Reviews.tsx */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#C8F542]" />
                Live Review Preview
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#C8F542] text-black">
                {status === 'published' ? 'Published' : 'Draft'}
              </span>
            </div>

            <div className="bg-zinc-900 rounded-2xl p-5 border border-white/10 shadow-lg flex flex-col justify-between text-white">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <span className="text-[11px] font-medium text-slate-400">
                    {date.trim() || getDefaultMonthYear()}
                  </span>
                </div>

                <p className="text-sm text-slate-200 leading-relaxed mb-5 line-clamp-4">
                  &ldquo;{text.trim() || 'Client testimonial quote will appear here...'}&rdquo;
                </p>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-zinc-800 text-[#C8F542] flex items-center justify-center text-[10px] font-black shrink-0 overflow-hidden border border-white/15">
                    {photo ? (
                      <img src={photo} alt={name || 'Avatar'} className="w-full h-full object-cover" />
                    ) : (
                      initials
                    )}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-white truncate">
                      {name.trim() || 'Client Name'}
                    </h4>
                    <p className="text-xs text-slate-400 truncate">{previewRoleLine}</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 bg-emerald-500/15 text-emerald-400 rounded-full border border-emerald-500/30 shrink-0">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Verified</span>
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
                Permanently remove this testimonial from Firestore and the Reviews section.
              </p>
              <button
                type="button"
                onClick={() => onDeleteRequest(initialData)}
                className="w-full mt-2 py-2.5 rounded-xl border border-red-300 text-red-600 hover:bg-red-50 text-xs font-bold transition-colors min-h-[44px] flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete Testimonial</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
