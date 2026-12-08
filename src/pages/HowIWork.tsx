import React, { useEffect, useState } from 'react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { processJourneySteps, servicesTabs } from '../data/projects';
import { getServices } from '../lib/firestore';
import { Service } from '../types';

interface HowIWorkProps {
  setCurrentPage: (page: 'home' | 'all-work' | 'quick-projects' | 'process' | 'project-detail') => void;
}

export default function HowIWork({ setCurrentPage }: HowIWorkProps) {
  const [services, setServices] = useState<Service[]>(servicesTabs);

  useEffect(() => {
    let isMounted = true;
    getServices()
      .then((items) => {
        if (!isMounted) return;
        if (items && items.length > 0) {
          setServices(items);
        } else {
          setServices(servicesTabs);
        }
      })
      .catch((err) => {
        console.warn('Error fetching services from Firestore in HowIWork, falling back to static:', err);
        if (isMounted) setServices(servicesTabs);
      });
    return () => {
      isMounted = false;
    };
  }, []);
  return (
    <main className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-12">
        <button
          onClick={() => setCurrentPage('home')}
          className="text-xs font-bold text-black hover:underline mb-4 inline-flex items-center gap-1.5"
        >
          ← Back to Home
        </button>
        <h1 className="text-4xl sm:text-7xl font-black text-slate-950 tracking-tight mb-4">
          How I <span className="font-italic-serif text-black">Work</span> & Process
        </h1>
        <p className="text-lg text-slate-600 max-w-3xl">
          A detailed 7-step collaborative journey designed to take you from initial brief to successful launch with zero friction.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start mb-24">
        
        <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-2 bg-white p-6 rounded-3xl border border-slate-200 shadow-lg">
          <span className="text-xs font-black uppercase tracking-widest text-slate-400 block mb-4">Your Journey (7 Steps)</span>
          {processJourneySteps.map((s) => (
            <a
              key={s.num}
              href={`#step-${s.num}`}
              className="flex items-center gap-3 p-3 rounded-2xl hover:bg-slate-50 text-slate-800 font-bold text-sm transition-colors group"
            >
              <span className="w-8 h-8 rounded-full bg-slate-100 text-black flex items-center justify-center text-xs group-hover:bg-black group-hover:text-[#C8F542] transition-colors">{s.num}</span>
              <span>{s.title}</span>
            </a>
          ))}
        </div>

        <div className="lg:col-span-8 space-y-12">
          {processJourneySteps.map((step) => (
            <div
              key={step.num}
              id={`step-${step.num}`}
              className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-xl relative overflow-hidden"
            >
              <div className="absolute top-6 right-8 text-7xl font-black text-slate-100 -z-0">
                {step.num}
              </div>

              <div className="relative z-10">
                <span className="text-xs font-bold uppercase tracking-wider text-black block mb-1">Step {step.num} of 07</span>
                <h3 className="text-3xl font-black text-slate-950 mb-2">{step.title}</h3>
                <p className="text-sm font-semibold text-slate-500 mb-6">{step.subtitle}</p>
                <p className="text-slate-600 text-base leading-relaxed mb-6">{step.desc}</p>

                {step.num === '02' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                    <div className="p-5 rounded-2xl bg-black text-white shadow-md">
                      <h4 className="text-base font-bold mb-1 text-[#C8F542]">Fixed Price Model</h4>
                      <p className="text-xs text-slate-300">Predictable milestone budgeting with zero hidden fees and guaranteed deliverables.</p>
                    </div>
                    <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-900 shadow-xs">
                      <h4 className="text-base font-bold mb-1">Hourly Rate Model</h4>
                      <p className="text-xs text-slate-600">Flexible continuous retainer hours for ongoing feature development and support.</p>
                    </div>
                  </div>
                )}

                {(step.num === '03' || step.num === '04') && (
                  <div className="mb-8">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block mb-2">Core Tools Used in This Step:</span>
                    <div className="flex flex-wrap gap-2">
                      {step.num === '03' ? (
                        <>
                          <span className="px-3 py-1 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold">Figma</span>
                          <span className="px-3 py-1 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold">Photoshop</span>
                          <span className="px-3 py-1 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold">Illustrator</span>
                        </>
                      ) : (
                        <>
                          <span className="px-3 py-1 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold">React</span>
                          <span className="px-3 py-1 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold">Next.js</span>
                          <span className="px-3 py-1 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold">Tailwind CSS</span>
                          <span className="px-3 py-1 rounded-xl bg-slate-100 text-slate-800 text-xs font-bold">TypeScript</span>
                        </>
                      )}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-slate-100">
                  <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-600 mb-3 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>What Happens</span>
                    </h4>
                    <ul className="space-y-2">
                      {step.happens.map((h, i) => (
                        <li key={i} className="text-xs font-semibold text-slate-700 flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-slate-100/70 p-6 rounded-2xl border border-slate-200">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-black mb-3 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-black" />
                      <span>Your Part</span>
                    </h4>
                    <p className="text-xs font-semibold text-slate-700 leading-relaxed">
                      {step.part}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>

      <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-xl mb-16">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-black block mb-2">Complete Capabilities</span>
          <h2 className="text-3xl font-black text-slate-950">Everything Under One Roof</h2>
          <p className="text-slate-600 text-sm mt-2">Zero handoff friction between design and code.</p>
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mb-10 text-center">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <div className="text-2xl font-black text-slate-950">300+</div>
            <div className="text-xs text-slate-500">Completed Projects</div>
          </div>
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <div className="text-2xl font-black text-slate-950">200+</div>
            <div className="text-xs text-slate-500">Happy Clients</div>
          </div>
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <div className="text-2xl font-black text-slate-950">100%</div>
            <div className="text-xs text-slate-500">Job Success</div>
          </div>
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
            <div className="text-2xl font-black text-slate-950">5.0 ★</div>
            <div className="text-xs text-slate-500">Average Rating</div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {services.slice(0, 6).map((svc, i) => (
            <div key={i} className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
              <h4 className="font-bold text-slate-900 mb-1">{svc.title}</h4>
              <p className="text-xs text-slate-600">{svc.subtitle}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-black text-white rounded-3xl p-8 sm:p-12 shadow-2xl">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-[#C8F542] block mb-2">Tooling Architecture</span>
          <h2 className="text-3xl font-black text-white">The Right Tool for Every Stage</h2>
          <p className="text-slate-400 text-sm mt-2">Meticulously selected software stack for each phase of your launch.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { stage: 'Plan', desc: 'Strategy & wireframing', tools: ['Figma', 'Notion', 'Linear', 'Miro'] },
            { stage: 'Design', desc: 'UI artboards & systems', tools: ['Figma', 'Photoshop', 'Illustrator'] },
            { stage: 'Build', desc: 'Frontend code & architecture', tools: ['React', 'Next.js', 'Tailwind CSS', 'TypeScript'] },
            { stage: 'Animate', desc: 'Micro-interactions & polish', tools: ['Framer Motion', 'Lottie', 'After Effects'] }
          ].map((st, idx) => (
            <div key={idx} className="bg-slate-900 p-6 rounded-2xl border border-slate-800">
              <span className="text-xs font-bold text-[#C8F542] uppercase tracking-wider block mb-1">Stage 0{idx + 1}</span>
              <h4 className="text-xl font-bold text-white mb-2">{st.stage}</h4>
              <p className="text-xs text-slate-400 mb-4">{st.desc}</p>
              <div className="flex flex-wrap gap-1.5">
                {st.tools.map((t, tIdx) => (
                  <span key={tIdx} className="px-2.5 py-1 rounded-lg bg-white/10 text-white text-[11px] font-semibold">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
