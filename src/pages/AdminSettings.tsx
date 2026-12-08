import React, { useEffect, useRef, useState } from 'react';
import {
  Sliders,
  User,
  Camera,
  Upload,
  Link2,
  Sparkles,
  BarChart3,
  Mail,
  MapPin,
  Phone,
  Plus,
  Trash2,
  ExternalLink,
  RotateCcw,
  CheckCircle2,
  Star,
  ArrowUpRight,
} from 'lucide-react';
import { SiteSettings, SiteSocialLink } from '../types';
import { getSiteSettings, updateSiteSettings } from '../lib/firestore';
import Toast, { ToastMessage } from '../components/admin/Toast';

interface AdminSettingsProps {
  onViewLiveSite: () => void;
  onSettingsSaved?: () => void;
}

const DEFAULT_AVATAR =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80';
const DEFAULT_FOOTER_TEXT =
  'Professional Web Designer & Developer. Crafting high-performance digital products from Karachi & Dubai to the world.';

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB input cap
const MAX_DATA_URL_LENGTH = 400_000; // Keep well under Firestore 1 MB document limit

async function processSquareAvatarFile(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('Image file must be 5 MB or smaller.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read the selected image file.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read the selected image file.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Could not decode the selected image.'));
    image.src = rawDataUrl;
  });

  const targetSize = 400;
  const canvas = document.createElement('canvas');
  canvas.width = targetSize;
  canvas.height = targetSize;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas image processing is unavailable in this browser.');
  }

  const naturalWidth = img.naturalWidth || img.width;
  const naturalHeight = img.naturalHeight || img.height;
  const minSide = Math.min(naturalWidth, naturalHeight);
  const sx = (naturalWidth - minSide) / 2;
  const sy = (naturalHeight - minSide) / 2;

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, targetSize, targetSize);
  ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, targetSize, targetSize);

  const qualities = [0.85, 0.72, 0.58, 0.45];
  for (const q of qualities) {
    const output = canvas.toDataURL('image/jpeg', q);
    if (output.length <= MAX_DATA_URL_LENGTH) {
      return output;
    }
  }

  throw new Error(
    'Processed image is still too large for Firestore. Please choose a smaller photo or paste an image URL.'
  );
}

interface FormState {
  name: string;
  title: string;
  bio: string;
  avatar: string;
  contactEmail: string;
  phone: string;
  location: string;
  headline: string;
  tagline: string;
  availability: string;
  yearsExperience: string;
  rating: string;
  reviews: string;
  totalJobs: string;
  projectsCompleted: string;
  hoursWorked: string;
  jobSuccess: string;
  footerText: string;
  socialLinks: SiteSocialLink[];
}

const INITIAL_FORM_STATE: FormState = {
  name: 'Muhammad Bilal Rasheed',
  title: 'Professional Web Designer & Developer',
  bio: 'I’m Muhammad Bilal Rasheed, a web designer and developer partnering directly with founders and product teams. Over the past 10+ years, I’ve delivered 300+ websites, apps, and SaaS products that users love.',
  avatar: DEFAULT_AVATAR,
  contactEmail: 'micleofficials@gmail.com',
  phone: '',
  location: 'Karachi & Dubai',
  headline: 'Your creative partner. From idea to launch.',
  tagline:
    'I design, build, and animate digital experiences, working directly with you every step of the way.',
  availability: 'Available for Q1/Q2 2026',
  yearsExperience: '10+',
  rating: '5.0',
  reviews: '190',
  totalJobs: '300',
  projectsCompleted: '300+',
  hoursWorked: '8.8K',
  jobSuccess: '100%',
  footerText: DEFAULT_FOOTER_TEXT,
  socialLinks: [
    { platform: 'LinkedIn', url: 'https://linkedin.com' },
    { platform: 'Upwork', url: 'https://upwork.com' },
  ],
};

