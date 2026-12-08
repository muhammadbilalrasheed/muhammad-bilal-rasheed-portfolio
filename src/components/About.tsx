import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Star } from 'lucide-react';
import { getSiteSettings } from '../lib/firestore';

interface StatCounts {
  jobSuccess: number;
  rating: number;
  reviews: number;
  jobs: number;
  hours: number;
}

const TARGET_COUNTS: StatCounts = {
  jobSuccess: 100,
  rating: 5.0,
  reviews: 190,
  jobs: 300,
  hours: 8.8,
};

export default function About() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [targetCounts, setTargetCounts] = useState<StatCounts>(TARGET_COUNTS);
  const [counts, setCounts] = useState<StatCounts>({
    jobSuccess: 0,
    rating: 0,
    reviews: 0,
    jobs: 0,
    hours: 0,
  });

  useEffect(() => {
    let isMounted = true;
    getSiteSettings()
      .then((settings) => {
        if (!isMounted || !settings?.stats) return;
        const s = settings.stats;
        const parsedJobSuccess = typeof s.jobSuccess === 'number' ? s.jobSuccess : parseFloat(String(s.jobSuccess)) || TARGET_COUNTS.jobSuccess;
        const parsedRating = typeof s.rating === 'number' ? s.rating : parseFloat(String(s.rating)) || TARGET_COUNTS.rating;
        const parsedReviews = typeof s.reviews === 'number' ? s.reviews : parseInt(String(s.reviews), 10) || TARGET_COUNTS.reviews;
        const parsedJobs = typeof s.totalJobs === 'number' ? s.totalJobs : parseInt(String(s.totalJobs || s.jobs), 10) || TARGET_COUNTS.jobs;
        const parsedHours = typeof s.hoursWorked === 'number' ? s.hoursWorked : parseFloat(String(s.hoursWorked || s.hours)) || TARGET_COUNTS.hours;

        setTargetCounts({
          jobSuccess: parsedJobSuccess,
          rating: parsedRating,
          reviews: parsedReviews,
          jobs: parsedJobs,
          hours: parsedHours,
        });
      })
      .catch((err) => {
        console.warn('Error fetching siteSettings stats from Firestore, falling back to static:', err);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setIsVisible(true);
      setCounts(targetCounts);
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
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setCounts(targetCounts);
      return;
    }

    let rafId = 0;
    const duration = 1400;
    const startTime = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);

      setCounts({
        jobSuccess: Math.round(targetCounts.jobSuccess * eased),
        rating: Number((targetCounts.rating * eased).toFixed(1)),
        reviews: Math.round(targetCounts.reviews * eased),
        jobs: Math.round(targetCounts.jobs * eased),
        hours: Number((targetCounts.hours * eased).toFixed(1)),
      });

      if (progress < 1) {
        rafId = requestAnimationFrame(animate);
      } else {
        setCounts(targetCounts);
      }
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [isVisible, targetCounts]);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="py-20 lg:py-24 bg-[#F9F9F5] border-b border-slate-200/60"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Heading + Bio */}
        <div
          className={`transition-all duration-700 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-950 tracking-tight mb-5">
            About <span className="font-italic-serif font-normal text-slate-950">Me</span>
          </h2>

          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto mb-6">
            I’m <strong className="font-bold text-slate-950">Muhammad Bilal Rasheed</strong>, a web
            designer and developer partnering directly with founders and product teams. Over the
            past 10+ years, I’ve delivered 300+ websites, apps, and SaaS products that users love.
          </p>

          {/* FEATURED IN pill + logo icons + black role pill */}
          <div className="inline-flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 px-4 py-2 rounded-full bg-white border border-slate-200/90 shadow-xs mb-10">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 pl-1">
              FEATURED IN
            </span>

            <div className="flex -space-x-1.5 items-center" aria-hidden="true">
              {/* Canva */}
              <span className="w-6 h-6 rounded-full bg-gradient-to-br from-cyan-400 to-indigo-500 border-2 border-white flex items-center justify-center text-white shadow-xs">
                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 3a9 9 0 1 0 6.36 15.36l-2.12-2.12A6 6 0 1 1 16.24 7.76l2.12-2.12A8.96 8.96 0 0 0 12 3Z" />
                </svg>
              </span>
              {/* TechBaithak */}
              <span className="w-6 h-6 rounded-full bg-slate-900 border-2 border-white flex items-center justify-center text-white shadow-xs">
                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <circle cx="12" cy="12" r="7" />
                  <path d="M12 8v8M8 12h8" />
                </svg>
              </span>
              {/* Config */}
              <span className="w-6 h-6 rounded-full bg-emerald-600 border-2 border-white flex items-center justify-center text-white shadow-xs">
                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                  <rect x="6" y="6" width="5" height="5" rx="1" />
                  <rect x="13" y="6" width="5" height="5" rx="2.5" />
                  <rect x="6" y="13" width="5" height="5" rx="2.5" />
                  <rect x="13" y="13" width="5" height="5" rx="1" />
                </svg>
              </span>
              {/* Figma */}
              <span className="w-6 h-6 rounded-full bg-zinc-900 border-2 border-white flex items-center justify-center shadow-xs">
                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none">
                  <circle cx="14.5" cy="12" r="2.5" fill="#1ABCFE" />
                  <path d="M9.5 4.5H12v5H9.5a2.5 2.5 0 0 1 0-5Z" fill="#F24E1E" />
                  <path d="M12 4.5h2.5a2.5 2.5 0 0 1 0 5H12v-5Z" fill="#FF7262" />
                  <path d="M9.5 9.5H12v5H9.5a2.5 2.5 0 0 1 0-5Z" fill="#A259FF" />
                  <path d="M9.5 14.5H12V17a2.5 2.5 0 1 1-2.5-2.5Z" fill="#0ACF83" />
                </svg>
              </span>
              {/* Connected Pakistan */}
              <span className="w-6 h-6 rounded-full bg-teal-600 border-2 border-white flex items-center justify-center text-white shadow-xs">
                <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <circle cx="12" cy="12" r="7" />
                  <path d="M5 12h14M12 5a10 10 0 0 1 0 14" />
                </svg>
              </span>
            </div>

            <span className="px-3.5 py-1.5 rounded-full bg-black text-white text-[11px] sm:text-xs font-semibold whitespace-nowrap">
              Web Designer · Developer · Creative Partner
            </span>
          </div>
        </div>

        {/* 4 Stat Cards in One Row */}
        <div
          className={`grid grid-cols-2 lg:grid-cols-4 gap-4 mb-12 transition-all duration-700 delay-150 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          {/* Card 1: Black 100% Job Success */}
          <div className="p-6 rounded-2xl bg-black text-white shadow-md text-left flex flex-col justify-between min-h-[168px]">
            <div>
              <div className="text-3xl sm:text-4xl font-black tracking-tight mb-1 tabular-nums">
                {counts.jobSuccess}%
              </div>
              <div className="text-xs font-semibold text-white/90">Job Success</div>
            </div>
            <div className="mt-4">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 border border-white/15 text-[11px] font-bold text-white mb-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#C8F542] shrink-0" />
                <span>Top Rated Plus</span>
              </div>
              <div className="text-[11px] text-white/60">Job Success Score on Upwork</div>
            </div>
          </div>

          {/* Card 2: 5.0 Client Rating */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs text-left flex flex-col justify-between min-h-[168px]">
            <div>
              <div className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight mb-1 tabular-nums">
                {counts.rating.toFixed(1)}
              </div>
              <div className="text-xs font-semibold text-slate-600">Client Rating</div>
            </div>
            <div className="mt-4">
              <div className="flex items-center gap-0.5 text-amber-400 mb-1.5">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <div className="text-[11px] font-medium text-slate-500 tabular-nums">
                {counts.reviews} reviews
              </div>
            </div>
          </div>

          {/* Card 3: 300 Total Jobs */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs text-left flex flex-col justify-between min-h-[168px]">
            <div>
              <div className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight mb-1 tabular-nums">
                {counts.jobs}
              </div>
              <div className="text-xs font-semibold text-slate-600">Total Jobs</div>
            </div>
            <div className="mt-4">
              <div className="text-[11px] font-medium text-slate-500">Completed</div>
            </div>
          </div>

          {/* Card 4: 8.8K Hours Worked */}
          <div className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs text-left flex flex-col justify-between min-h-[168px]">
            <div>
              <div className="text-3xl sm:text-4xl font-black text-slate-950 tracking-tight mb-1 tabular-nums">
                {counts.hours.toFixed(1)}K
              </div>
              <div className="text-xs font-semibold text-slate-600">Hours Worked</div>
            </div>
            <div className="mt-4">
              <div className="text-[11px] font-medium text-slate-500">On Upwork</div>
            </div>
          </div>
        </div>

        {/* Logos Row with Icons */}
        <div
          className={`flex flex-wrap items-center justify-center gap-x-8 gap-y-4 pt-2 transition-all duration-700 delay-300 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div className="flex items-center gap-2 text-slate-700 font-semibold text-sm">
            <span className="w-5 h-5 rounded-full bg-gradient-to-br from-cyan-400 to-indigo-500 flex items-center justify-center text-white shrink-0">
              <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 3a9 9 0 1 0 6.36 15.36l-2.12-2.12A6 6 0 1 1 16.24 7.76l2.12-2.12A8.96 8.96 0 0 0 12 3Z" />
              </svg>
            </span>
            <span>Canva World Tour</span>
          </div>

          <div className="flex items-center gap-2 text-slate-500 font-semibold text-sm">
            <span className="w-5 h-5 rounded-full bg-slate-200/80 text-slate-700 flex items-center justify-center shrink-0">
              <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                <circle cx="12" cy="12" r="7" />
                <path d="M12 8v8M8 12h8" />
              </svg>
            </span>
            <span>TechBaithak</span>
          </div>

          <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
            <span className="w-5 h-5 rounded-md bg-black text-white flex items-center justify-center shrink-0">
              <svg className="w-3 h-3" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="6" width="5" height="5" rx="1" />
                <rect x="13" y="6" width="5" height="5" rx="2.5" />
                <rect x="6" y="13" width="5" height="5" rx="2.5" />
                <rect x="13" y="13" width="5" height="5" rx="1" />
              </svg>
            </span>
            <span>Config 2026</span>
          </div>

          <div className="flex items-center gap-2 text-slate-600 font-semibold text-sm">
            <span className="w-5 h-5 rounded-md bg-white border border-slate-200 flex items-center justify-center shrink-0">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
                <circle cx="14.5" cy="12" r="2.5" fill="#1ABCFE" />
                <path d="M9.5 4.5H12v5H9.5a2.5 2.5 0 0 1 0-5Z" fill="#F24E1E" />
                <path d="M12 4.5h2.5a2.5 2.5 0 0 1 0 5H12v-5Z" fill="#FF7262" />
                <path d="M9.5 9.5H12v5H9.5a2.5 2.5 0 0 1 0-5Z" fill="#A259FF" />
                <path d="M9.5 14.5H12V17a2.5 2.5 0 1 1-2.5-2.5Z" fill="#0ACF83" />
              </svg>
            </span>
            <span>Figma</span>
          </div>

          <div className="flex items-center gap-2 text-slate-800 font-semibold text-sm">
            <span className="w-5 h-5 rounded-full bg-teal-600 text-white flex items-center justify-center shrink-0">
              <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
                <circle cx="12" cy="12" r="7" />
                <path d="M5 12h14M12 5a10 10 0 0 1 0 14" />
              </svg>
            </span>
            <span>Connected Pakistan</span>
          </div>
        </div>
      </div>
    </section>
  );
}
