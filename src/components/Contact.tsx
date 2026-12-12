import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Sparkles, ArrowRight, Star, ExternalLink } from 'lucide-react';
import { SiteSettings } from '../types';
import { submitContactMessage } from '../lib/firestore';

const previewProjects = [
  { name: 'Lumin', category: 'Fintech SaaS', gradient: 'from-slate-900 via-zinc-800 to-slate-700' },
  { name: 'Again', category: 'E-commerce', gradient: 'from-emerald-700 via-teal-800 to-slate-900' },
  { name: 'Glowmode', category: 'Mobile App', gradient: 'from-stone-800 via-neutral-800 to-black' },
  { name: 'Ticketref', category: 'Web Platform', gradient: 'from-amber-700 via-orange-800 to-stone-900' },
  { name: 'Trikl', category: 'Branding & Web', gradient: 'from-zinc-900 via-slate-800 to-neutral-900' }
];

interface ContactProps {
  siteSettings?: SiteSettings | null;
}

export default function Contact({ siteSettings }: ContactProps) {
  const rawSettings = (siteSettings || {}) as unknown as Record<string, unknown>;
  const displayName =
    (typeof rawSettings.fullName === 'string' && rawSettings.fullName.trim()) ||
    siteSettings?.name?.trim() ||
    'Muhammad Bilal Rasheed';
  const ratingText = siteSettings?.rating?.trim() || '5.0';
  const projectsBadge = siteSettings?.projectsCompleted?.trim() || '300+';
  const upworkHref =
    siteSettings?.upworkUrl?.trim() ||
    siteSettings?.socialLinks?.find((s) => s.platform.toLowerCase() === 'upwork')?.url ||
    'https://upwork.com';
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    service: 'Web Design & Dev',
    budget: '$5k - $10k',
    message: ''
  });
  const [honeypot, setHoneypot] = useState('');
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setIsVisible(true);
      return;
    }

    const node = sectionRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Spam honeypot: if filled, silently pretend success without touching Firestore
    if (honeypot.trim()) {
      setFormLoading(true);
      setTimeout(() => {
        setFormLoading(false);
        setFormSubmitted(true);
      }, 350);
      return;
    }

    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedMessage = formData.message.trim();

    if (!trimmedName) {
      setFormError('Please enter your name.');
      return;
    }
    if (trimmedName.length > 100) {
      setFormError('Your name cannot exceed 100 characters.');
      return;
    }

    if (!trimmedEmail) {
      setFormError('Please enter your email address.');
      return;
    }
    if (trimmedEmail.length > 254) {
      setFormError('Email address cannot exceed 254 characters.');
      return;
    }
    const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }

    if (!trimmedMessage) {
      setFormError('Please enter your project details.');
      return;
    }
    if (trimmedMessage.length > 5000) {
      setFormError('Project details cannot exceed 5000 characters.');
      return;
    }

    setFormLoading(true);
    try {
      await submitContactMessage({
        name: trimmedName,
        email: trimmedEmail,
        service: formData.service,
        budget: formData.budget,
        message: trimmedMessage,
      });
      setFormSubmitted(true);
    } catch (err: unknown) {
      console.error('Failed to submit contact message:', err);
      const msg =
        (err as { message?: string })?.message ||
        'Could not send your inquiry right now. Please try again.';
      setFormError(msg);
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <section ref={sectionRef} id="contact" className="py-24 bg-[#EBEBE3] relative [background-image:radial-gradient(#d1d1c7_1px,transparent_1px)] [background-size:20px_20px]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div
          className={`bg-white rounded-3xl p-8 sm:p-14 border border-slate-200 shadow-2xl relative overflow-hidden transition-all duration-700 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          <div className="absolute top-0 right-0 w-96 h-96 bg-[#C8F542]/20 rounded-full blur-3xl pointer-events-none" />
          
          <div className="text-center max-w-2xl mx-auto mb-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black text-[#C8F542] text-xs font-bold mb-4">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{ratingText} Top Rated Plus</span>
            </div>
            
            <h2 className="text-4xl sm:text-6xl font-black text-slate-950 tracking-tight mb-3">
              Let's Start Your Project <span className="font-italic-serif text-black text-5xl sm:text-7xl font-normal">Today.</span>
            </h2>
            
            <p className="text-sm sm:text-base text-slate-600 mb-6 font-medium max-w-xl mx-auto">
              Send one message. Get a clear plan, a fixed price and first designs within 24 hours.
            </p>

            {/* Strip of 5 small project preview cards */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
              {previewProjects.map((item) => (
                <div
                  key={item.name}
                  className={`rounded-2xl bg-gradient-to-br ${item.gradient} p-3 text-left text-white shadow-sm border border-slate-200/30 flex flex-col justify-between h-20 hover:-translate-y-0.5 transition-transform`}
                >
                  <span className="text-[10px] font-semibold text-[#C8F542] uppercase tracking-wider truncate">
                    {item.category}
                  </span>
                  <span className="text-xs font-black tracking-tight truncate">
                    {item.name}
                  </span>
                </div>
              ))}
            </div>

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-black text-white text-xs font-bold shadow-md">
              <Sparkles className="w-3.5 h-3.5 text-[#C8F542]" />
              <span>{displayName.toUpperCase()} — PROJECTS is next. {projectsBadge} projects, First screens in 24h</span>
            </div>
          </div>

          {formSubmitted ? (
            <div className="p-8 rounded-2xl bg-emerald-50 border border-emerald-200 text-center animate-fadeIn py-16">
              <div className="w-16 h-16 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto mb-4 shadow-lg shadow-emerald-500/25">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Message Sent Successfully!</h3>
              <p className="text-slate-600 max-w-md mx-auto mb-6">
                Thank you for reaching out, {formData.name || 'there'}. {displayName} has received your project inquiry and will reply shortly at <span className="font-semibold text-slate-900">{formData.email}</span>.
              </p>
              <button
                onClick={() => {
                  setFormSubmitted(false);
                  setFormData({ name: '', email: '', service: 'Web Design & Dev', budget: '$5k - $10k', message: '' });
                  setHoneypot('');
                }}
                className="px-6 py-3 rounded-xl bg-black text-white font-semibold text-sm hover:bg-slate-900 transition-colors"
              >
                Send Another Message
              </button>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} noValidate className="space-y-6">
              {/* Spam Honeypot - hidden from real users */}
              <div
                className="absolute -left-[9999px] w-px h-px overflow-hidden opacity-0 pointer-events-none -z-10"
                aria-hidden="true"
              >
                <label htmlFor="contact_website_url_hp">Leave this field blank</label>
                <input
                  type="text"
                  id="contact_website_url_hp"
                  name="website_url_hp"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">Your Name *</label>
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={formData.name}
                    onChange={(e) => {
                      setFormData({ ...formData, name: e.target.value });
                      if (formError) setFormError(null);
                    }}
                    placeholder="e.g. Sarah Connor"
                    className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-black focus:bg-white transition-all text-sm font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">Email Address *</label>
                  <input
                    type="email"
                    required
                    maxLength={254}
                    value={formData.email}
                    onChange={(e) => {
                      setFormData({ ...formData, email: e.target.value });
                      if (formError) setFormError(null);
                    }}
                    placeholder="sarah@company.com"
                    className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-black focus:bg-white transition-all text-sm font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">Service Needed</label>
                  <select
                    value={formData.service}
                    onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                    className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-black focus:bg-white transition-all text-sm font-medium"
                  >
                    <option>Web Design & Dev</option>
                    <option>Product & App Design</option>
                    <option>Motion Design</option>
                    <option>Branding</option>
                    <option>Design Systems</option>
                    <option>Pitch Decks</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">Estimated Budget</label>
                  <select
                    value={formData.budget}
                    onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                    className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-black focus:bg-white transition-all text-sm font-medium"
                  >
                    <option>$3k - $5k</option>
                    <option>$5k - $10k</option>
                    <option>$10k - $25k</option>
                    <option>$25k+</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">Project Details *</label>
                <textarea
                  required
                  rows={4}
                  maxLength={5000}
                  value={formData.message}
                  onChange={(e) => {
                    setFormData({ ...formData, message: e.target.value });
                    if (formError) setFormError(null);
                  }}
                  placeholder="Tell me about your product vision, goals, and desired launch date..."
                  className="w-full px-4 py-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 focus:outline-none focus:border-black focus:bg-white transition-all text-sm font-medium resize-none"
                />
              </div>

              {formError && (
                <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-700">
                  {formError}
                </div>
              )}

              <button
                type="submit"
                disabled={formLoading}
                className="w-full py-4 rounded-2xl bg-black hover:bg-slate-900 text-white font-bold text-base transition-all shadow-xl flex items-center justify-center gap-3"
              >
                {formLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    Sending Inquiry...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <span>Send Project Inquiry</span>
                    <div className="w-6 h-6 rounded-full bg-[#C8F542] text-black flex items-center justify-center">
                      <ArrowRight className="w-3.5 h-3.5 font-bold" />
                    </div>
                  </span>
                )}
              </button>
            </form>
          )}

          <div className="mt-8 text-center">
            <a
              href={upworkHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-xs font-bold text-black hover:underline"
            >
              <span>Start a project on Upwork</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

        </div>

      </div>
    </section>
  );
}
