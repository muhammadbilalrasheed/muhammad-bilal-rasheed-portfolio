import React, { useState } from 'react';
import { Service } from '../../types';
import {
  ArrowLeft,
  ArrowRight,
  Trash2,
  Layers,
  Globe,
  Smartphone,
  Sparkles,
  Palette,
  Boxes,
  Presentation,
  Code2,
  Zap,
  Check,
  AlertCircle,
  Link as LinkIcon,
  DollarSign,
} from 'lucide-react';

interface ServiceFormProps {
  initialData?: Service | null;
  onSave: (data: Omit<Service, 'id'>, customId?: string) => Promise<void>;
  onCancel: () => void;
  onDeleteRequest?: (item: Service) => void;
  isSaving: boolean;
}

export const SERVICE_ICON_OPTIONS: { name: string; label: string; icon: React.ElementType }[] = [
  { name: 'Layers', label: 'Layers', icon: Layers },
  { name: 'Globe', label: 'Web', icon: Globe },
  { name: 'Smartphone', label: 'Mobile', icon: Smartphone },
  { name: 'Sparkles', label: 'Motion', icon: Sparkles },
  { name: 'Palette', label: 'Branding', icon: Palette },
  { name: 'Boxes', label: 'Systems', icon: Boxes },
  { name: 'Presentation', label: 'Decks', icon: Presentation },
  { name: 'Code2', label: 'Code', icon: Code2 },
  { name: 'Zap', label: 'Speed', icon: Zap },
];

export function renderServiceIcon(iconName?: string, className = 'w-4 h-4') {
  const match = SERVICE_ICON_OPTIONS.find(
    (opt) => opt.name.toLowerCase() === (iconName || '').toLowerCase()
  );
  const IconComp = match ? match.icon : Layers;
  return <IconComp className={className} />;
}

