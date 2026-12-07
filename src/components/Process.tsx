import React, { useEffect, useRef, useState } from 'react';
import { Compass, CheckCircle2, ArrowRight, Star, Sparkles } from 'lucide-react';

interface ProcessProps {
  setCurrentPage: (page: 'home' | 'all-work' | 'quick-projects' | 'process' | 'project-detail') => void;
}

export default function Process({ setCurrentPage }: ProcessProps) {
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

  const steps = [
    {
      num: '01',
      title: 'Plan & Scope',
      desc: 'Discovery call, fixed-price proposal, and clear milestone roadmap within 24 hours.',
      bullets: ['Fixed scope & price, no surprises', 'Clear timeline & milestones']
    },
    {
      num: '02',
      title: 'Design, Build & Animate',
      desc: 'Wireframes, Figma UI artboards, production React/Next.js code, and Framer motion.',
      bullets: ['Figma designs & production code', 'Motion & animations included']
    },
    {
      num: '03',
      title: 'Launch & Grow',
      desc: 'Rigorous QA testing, domain deployment, and ongoing retainer growth support.',
      bullets: ['Full QA & deployment', 'Ongoing growth support']
    }
  ];

  return (
    <section ref={sectionRef} className="py-24 bg-white border-b border-slate-200/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div
          className={`text-center max-w-3xl mx-auto mb-16 transition-all duration-700 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-900 text-xs font-semibold mb-4 border border-slate-200">
            <Compass className="w-3.5 h-3.5 text-black" />
            <span>Workflow & Milestones</span>
          </div>
          <h2 className="text-4xl sm:text-6xl font-black text-slate-950 tracking-tight mb-4">
            Your Complete Creative <span className="font-italic-serif font-normal text-slate-950">Partner</span>
          </h2>
          <p className="text-lg text-slate-600">
            A transparent 3-step pillar breakdown designed for velocity and precision.
          </p>
        </div>

        <div
          className={`grid grid-cols-1 md:grid-cols-3 gap-8 mb-12 transition-all duration-700 delay-150 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          {steps.map((step) => (
            <div key={step.num} className="p-8 rounded-3xl bg-slate-50 border border-slate-200 shadow-sm flex flex-col justify-between hover:border-black transition-all group">
              <div>
                <span className="text-4xl font-black text-slate-300 group-hover:text-black transition-colors block mb-4">{step.num}</span>
                <h3 className="text-2xl font-bold text-slate-950 mb-3">{step.title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed mb-6">{step.desc}</p>
                
                <ul className="space-y-2 mb-6">
                  {step.bullets.map((b, i) => (
                    <li key={i} className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-6 border-t border-slate-200 flex items-center gap-2 text-xs font-bold text-slate-900">
                <span>Milestone Verified</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              </div>
            </div>
          ))}
        </div>

        {/* Two Buttons + Top Rated Plus Badge */}
        <div
          className={`flex flex-col items-center justify-center gap-6 mb-12 transition-all duration-700 delay-300 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-50 text-amber-900 text-xs font-bold border border-amber-200 shadow-sm">
            <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
            <span>5.0 Top Rated Plus on Upwork</span>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto">
            <a
              href="#contact"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-black text-white font-bold text-base hover:bg-slate-900 transition-all shadow-lg flex items-center justify-center gap-3"
            >
              <span>Start Your Project</span>
              <ArrowRight className="w-5 h-5 text-[#C8F542]" />
            </a>
            <button
              onClick={() => setCurrentPage('all-work')}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white text-slate-900 border border-slate-200 font-bold text-base hover:bg-slate-100 transition-all shadow-sm flex items-center justify-center gap-2"
            >
              <span>See My Work</span>
              <Sparkles className="w-4 h-4 text-black" />
            </button>
          </div>
        </div>

        <div
          className={`text-center transition-all duration-700 delay-300 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <button
            onClick={() => setCurrentPage('process')}
            className="px-8 py-4 rounded-2xl bg-slate-900 text-white font-bold text-base hover:bg-black transition-all shadow-md inline-flex items-center gap-3"
          >
            <span>View Full 7-Step Journey & Pricing</span>
            <ArrowRight className="w-5 h-5 text-[#C8F542]" />
          </button>
        </div>

      </div>
    </section>
  );
}
