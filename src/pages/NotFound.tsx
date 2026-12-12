import React from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Compass } from 'lucide-react';
import { PublicRoute } from '../lib/router';

interface NotFoundProps {
  setCurrentPage: (page: PublicRoute) => void;
  pathname?: string;
}

export default function NotFound({ setCurrentPage, pathname }: NotFoundProps) {
  return (
    <main className="py-16 sm:py-24 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 overflow-x-clip">
      <section className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 text-center shadow-xs">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black text-white text-xs font-bold mb-6">
          <Compass className="w-3.5 h-3.5 text-[#C8F542]" />
          <span>404 · Page Not Found</span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-black text-[#111111] tracking-tight mb-4">
          This page doesn’t{' '}
          <span className="font-italic-serif font-normal text-black">exist</span>
        </h1>

        <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mx-auto mb-8">
          {pathname && pathname !== '/'
            ? `No page or case study matched “${pathname}”. It may have moved or been renamed.`
            : 'The page you requested could not be found. Explore selected work or read recent articles below.'}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              setCurrentPage('home');
            }}
            className="min-h-[44px] px-6 py-3 rounded-full bg-[#111111] text-white text-sm font-bold hover:bg-[#C8F542] hover:text-[#111111] transition-colors inline-flex items-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </a>

          <a
            href="/work"
            onClick={(e) => {
              e.preventDefault();
              setCurrentPage('all-work');
            }}
            className="min-h-[44px] px-6 py-3 rounded-full bg-[#F4F4EE] border border-slate-200 text-[#111111] text-sm font-bold hover:bg-[#C8F542] transition-colors inline-flex items-center gap-2 cursor-pointer"
          >
            <span>Browse Work</span>
            <ArrowRight className="w-4 h-4" />
          </a>

          <a
            href="/blog"
            onClick={(e) => {
              e.preventDefault();
              setCurrentPage('blog');
            }}
            className="min-h-[44px] px-6 py-3 rounded-full bg-[#F4F4EE] border border-slate-200 text-[#111111] text-sm font-bold hover:bg-[#C8F542] transition-colors inline-flex items-center gap-2 cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            <span>Read Blog</span>
          </a>
        </div>
      </section>
    </main>
  );
}