export default function AdminSettings({
  onViewLiveSite,
  onSettingsSaved,
}: AdminSettingsProps) {
  const [form, setForm] = useState<FormState>(INITIAL_FORM_STATE);
  const [loading, setLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isProcessingImage, setIsProcessingImage] = useState<boolean>(false);
  const [imageUploadError, setImageUploadError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [previewImgError, setPreviewImgError] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let isMounted = true;
    async function load() {
      setLoading(true);
      try {
        const settings: SiteSettings | null = await getSiteSettings();
        if (!isMounted || !settings) return;

        const stats = settings.stats || {};
        const totalJobsVal =
          stats.totalJobs !== undefined
            ? String(stats.totalJobs)
            : stats.jobs !== undefined
            ? String(stats.jobs)
            : '300';

        const ratingVal =
          stats.rating !== undefined
            ? String(stats.rating)
            : settings.rating || '5.0';

        setForm({
          name: settings.name || INITIAL_FORM_STATE.name,
          title: settings.title || INITIAL_FORM_STATE.title,
          bio: settings.bio || INITIAL_FORM_STATE.bio,
          avatar: settings.avatar || DEFAULT_AVATAR,
          contactEmail: settings.contactEmail || INITIAL_FORM_STATE.contactEmail,
          phone: settings.phone || '',
          location: settings.location || '',
          headline: settings.headline || INITIAL_FORM_STATE.headline,
          tagline: settings.tagline || INITIAL_FORM_STATE.tagline,
          availability: settings.availability || INITIAL_FORM_STATE.availability,
          yearsExperience: settings.yearsExperience || '10+',
          rating: ratingVal,
          reviews:
            stats.reviews !== undefined ? String(stats.reviews) : '190',
          totalJobs: totalJobsVal,
          projectsCompleted:
            settings.projectsCompleted || `${totalJobsVal}+`,
          hoursWorked:
            stats.hoursWorked !== undefined
              ? String(stats.hoursWorked)
              : stats.hours !== undefined
              ? String(stats.hours)
              : '8.8K',
          jobSuccess:
            stats.jobSuccess !== undefined ? String(stats.jobSuccess) : '100%',
          footerText: settings.footerText || DEFAULT_FOOTER_TEXT,
          socialLinks:
            settings.socialLinks && settings.socialLinks.length > 0
              ? settings.socialLinks.map((item) => ({
                  platform: item.platform || '',
                  url: item.url || '',
                }))
              : INITIAL_FORM_STATE.socialLinks,
        });
      } catch (err) {
        console.error('Failed to load siteSettings/main:', err);
        if (isMounted) {
          setToast({
            type: 'error',
            message: 'Failed to load site settings from Firestore.',
          });
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    load();
    return () => {
      isMounted = false;
    };
  }, []);

  const updateField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleAvatarFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageUploadError(null);
    setIsProcessingImage(true);
    try {
      const processedDataUrl = await processSquareAvatarFile(file);
      updateField('avatar', processedDataUrl);
      setPreviewImgError(false);
      setToast({
        type: 'success',
        message: 'Photo cropped to 400×400 square. Click Save Settings to publish.',
      });
    } catch (err: unknown) {
      const msg =
        (err as { message?: string })?.message ||
        'Could not process selected image file.';
      setImageUploadError(msg);
      setToast({
        type: 'error',
        message: msg,
      });
    } finally {
      setIsProcessingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleSocialChange = (
    index: number,
    field: 'platform' | 'url',
    value: string
  ) => {
    setForm((prev) => {
      const updated = [...prev.socialLinks];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, socialLinks: updated };
    });
  };

  const handleAddSocialLink = () => {
    setForm((prev) => ({
      ...prev,
      socialLinks: [...prev.socialLinks, { platform: '', url: '' }],
    }));
  };

  const handleRemoveSocialLink = (index: number) => {
    setForm((prev) => ({
      ...prev,
      socialLinks: prev.socialLinks.filter((_, idx) => idx !== index),
    }));
  };

  const validate = (): boolean => {
    const nextErrors: Record<string, string> = {};

    if (!form.name.trim()) {
      nextErrors.name = 'Full name is required.';
    }
    if (!form.title.trim()) {
      nextErrors.title = 'Professional title is required.';
    }
    if (!form.bio.trim()) {
      nextErrors.bio = 'Bio text is required.';
    }
    if (!form.contactEmail.trim()) {
      nextErrors.contactEmail = 'Contact email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contactEmail.trim())) {
      nextErrors.contactEmail = 'Please enter a valid email address.';
    }
    if (!form.headline.trim()) {
      nextErrors.headline = 'Hero headline is required.';
    }
    if (!form.tagline.trim()) {
      nextErrors.tagline = 'Hero subtext is required.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      setToast({
        type: 'error',
        message: 'Please fix the highlighted required fields before saving.',
      });
      return;
    }

    setIsSaving(true);
    try {
      const cleanSocialLinks = form.socialLinks
        .map((s) => ({
          platform: s.platform.trim(),
          url: s.url.trim(),
        }))
        .filter((s) => s.platform && s.url);

      const upworkEntry = cleanSocialLinks.find(
        (s) => s.platform.toLowerCase() === 'upwork'
      );

      const parsedReviews = parseInt(form.reviews, 10);
      const parsedTotalJobs = parseInt(form.totalJobs, 10);

      const payload: Partial<SiteSettings> = {
        name: form.name.trim(),
        title: form.title.trim(),
        bio: form.bio.trim(),
        avatar: form.avatar.trim(),
        contactEmail: form.contactEmail.trim(),
        phone: form.phone.trim(),
        location: form.location.trim(),
        headline: form.headline.trim(),
        tagline: form.tagline.trim(),
        availability: form.availability.trim(),
        yearsExperience: form.yearsExperience.trim(),
        rating: form.rating.trim() || '5.0',
        projectsCompleted:
          form.projectsCompleted.trim() ||
          `${Number.isNaN(parsedTotalJobs) ? 300 : parsedTotalJobs}+`,
        footerText: form.footerText.trim(),
        upworkUrl: upworkEntry?.url || 'https://upwork.com',
        socialLinks: cleanSocialLinks,
        stats: {
          rating: form.rating.trim() || '5.0',
          reviews: Number.isNaN(parsedReviews) ? 190 : parsedReviews,
          totalJobs: Number.isNaN(parsedTotalJobs) ? 300 : parsedTotalJobs,
          hoursWorked: form.hoursWorked.trim() || '8.8K',
          jobSuccess: form.jobSuccess.trim() || '100%',
        },
      };

      await updateSiteSettings(payload);
      onSettingsSaved?.();
      setToast({
        type: 'success',
        message: 'Site settings saved',
      });
    } catch (err: unknown) {
      console.error('Failed to save site settings:', err);
      const errorMsg =
        (err as { message?: string })?.message ||
        'Failed to save site settings to Firestore.';
      setToast({
        type: 'error',
        message: errorMsg,
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Split headline preview on first period to match Hero.tsx behavior
  const rawHeadline = form.headline.trim() || 'Your creative partner. From idea to launch.';
  const dotIdx = rawHeadline.indexOf('.');
  const headlineLine1 =
    dotIdx !== -1 && dotIdx < rawHeadline.length - 1
      ? rawHeadline.slice(0, dotIdx + 1).trim()
      : rawHeadline;
  const headlineLine2 =
    dotIdx !== -1 && dotIdx < rawHeadline.length - 1
      ? rawHeadline.slice(dotIdx + 1).trim()
      : '';

  const previewAvatarSrc = !previewImgError && form.avatar.trim()
    ? form.avatar.trim()
    : DEFAULT_AVATAR;

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div className="space-y-2 animate-pulse">
            <div className="h-9 w-56 bg-slate-200 rounded-xl" />
            <div className="h-4 w-72 bg-slate-200 rounded-lg" />
          </div>
          <div className="flex items-center gap-2.5 animate-pulse">
            <div className="h-11 w-32 bg-slate-200 rounded-full" />
            <div className="h-11 w-36 bg-slate-200 rounded-full" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 space-y-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs space-y-4 animate-pulse"
              >
                <div className="h-6 w-44 bg-slate-200 rounded" />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="h-12 bg-slate-100 rounded-2xl" />
                  <div className="h-12 bg-slate-100 rounded-2xl" />
                </div>
                <div className="h-24 bg-slate-100 rounded-2xl" />
              </div>
            ))}
          </div>
          <div className="lg:col-span-4 bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-4 animate-pulse">
            <div className="h-6 w-36 bg-slate-200 rounded" />
            <div className="h-44 bg-slate-100 rounded-2xl" />
            <div className="h-12 bg-slate-200 rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 animate-fade-in">
      <Toast toast={toast} onClose={() => setToast(null)} />

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h2 className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight">
              Site{' '}
              <span className="font-italic-serif font-normal text-black text-3xl sm:text-4xl">
                Settings
              </span>
            </h2>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#C8F542] text-black shadow-2xs">
              Live Config
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium">
            Update your profile, hero copy, Upwork metrics, footer text, and social links in Firestore{' '}
            <code className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[11px] font-mono text-slate-800">
              siteSettings/main
            </code>
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={onViewLiveSite}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-800 hover:bg-slate-100 transition-colors shadow-2xs min-h-[44px]"
          >
            <span>View Live Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>

          <button
            type="submit"
            disabled={isSaving || isProcessingImage}
            className="inline-flex items-center gap-2.5 pl-5 pr-2.5 py-2 rounded-full bg-black hover:bg-slate-900 disabled:opacity-60 text-white text-xs font-bold transition-all shadow-md min-h-[44px] focus:outline-none focus:ring-2 focus:ring-[#C8F542]"
          >
            <span>{isSaving ? 'Saving Settings...' : 'Save Settings'}</span>
            <span className="w-7 h-7 rounded-full bg-[#C8F542] text-black flex items-center justify-center shrink-0">
              <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.25]" />
            </span>
          </button>
        </div>
      </div>

      {/* Two-Column Settings Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Main Form Column (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Section (b): Profile Picture (URL + File Upload + Square Crop Preview) */}
          <section className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs space-y-5">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-[#F4F4EE] text-black flex items-center justify-center shrink-0">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-950 tracking-tight">
                    Profile Picture
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    Displayed in your desktop navbar, mobile drawer, and brand preview
                  </p>
                </div>
              </div>
              {form.avatar !== DEFAULT_AVATAR && (
                <button
                  type="button"
                  onClick={() => {
                    updateField('avatar', DEFAULT_AVATAR);
                    setPreviewImgError(false);
                    setImageUploadError(null);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition-colors min-h-[36px]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Default</span>
                </button>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-5 items-start">
              {/* Live Square Crop Preview */}
              <div className="flex items-center gap-4 shrink-0">
                <div className="space-y-1.5 text-center">
                  <div className="w-24 h-24 rounded-2xl overflow-hidden border-2 border-slate-200 bg-[#F4F4EE] shadow-xs">
                    <img
                      src={previewAvatarSrc}
                      alt={form.name || 'Profile preview'}
                      onError={() => setPreviewImgError(true)}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Square Crop
                  </span>
                </div>

                <div className="space-y-1.5 text-center">
                  <div className="relative w-14 h-14 rounded-full overflow-hidden border-2 border-slate-200 bg-[#F4F4EE] shadow-xs mx-auto">
                    <img
                      src={previewAvatarSrc}
                      alt="Navbar avatar preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                    Navbar Pill
                  </span>
                </div>
              </div>

              {/* URL Input + Upload Control */}
              <div className="flex-1 w-full space-y-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                    Image URL (Primary)
                  </label>
                  <input
                    type="text"
                    value={form.avatar.startsWith('data:') ? '' : form.avatar}
                    onChange={(e) => {
                      setPreviewImgError(false);
                      setImageUploadError(null);
                      updateField('avatar', e.target.value);
                    }}
                    placeholder={
                      form.avatar.startsWith('data:')
                        ? 'Custom uploaded square photo active (paste URL here to replace)'
                        : 'https://images.unsplash.com/...'
                    }
                    className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-black focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarFileChange}
                    className="hidden"
                    id="avatar-upload-input"
                  />
                  <label
                    htmlFor="avatar-upload-input"
                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-slate-200 bg-[#F4F4EE] hover:bg-[#EAEAE2] text-xs font-bold text-slate-900 transition-colors cursor-pointer min-h-[44px] ${
                      isProcessingImage ? 'opacity-60 pointer-events-none' : ''
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {isProcessingImage
                        ? 'Cropping & Optimizing...'
                        : 'Upload Image File'}
                    </span>
                  </label>
                  <span className="text-[11px] text-slate-500 font-medium">
                    Auto-cropped to 400×400 JPEG (max 5 MB file)
                  </span>
                </div>

                {form.avatar.startsWith('data:') && (
                  <p className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>
                      Uploaded photo ready ({Math.round(form.avatar.length / 1024)} KB compressed Data URL)
                    </span>
                  </p>
                )}

                {imageUploadError && (
                  <p className="text-xs font-semibold text-red-600">{imageUploadError}</p>
                )}
              </div>
            </div>
          </section>

          {/* Section (a): Site Profile & Social Links */}
          <section className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs space-y-5">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div className="w-10 h-10 rounded-2xl bg-[#F4F4EE] text-black flex items-center justify-center shrink-0">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-950 tracking-tight">
                  Site Profile &amp; Social Links
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Core identity, About bio, direct contact info, and external profile URLs
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                  placeholder="Muhammad Bilal Rasheed"
                  className={`w-full px-4 py-2.5 rounded-2xl bg-slate-50 border text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-black focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px] ${
                    errors.name ? 'border-red-400' : 'border-slate-200'
                  }`}
                />
                {errors.name && (
                  <p className="text-xs font-semibold text-red-600 mt-1">{errors.name}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Title / Role *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => updateField('title', e.target.value)}
                  placeholder="Professional Web Designer & Developer"
                  className={`w-full px-4 py-2.5 rounded-2xl bg-slate-50 border text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-black focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px] ${
                    errors.title ? 'border-red-400' : 'border-slate-200'
                  }`}
                />
                {errors.title && (
                  <p className="text-xs font-semibold text-red-600 mt-1">{errors.title}</p>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                About Bio *
              </label>
              <textarea
                rows={3}
                value={form.bio}
                onChange={(e) => updateField('bio', e.target.value)}
                placeholder="Tell visitors who you are and what you deliver..."
                className={`w-full px-4 py-3 rounded-2xl bg-slate-50 border text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-black focus:ring-2 focus:ring-[#C8F542] transition-all resize-y ${
                  errors.bio ? 'border-red-400' : 'border-slate-200'
                }`}
              />
              {errors.bio && (
                <p className="text-xs font-semibold text-red-600 mt-1">{errors.bio}</p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Contact Email *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    value={form.contactEmail}
                    onChange={(e) => updateField('contactEmail', e.target.value)}
                    placeholder="micleofficials@gmail.com"
                    className={`w-full pl-10 pr-3.5 py-2.5 rounded-2xl bg-slate-50 border text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-black focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px] ${
                      errors.contactEmail ? 'border-red-400' : 'border-slate-200'
                    }`}
                  />
                </div>
                {errors.contactEmail && (
                  <p className="text-xs font-semibold text-red-600 mt-1">
                    {errors.contactEmail}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Phone
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="+971 / +92 (Optional)"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-black focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Location
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={form.location}
                    onChange={(e) => updateField('location', e.target.value)}
                    placeholder="Karachi & Dubai"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-black focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
                  />
                </div>
              </div>
            </div>

            {/* Social Links Editor */}
            <div className="pt-2 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5" />
                  <span>Social Links</span>
                </label>
                <button
                  type="button"
                  onClick={handleAddSocialLink}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-800 transition-colors min-h-[36px]"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Link</span>
                </button>
              </div>

              <div className="space-y-2.5">
                {form.socialLinks.map((link, index) => (
                  <div
                    key={index}
                    className="flex flex-col sm:flex-row gap-2.5 items-stretch sm:items-center"
                  >
                    <input
                      type="text"
                      value={link.platform}
                      onChange={(e) =>
                        handleSocialChange(index, 'platform', e.target.value)
                      }
                      placeholder="Platform (e.g. LinkedIn, Upwork)"
                      className="sm:w-44 px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-semibold text-slate-900 focus:outline-none focus:bg-white focus:border-black focus:ring-2 focus:ring-[#C8F542] min-h-[44px]"
                    />
                    <input
                      type="url"
                      value={link.url}
                      onChange={(e) =>
                        handleSocialChange(index, 'url', e.target.value)
                      }
                      placeholder="https://..."
                      className="flex-1 px-3.5 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-black focus:ring-2 focus:ring-[#C8F542] min-h-[44px]"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveSocialLink(index)}
                      className="p-2.5 rounded-xl text-red-500 hover:text-red-700 hover:bg-red-50 transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center self-end sm:self-auto"
                      aria-label={`Remove ${link.platform || 'social'} link`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Section (c): Hero Section */}
          <section className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs space-y-5">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div className="w-10 h-10 rounded-2xl bg-[#F4F4EE] text-black flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-950 tracking-tight">
                  Hero Section
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Above-the-fold headline, subtext, and current booking availability
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Hero Headline *
              </label>
              <input
                type="text"
                value={form.headline}
                onChange={(e) => updateField('headline', e.target.value)}
                placeholder="Your creative partner. From idea to launch."
                className={`w-full px-4 py-2.5 rounded-2xl bg-slate-50 border text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-black focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px] ${
                  errors.headline ? 'border-red-400' : 'border-slate-200'
                }`}
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Tip: Text after the first period renders on line 2 in Instrument Serif italic.
              </p>
              {errors.headline && (
                <p className="text-xs font-semibold text-red-600 mt-1">
                  {errors.headline}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Hero Subtext *
              </label>
              <textarea
                rows={2}
                value={form.tagline}
                onChange={(e) => updateField('tagline', e.target.value)}
                placeholder="I design, build, and animate digital experiences, working directly with you every step of the way."
                className={`w-full px-4 py-3 rounded-2xl bg-slate-50 border text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-black focus:ring-2 focus:ring-[#C8F542] transition-all resize-y ${
                  errors.tagline ? 'border-red-400' : 'border-slate-200'
                }`}
              />
              {errors.tagline && (
                <p className="text-xs font-semibold text-red-600 mt-1">
                  {errors.tagline}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Availability Status
              </label>
              <input
                type="text"
                value={form.availability}
                onChange={(e) => updateField('availability', e.target.value)}
                placeholder="Available for Q1/Q2 2026"
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-black focus:ring-2 focus:ring-[#C8F542] transition-all min-h-[44px]"
              />
            </div>
          </section>

          {/* Section (d): About Stats */}
          <section className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs space-y-5">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div className="w-10 h-10 rounded-2xl bg-[#F4F4EE] text-black flex items-center justify-center shrink-0">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-950 tracking-tight">
                  About Stats &amp; Proof Metrics
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Animated proof counters shown in Hero, About, and Footer badges
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Rating
                </label>
                <input
                  type="text"
                  value={form.rating}
                  onChange={(e) => updateField('rating', e.target.value)}
                  placeholder="5.0"
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 focus:outline-none focus:bg-white focus:border-black focus:ring-2 focus:ring-[#C8F542] min-h-[44px]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Reviews Count
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.reviews}
                  onChange={(e) => updateField('reviews', e.target.value)}
                  placeholder="190"
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 focus:outline-none focus:bg-white focus:border-black focus:ring-2 focus:ring-[#C8F542] min-h-[44px]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Jobs Completed
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.totalJobs}
                  onChange={(e) => {
                    const val = e.target.value;
                    updateField('totalJobs', val);
                    if (val.trim()) {
                      updateField('projectsCompleted', `${val.trim()}+`);
                    }
                  }}
                  placeholder="300"
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 focus:outline-none focus:bg-white focus:border-black focus:ring-2 focus:ring-[#C8F542] min-h-[44px]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Hero Badge Count
                </label>
                <input
                  type="text"
                  value={form.projectsCompleted}
                  onChange={(e) => updateField('projectsCompleted', e.target.value)}
                  placeholder="300+"
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 focus:outline-none focus:bg-white focus:border-black focus:ring-2 focus:ring-[#C8F542] min-h-[44px]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Hours Worked
                </label>
                <input
                  type="text"
                  value={form.hoursWorked}
                  onChange={(e) => updateField('hoursWorked', e.target.value)}
                  placeholder="8.8K"
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 focus:outline-none focus:bg-white focus:border-black focus:ring-2 focus:ring-[#C8F542] min-h-[44px]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                  Years Experience
                </label>
                <input
                  type="text"
                  value={form.yearsExperience}
                  onChange={(e) => updateField('yearsExperience', e.target.value)}
                  placeholder="10+"
                  className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 focus:outline-none focus:bg-white focus:border-black focus:ring-2 focus:ring-[#C8F542] min-h-[44px]"
                />
              </div>
            </div>

            <div className="max-w-xs">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Job Success Score
              </label>
              <input
                type="text"
                value={form.jobSuccess}
                onChange={(e) => updateField('jobSuccess', e.target.value)}
                placeholder="100%"
                className="w-full px-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-sm font-bold text-slate-900 focus:outline-none focus:bg-white focus:border-black focus:ring-2 focus:ring-[#C8F542] min-h-[44px]"
              />
            </div>
          </section>

          {/* Section (e): Footer Text */}
          <section className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xs space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div className="w-10 h-10 rounded-2xl bg-[#F4F4EE] text-black flex items-center justify-center shrink-0">
                <Sliders className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-black text-slate-950 tracking-tight">
                  Footer Summary &amp; Contact
                </h3>
                <p className="text-xs text-slate-500 font-medium">
                  Shown under your brand name in the black site footer
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                Footer Description Text
              </label>
              <textarea
                rows={2}
                value={form.footerText}
                onChange={(e) => updateField('footerText', e.target.value)}
                placeholder={DEFAULT_FOOTER_TEXT}
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:bg-white focus:border-black focus:ring-2 focus:ring-[#C8F542] transition-all resize-y"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs text-slate-500">
              <span>
                Primary contact email:{' '}
                <strong className="text-slate-900">{form.contactEmail || '—'}</strong>
              </span>
              <span className="text-[11px] font-medium text-slate-400">
                Merged cleanly into siteSettings/main
              </span>
            </div>
          </section>
        </div>

        {/* Right Sticky Live Preview Column (4 cols) */}
        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-base font-black text-slate-950 tracking-tight">
                Live Site Preview
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#C8F542] text-black">
                Instant Sync
              </span>
            </div>

            {/* Navbar Pill Preview */}
            <div className="rounded-2xl bg-[#F4F4EE] p-4 border border-slate-200/80 space-y-3">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Navbar Brand
              </span>
              <div className="inline-flex items-center gap-2.5 bg-white rounded-full pl-1.5 pr-4 py-1.5 border border-slate-200 shadow-2xs max-w-full">
                <div className="relative shrink-0">
                  <img
                    src={previewAvatarSrc}
                    alt={form.name}
                    className="w-8 h-8 rounded-full object-cover border border-slate-200"
                  />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-[#C8F542] border-2 border-white" />
                </div>
                <span className="text-xs font-extrabold text-slate-900 truncate">
                  {form.name || 'Your Name'}
                </span>
              </div>
            </div>

            {/* Hero Preview */}
            <div className="rounded-2xl bg-[#F4F4EE] p-4 border border-slate-200/80 space-y-2 text-center">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Hero Section
              </span>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-slate-200 text-[10px] font-bold text-slate-900">
                <span className="px-1.5 py-0.5 rounded-full bg-black text-white">
                  {form.projectsCompleted || '300+'}
                </span>
                <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                <span>{form.rating || '5.0'}</span>
              </div>
              <h4 className="text-xl font-black text-slate-950 leading-tight tracking-tight">
                <span className="block">{headlineLine1}</span>
                {headlineLine2 && (
                  <span className="block font-italic-serif font-normal text-2xl text-black mt-0.5">
                    {headlineLine2}
                  </span>
                )}
              </h4>
              <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                {form.tagline}
              </p>
            </div>

            {/* Footer & Stats Preview */}
            <div className="rounded-2xl bg-black text-white p-4 space-y-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                Footer &amp; Proof
              </span>
              <div className="text-sm font-black tracking-tight">
                {form.name || 'Muhammad Bilal Rasheed'}
                <span className="text-[#C8F542]">.</span>
              </div>
              <p className="text-[11px] text-slate-400 line-clamp-3 leading-relaxed">
                {form.footerText || DEFAULT_FOOTER_TEXT}
              </p>
              <div className="pt-1 flex flex-wrap gap-1.5 text-[10px] font-semibold">
                <span className="px-2.5 py-1 rounded-full bg-white/10 text-white">
                  {form.jobSuccess || '100%'} Job Success
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white/10 text-white">
                  {form.reviews || '190'} reviews
                </span>
                <span className="px-2.5 py-1 rounded-full bg-white/10 text-white">
                  {form.hoursWorked || '8.8K'} hrs
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSaving || isProcessingImage}
              className="w-full py-3.5 px-5 rounded-full bg-black hover:bg-slate-900 disabled:opacity-60 text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2 min-h-[44px] focus:outline-none focus:ring-2 focus:ring-[#C8F542]"
            >
              <span>{isSaving ? 'Saving Settings...' : 'Save Site Settings'}</span>
              <span className="w-6 h-6 rounded-full bg-[#C8F542] text-black flex items-center justify-center shrink-0">
                <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.25]" />
              </span>
            </button>
          </div>
        </aside>
      </div>
    </form>
  );
}
