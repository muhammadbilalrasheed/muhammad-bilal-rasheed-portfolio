import React, { useEffect, useRef, useState } from 'react';
import { Smile, ChevronUp, ChevronDown } from 'lucide-react';
import { faqsData } from '../data/projects';
import { getFaqs } from '../lib/firestore';
import { Faq } from '../types';

export default function FAQ() {
  const [faqs, setFaqs] = useState<Faq[]>(faqsData);
  const [loading, setLoading] = useState(true);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let isMounted = true;
    getFaqs()
      .then((items) => {
        if (!isMounted) return;
        if (items && items.length > 0) {
          setFaqs(items.filter((f) => (f.status || 'published') !== 'draft'));
        } else {
          setFaqs(faqsData);
        }
      })
      .catch((err) => {
        console.warn('Error fetching faqs from Firestore, falling back to static:', err);
        if (isMounted) setFaqs(faqsData);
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

  return (
    <section ref={sectionRef} id="faq" className="py-24 bg-white border-b border-slate-200/60">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div
          className={`text-center mb-16 transition-all duration-700 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-900 text-xs font-semibold mb-4 border border-slate-200">
            <Smile className="w-3.5 h-3.5 text-black" />
            <span>Support & FAQ</span>
          </div>
          <h2 className="text-4xl sm:text-6xl font-black text-slate-950 tracking-tight mb-4">
            Questions, Answered.
          </h2>
          <p className="text-slate-600 text-lg">
            Everything you need to know about working with Muhammad Bilal Rasheed.
          </p>
        </div>

        {loading && faqs.length === 0 ? (
          <div className="space-y-4 animate-pulse">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-20 bg-slate-100 rounded-2xl border border-slate-200" />
            ))}
          </div>
        ) : (
          <div
            className={`space-y-4 transition-all duration-700 delay-150 ease-out ${
              isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
            }`}
          >
            {faqs.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              const question = faq.q || faq.question;
              const answer = faq.a || faq.answer;
              return (
                <div
                  key={faq.id || idx}
                  className="rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden transition-all"
                >
                  <button
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full p-6 text-left flex items-center justify-between gap-4 font-bold text-slate-900 hover:text-black transition-colors"
                  >
                    <span className="text-base sm:text-lg flex items-center gap-3">
                      <span className="text-xs font-black text-black">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{question}</span>
                    </span>
                    <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center shrink-0">
                      {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-6 text-sm sm:text-base text-slate-600 leading-relaxed border-t border-slate-200/60 pt-4 animate-fadeIn">
                      {answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

      </div>
    </section>
  );
}
