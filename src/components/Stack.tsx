import React, { useEffect, useRef, useState } from 'react';
import { Cpu, ArrowRight } from 'lucide-react';

const designAndMotionTools = [
  'Figma',
  'Photoshop',
  'Illustrator',
  'After Effects',
  'Webflow',
  'Framer',
  'Midjourney',
  'InVision',
  'Miro'
];

const buildAndShipTools = [
  'WordPress',
  'React',
  'Next.js',
  'Tailwind CSS',
  'Claude',
  'ChatGPT',
  'Gemini'
];

export default function Stack() {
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

  return (
    <section ref={sectionRef} className="py-20 bg-slate-50 border-b border-slate-200/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        
        <div
          className={`transition-all duration-700 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white text-slate-900 text-xs font-semibold mb-4 border border-slate-200">
            <Cpu className="w-3.5 h-3.5 text-black" />
            <span>Tooling & Capabilities</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-slate-950 tracking-tight mb-4">
            The Stack Behind Every Launch
          </h2>
          <p className="text-slate-600 max-w-2xl mx-auto mb-12 text-base">
            Industry-standard design tools and robust engineering frameworks for high-performance delivery.
          </p>
        </div>

        <div
          className={`max-w-4xl mx-auto space-y-10 transition-all duration-700 delay-150 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-500 mb-4">
              DESIGN &amp; MOTION
            </h3>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {designAndMotionTools.map((tool) => (
                <div
                  key={tool}
                  className="px-5 py-3 rounded-2xl bg-white border border-slate-200 shadow-xs text-sm font-bold text-slate-900 hover:border-black hover:scale-105 transition-all"
                >
                  {tool}
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-slate-500 mb-4">
              BUILD &amp; SHIP
            </h3>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {buildAndShipTools.map((tool) => (
                <div
                  key={tool}
                  className="px-5 py-3 rounded-2xl bg-white border border-slate-200 shadow-xs text-sm font-bold text-slate-900 hover:border-black hover:scale-105 transition-all"
                >
                  {tool}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div
          className={`mt-12 transition-all duration-700 delay-300 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <a
            href="#contact"
            className="inline-flex items-center gap-3 px-6 py-3.5 rounded-full bg-black text-white font-bold text-sm hover:bg-slate-900 transition-all shadow-md group"
          >
            <span>Start A Project</span>
            <span className="w-6 h-6 rounded-full bg-[#C8F542] text-black flex items-center justify-center group-hover:rotate-45 transition-transform">
              <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </a>
        </div>

      </div>
    </section>
  );
}
