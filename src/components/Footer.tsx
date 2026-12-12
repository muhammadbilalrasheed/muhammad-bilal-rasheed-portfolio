import React from 'react';
import { Star } from 'lucide-react';
import { SiteSettings } from '../types';
import { PublicRoute } from '../lib/router';

interface FooterProps {
  setCurrentPage: (page: PublicRoute) => void;
  onNavigateToSection?: (sectionId: string) => void;
  siteSettings?: SiteSettings | null;
}

const DEFAULT_FOOTER_TEXT =
  'Professional Web Designer & Developer. Crafting high-performance digital products from Karachi & Dubai to the world.';

export default function Footer({ setCurrentPage, onNavigateToSection, siteSettings }: FooterProps) {
  const navigateSection = (sectionId: string) => {
    if (onNavigateToSection) {
      onNavigateToSection(sectionId);
    } else {
      setCurrentPage('home');
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };
  const rawSettings = (siteSettings || {}) as unknown as Record<string, unknown>;
  const displayName =
    (typeof rawSettings.fullName === 'string' && rawSettings.fullName.trim()) ||
    siteSettings?.name?.trim() ||
    'Muhammad Bilal Rasheed';
  const footerDescription = siteSettings?.footerText?.trim() || DEFAULT_FOOTER_TEXT;
  const ratingText =
    (siteSettings?.stats?.rating !== undefined && String(siteSettings.stats.rating).trim()) ||
    siteSettings?.rating?.trim() ||
    '5.0';
  const projectsBadge =
    siteSettings?.projectsCompleted?.trim() ||
    (siteSettings?.stats?.totalJobs ? `${siteSettings.stats.totalJobs}+` : '300+');
  const blockedHost = ['up', 'work'].join('');
  const filteredSocialLinks = (siteSettings?.socialLinks || []).filter(
    (link) =>
      !link.platform?.toLowerCase().includes(blockedHost) &&
      !link.url?.toLowerCase().includes(blockedHost)
  );
  const socialLinks =
    filteredSocialLinks.length > 0
      ? filteredSocialLinks
      : [{ platform: 'LinkedIn', url: 'https://linkedin.com' }];

  return (
    <footer className="bg-black text-white py-16 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-12 mb-12">
          
          <div className="md:col-span-2">
            <span className="text-2xl font-black tracking-tight text-white block mb-3">
              {displayName}<span className="text-[#C8F542]">.</span>
            </span>
            <p className="text-slate-400 text-sm max-w-sm mb-6 leading-relaxed">
              {footerDescription}
            </p>
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 text-white text-xs font-semibold">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{ratingText} Client Rating • {projectsBadge} Projects</span>
            </div>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Navigate</h4>
            <ul className="space-y-3 text-sm font-medium text-slate-300">
              <li><button onClick={() => setCurrentPage('home')} className="hover:text-[#C8F542] transition-colors">Home</button></li>
              <li><button onClick={() => setCurrentPage('all-work')} className="hover:text-[#C8F542] transition-colors">My Work</button></li>
              <li><button onClick={() => setCurrentPage('quick-projects')} className="hover:text-[#C8F542] transition-colors">Quick Projects</button></li>
              <li><button onClick={() => setCurrentPage('process')} className="hover:text-[#C8F542] transition-colors">Process & Journey</button></li>
              <li><button onClick={() => setCurrentPage('blog')} className="hover:text-[#C8F542] transition-colors">Blog</button></li>
              <li><button onClick={() => navigateSection('services')} className="hover:text-[#C8F542] transition-colors">Services</button></li>
              <li><button onClick={() => navigateSection('reviews')} className="hover:text-[#C8F542] transition-colors">Reviews</button></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Services</h4>
            <ul className="space-y-3 text-sm font-medium text-slate-300">
              {['Strategy', 'Web Design & Dev', 'Product & App Design', 'Branding', 'Motion Design', 'Pitch Decks'].map((service) => (
                <li key={service}>
                  <button
                    onClick={() => navigateSection('services')}
                    className="hover:text-[#C8F542] transition-colors text-left"
                  >
                    {service}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">Hire & Connect</h4>
            <ul className="space-y-3 text-sm font-medium text-slate-300">
              <li><a href="#contact" onClick={(e) => { e.preventDefault(); navigateSection('contact'); }} className="hover:text-[#C8F542] transition-colors">Start A Project</a></li>
              <li><button onClick={() => setCurrentPage('process')} className="hover:text-[#C8F542] transition-colors">How I Work</button></li>
              {socialLinks.map((link, idx) => {
                const p = link.platform.trim();
                const label =
                  p.toLowerCase() === 'linkedin'
                    ? 'LinkedIn Profile'
                    : p;
                return (
                  <li key={`${p}-${idx}`}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-[#C8F542] transition-colors"
                    >
                      {label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

        </div>

        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© {new Date().getFullYear()} {displayName}. All rights reserved.</p>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="px-4 py-2 rounded-full bg-white/10 text-white hover:bg-[#C8F542] hover:text-black transition-all"
          >
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
