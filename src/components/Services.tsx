import React, { useEffect, useRef, useState } from 'react';
import { Layers, ArrowRight, Check } from 'lucide-react';
import { servicesTabs } from '../data/projects';
import { getServices } from '../lib/firestore';
import { Service } from '../types';

export default function Services() {
  const [services, setServices] = useState<Service[]>(servicesTabs);
  const [loading, setLoading] = useState(true);
  const [activeServiceTab, setActiveServiceTab] = useState(0);
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let isMounted = true;
    getServices()
      .then((items) => {
        if (!isMounted) return;
        if (items && items.length > 0) {
          setServices(items.filter((s) => (s.status || 'published') !== 'draft'));
        } else {
          setServices(servicesTabs);
        }
      })
      .catch((err) => {
        console.warn('Error fetching services from Firestore, falling back to static:', err);
        if (isMounted) setServices(servicesTabs);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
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

  const safeActiveIndex = activeServiceTab < services.length ? activeServiceTab : 0;
  const currentService = services[safeActiveIndex] || services[0] || servicesTabs[0];

  return (
    <section ref={sectionRef} id="services" className="py-24 bg-white border-b border-slate-200/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div
          className={`text-center max-w-3xl mx-auto mb-16 transition-all duration-700 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-900 text-xs font-semibold mb-4 border border-slate-200">
            <Layers className="w-3.5 h-3.5 text-black" />
            <span>Design, Build & <span className="font-italic-serif text-lg font-normal">Motion</span></span>
          </div>
          <h2 className="text-4xl sm:text-6xl font-black text-slate-950 tracking-tight mb-4">
            Design, Build <span className="font-italic-serif font-normal text-slate-950">& Motion</span>
          </h2>
          <p className="text-lg text-slate-600">
            Click through the service pillars below to explore exact deliverables.
          </p>
        </div>

        {loading && services.length === 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-pulse">
            <div className="lg:col-span-5 flex flex-col gap-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-20 bg-slate-100 rounded-2xl border border-slate-200" />
              ))}
            </div>
            <div className="lg:col-span-7 bg-slate-50 rounded-3xl p-8 sm:p-12 border border-slate-200 h-96" />
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 lg:grid-cols-12 gap-8 items-start transition-all duration-700 delay-150 ease-out ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
            }`}
          >
            
            <div className="lg:col-span-5 flex flex-col gap-3">
              {services.map((tab, idx) => (
                <button
                  key={tab.id || `${tab.title}-${idx}`}
                  onClick={() => setActiveServiceTab(idx)}
                  className={`p-5 rounded-2xl text-left transition-all flex items-center justify-between border ${
                    safeActiveIndex === idx
                      ? 'bg-black text-white border-black shadow-xl translate-x-2'
                      : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <div>
                    <span className="text-xs font-bold opacity-60 block mb-1">
                      {String(idx + 1).padStart(2, '0')} Pillar
                    </span>
                    <h4 className="text-lg font-bold">{tab.title}</h4>
                  </div>
                  <ArrowRight className={`w-5 h-5 ${safeActiveIndex === idx ? 'text-[#C8F542]' : 'text-slate-400'}`} />
                </button>
              ))}
            </div>

            <div className="lg:col-span-7 bg-slate-50 rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-xl">
              <span className="text-xs font-bold uppercase tracking-widest text-black block mb-2">Service Details</span>
              <h3 className="text-3xl font-black text-slate-950 mb-3">{currentService.title}</h3>
              <p className="text-lg font-medium text-slate-700 mb-6">{currentService.subtitle}</p>
              <p className="text-slate-600 leading-relaxed mb-8">{currentService.desc || currentService.description}</p>

              <div className="bg-white rounded-2xl p-6 border border-slate-200 mb-8">
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">What You Get:</h4>
                <ul className="space-y-3">
                  {(currentService.whatYouGet || []).map((item, i) => (
                    <li key={i} className="flex items-start gap-3 text-sm font-semibold text-slate-800">
                      <Check className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <a
                href={currentService.link || '#contact'}
                className="inline-flex items-center gap-3 px-6 py-3.5 rounded-xl bg-black text-white font-bold text-sm hover:bg-slate-900 transition-all shadow-md"
              >
                <span>Explore This Service</span>
                <ArrowRight className="w-4 h-4 text-[#C8F542]" />
              </a>
            </div>

          </div>
        )}

      </div>
    </section>
  );
}