export default function ServiceForm({
  initialData,
  onSave,
  onCancel,
  onDeleteRequest,
  isSaving,
}: ServiceFormProps) {
  const isEditing = Boolean(initialData && initialData.id);

  // Exact fields read by Services.tsx and seeded Firestore services collection
  const [title, setTitle] = useState(initialData?.title || '');
  const [subtitle, setSubtitle] = useState(initialData?.subtitle || '');
  const [desc, setDesc] = useState(initialData?.desc || initialData?.description || '');
  const [whatYouGetInput, setWhatYouGetInput] = useState(
    (initialData?.whatYouGet || []).join('\n')
  );
  const [icon, setIcon] = useState(initialData?.icon || 'Layers');
  const [price, setPrice] = useState(initialData?.price || '');
  const [link, setLink] = useState(initialData?.link || '');
  const [status, setStatus] = useState<'published' | 'draft'>(initialData?.status || 'published');
  const [order, setOrder] = useState<number>(initialData?.order ?? 1);
  const [featured, setFeatured] = useState<boolean>(initialData?.featured ?? true);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!title.trim()) {
      newErrors.title = 'Service title is required.';
    }
    if (!subtitle.trim()) {
      newErrors.subtitle = 'Subtitle / tagline is required.';
    }
    if (!desc.trim()) {
      newErrors.desc = 'Service description is required.';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const parsedWhatYouGet = whatYouGetInput
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const cleanSlug = title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    const payload: Omit<Service, 'id'> = {
      title: title.trim(),
      subtitle: subtitle.trim(),
      desc: desc.trim(),
      description: desc.trim(),
      whatYouGet: parsedWhatYouGet,
      icon: icon || 'Layers',
      price: price.trim(),
      link: link.trim(),
      status,
      order: Number(order) || 1,
      featured,
    };

    const targetId = isEditing ? initialData!.id! : cleanSlug || `service-${Date.now()}`;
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
            aria-label="Back to services"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
              {isEditing ? (
                <>
                  Edit{' '}
                  <span className="font-italic-serif font-normal text-black text-2xl sm:text-3xl">
                    Service
                  </span>
                </>
              ) : (
                <>
                  New{' '}
                  <span className="font-italic-serif font-normal text-black text-2xl sm:text-3xl">
                    Service
                  </span>
                </>
              )}
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              {isEditing
                ? `Modifying #${initialData?.order ?? ''} · ${initialData?.title}`
                : 'Add a new service pillar and deliverables to your portfolio'}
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
                <span>Save Service</span>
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
        {/* Left Column: Core Fields & Deliverables */}
        <div className="lg:col-span-8 space-y-6">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-6">
            <h3 className="text-lg font-black text-slate-950 tracking-tight pb-3 border-b border-slate-100">
              Service Pillar Details
            </h3>

            {/* Title & Price */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label
                  htmlFor="service-title"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
                >
                  Service Title *
                </label>
                <input
                  id="service-title"
                  type="text"
                  required
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
                  }}
                  placeholder="e.g. Web Design & Dev"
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
                  htmlFor="service-price"
                  className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
                >
                  Starting Price (Optional)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <DollarSign className="w-4 h-4" />
                  </div>
                  <input
                    id="service-price"
                    type="text"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="e.g. $3,500+ or Custom Quote"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                  />
                </div>
              </div>
            </div>

            {/* Subtitle */}
            <div>
              <label
                htmlFor="service-subtitle"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
              >
                Headline / Subtitle *
              </label>
              <input
                id="service-subtitle"
                type="text"
                required
                value={subtitle}
                onChange={(e) => {
                  setSubtitle(e.target.value);
                  if (errors.subtitle) setErrors((prev) => ({ ...prev, subtitle: '' }));
                }}
                placeholder="e.g. High-converting marketing sites and web apps."
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
              />
              {errors.subtitle && (
                <p className="mt-1.5 text-xs text-red-600 font-semibold flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.subtitle}</span>
                </p>
              )}
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="service-desc"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
              >
                Description *
              </label>
              <textarea
                id="service-desc"
                rows={3}
                required
                value={desc}
                onChange={(e) => {
                  setDesc(e.target.value);
                  if (errors.desc) setErrors((prev) => ({ ...prev, desc: '' }));
                }}
                placeholder="Describe what this service delivers and who it helps..."
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all resize-y min-h-[100px]"
              />
              {errors.desc && (
                <p className="mt-1.5 text-xs text-red-600 font-semibold flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{errors.desc}</span>
                </p>
              )}
            </div>

            {/* Deliverables (whatYouGet) */}
            <div>
              <label
                htmlFor="service-deliverables"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
              >
                What You Get (One deliverable per line)
              </label>
              <textarea
                id="service-deliverables"
                rows={4}
                value={whatYouGetInput}
                onChange={(e) => setWhatYouGetInput(e.target.value)}
                placeholder={
                  'Custom storytelling & layout architecture\nResponsive desktop, tablet & mobile views\nSEO-optimized semantic structure'
                }
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all resize-y min-h-[116px]"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                Each line appears as a checkmark deliverable on the Services card.
              </span>
            </div>

            {/* CTA Link */}
            <div>
              <label
                htmlFor="service-link"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
              >
                CTA Link / Anchor (Optional)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <LinkIcon className="w-4 h-4" />
                </div>
                <input
                  id="service-link"
                  type="text"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  placeholder="#contact"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-medium focus:outline-none focus:border-black focus:bg-white focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                />
              </div>
            </div>
          </div>

          {/* Icon Picker Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs space-y-4">
            <h3 className="text-lg font-black text-slate-950 tracking-tight pb-3 border-b border-slate-100">
              Service Icon
            </h3>

            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
              {SERVICE_ICON_OPTIONS.map((opt) => {
                const IconComp = opt.icon;
                const isSelected = icon.toLowerCase() === opt.name.toLowerCase();
                return (
                  <button
                    key={opt.name}
                    type="button"
                    onClick={() => setIcon(opt.name)}
                    className={`p-3 rounded-2xl border text-xs font-bold flex flex-col items-center justify-center gap-1.5 min-h-[68px] transition-all focus:outline-none focus:ring-2 focus:ring-[#C8F542] ${
                      isSelected
                        ? 'bg-black text-[#C8F542] border-black shadow-md'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <IconComp className="w-5 h-5" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Sidebar: Publishing Options & Live Preview */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-5">
            <h3 className="text-base font-black text-slate-950 tracking-tight pb-3 border-b border-slate-100">
              Publishing Options
            </h3>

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
                htmlFor="service-order"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
              >
                Display Order
              </label>
              <input
                id="service-order"
                type="number"
                min={1}
                max={99}
                value={order}
                onChange={(e) => setOrder(parseInt(e.target.value, 10) || 1)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm font-bold focus:outline-none focus:border-black min-h-[44px]"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">
                Lower numbers appear first in Services tabs
              </span>
            </div>

            {/* Featured toggle */}
            <div className="pt-1">
              <label className="flex items-center justify-between cursor-pointer p-3 rounded-xl hover:bg-slate-50 transition-colors min-h-[44px]">
                <div>
                  <span className="text-xs font-bold text-slate-900 block">
                    Featured Service Pillar
                  </span>
                  <span className="text-[11px] text-slate-500">
                    Highlight in primary service showcase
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

          {/* Live Card Preview matching public Services.tsx */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                {renderServiceIcon(icon, 'w-3.5 h-3.5 text-black')}
                <span>Live Pillar Preview</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#C8F542] text-black">
                {status === 'published' ? 'Published' : 'Draft'}
              </span>
            </div>

            {/* Active Pillar Pill Preview */}
            <div className="p-4 rounded-2xl bg-black text-white flex items-center justify-between shadow-md">
              <div className="min-w-0">
                <span className="text-[11px] font-bold opacity-60 block mb-0.5">
                  {String(order).padStart(2, '0')} Pillar
                </span>
                <h4 className="text-sm font-bold truncate">{title.trim() || 'Service Title'}</h4>
              </div>
              <ArrowRight className="w-4 h-4 text-[#C8F542] shrink-0" />
            </div>

            {/* Service Detail Card Preview */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-black">
                  Service Details
                </span>
                {price.trim() && (
                  <span className="px-2 py-0.5 rounded-full bg-[#C8F542] text-black text-[10px] font-bold">
                    {price.trim()}
                  </span>
                )}
              </div>
              <h5 className="text-lg font-black text-slate-950 leading-tight">
                {title.trim() || 'Service Title'}
              </h5>
              <p className="text-xs font-medium text-slate-700">
                {subtitle.trim() || 'Tagline or subtitle preview'}
              </p>
              <p className="text-xs text-slate-600 line-clamp-3">
                {desc.trim() || 'Service description will appear here.'}
              </p>

              {parsedWhatYouGet.length > 0 && (
                <div className="bg-white rounded-xl p-3 border border-slate-200 space-y-1.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    What You Get:
                  </span>
                  {parsedWhatYouGet.slice(0, 3).map((d, idx) => (
                    <div key={idx} className="flex items-start gap-2 text-xs font-semibold text-slate-800">
                      <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                      <span className="line-clamp-1">{d}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Delete button in edit mode */}
          {isEditing && onDeleteRequest && initialData && (
            <div className="bg-white rounded-3xl p-5 border border-red-200 shadow-xs text-center space-y-2">
              <span className="text-xs font-bold text-red-600 block uppercase tracking-wider">
                Danger Zone
              </span>
              <p className="text-xs text-slate-500">
                Permanently remove this service pillar from Firestore and the public Services section.
              </p>
              <button
                type="button"
                onClick={() => onDeleteRequest(initialData)}
                className="w-full mt-2 py-2.5 rounded-xl border border-red-300 text-red-600 hover:bg-red-50 text-xs font-bold transition-colors min-h-[44px] flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete Service</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
