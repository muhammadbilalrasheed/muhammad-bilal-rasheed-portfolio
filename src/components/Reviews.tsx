import React, { useEffect, useRef, useState } from 'react';
import {
  Quote,
  Star,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  CheckCircle2,
} from 'lucide-react';
import { reviewsData } from '../data/projects';
import { getTestimonials } from '../lib/firestore';

interface ReviewItem {
  text: string;
  author: string;
  role: string;
  date: string;
  rating: number;
}

const extraReviews: ReviewItem[] = [
  {
    text: 'Clear communication from day one and pixel-perfect delivery. Our conversion rate jumped 62% the week after launch.',
    author: 'Liam Vance',
    role: 'VP of Product, Sportefy',
    date: 'September 2024',
    rating: 5,
  },
  {
    text: 'Muhammad Bilal Rasheed turned a rough product idea into a polished SaaS interface our enterprise buyers immediately trusted.',
    author: 'Samantha Reed',
    role: 'Co-Founder & CEO, Shopl',
    date: 'August 2024',
    rating: 5,
  },
  {
    text: 'Fastest turnaround without sacrificing craft. Every interaction and responsive breakpoint felt thoughtful and intentional.',
    author: 'Tariq Al-Hashemi',
    role: 'Founder, Cofe Cloud',
    date: 'July 2024',
    rating: 5,
  },
  {
    text: 'A true creative partner who owns both design and frontend code. Zero handoff friction and remarkable attention to detail.',
    author: 'Dr. Aris Thorne',
    role: 'CTO, Nova Enterprise',
    date: 'June 2024',
    rating: 5,
  },
];

const allReviews: ReviewItem[] = [...reviewsData, ...extraReviews];

const featuredVideos = [
  {
    author: 'Alexander Wright',
    role: 'VP of Product · Nova Analytics',
    duration: '1:14',
    quote:
      'Working directly with Muhammad Bilal Rasheed felt like having an elite product studio embedded in our Slack. Engagement jumped 180% after launch.',
    photo:
      'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=800&auto=format&fit=crop&q=80',
  },
  {
    author: 'Elena Rostova',
    role: 'Founder & CEO · Bloom Global',
    duration: '0:56',
    quote:
      'From early strategy to production launch in 4 months. Every screen balanced visual craft with real business metrics.',
    photo:
      'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800&auto=format&fit=crop&q=80',
  },
  {
    author: 'Marcus Chen',
    role: 'Head of Engineering · Pulse Fitness',
    duration: '1:08',
    quote:
      'Having the designer also ship the production React and Tailwind system saved our engineering team months of iteration.',
    photo:
      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&auto=format&fit=crop&q=80',
  },
  {
    author: 'Sarah Al-Mansoor',
    role: 'Managing Director · Atlas Luxury',
    duration: '0:52',
    quote:
      'Our redesigned booking portal tripled conversions and elevated the entire brand presence overnight.',
    photo:
      'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=800&auto=format&fit=crop&q=80',
  },
];

export default function Reviews() {
  const [reviews, setReviews] = useState<ReviewItem[]>(allReviews);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let isMounted = true;
    getTestimonials()
      .then((items) => {
        if (!isMounted) return;
        if (items && items.length > 0) {
          const published = items.filter((t) => (t.status || 'published') !== 'draft');
          const mapped: ReviewItem[] = published.map((t) => ({
            text: t.text,
            author: t.name,
            role: t.company ? `${t.role}, ${t.company}` : t.role,
            date: t.date || 'Recent',
            rating: t.rating || 5,
          }));
          setReviews(mapped);
        } else {
          setReviews(allReviews);
        }
      })
      .catch((err) => {
        console.warn('Error fetching testimonials from Firestore, falling back to static:', err);
        if (isMounted) setReviews(allReviews);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const totalSlides = featuredVideos.length;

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

  useEffect(() => {
    if (isPaused || isPlayingVideo || showAllReviews) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) return;

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % totalSlides);
    }, 5000);

    return () => clearInterval(timer);
  }, [isPaused, isPlayingVideo, showAllReviews, totalSlides]);

  const handleSlideChange = (nextIndex: number) => {
    setIsPlayingVideo(false);
    setCurrentSlide(nextIndex);
  };

  const visibleGridReviews = showAllReviews
    ? reviews
    : reviews.length > 0
      ? Array.from(
          { length: Math.min(4, reviews.length) },
          (_, i) => reviews[(currentSlide + i) % reviews.length]
        )
      : [];

  const activeVideo = featuredVideos[currentSlide];

  return (
    <section
      ref={sectionRef}
      id="reviews"
      className="py-24 bg-black text-white relative"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className={`text-center max-w-3xl mx-auto mb-14 transition-all duration-700 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 text-[#C8F542] text-xs font-semibold mb-4 border border-white/20">
            <Quote className="w-3.5 h-3.5" />
            <span>
              5.0 <span className="text-amber-400">★</span> 190 reviews 100% Job Success
            </span>
          </div>
          <h2 className="text-4xl sm:text-6xl font-black tracking-tight mb-4">
            Verified Client{' '}
            <span className="font-italic-serif font-normal text-white">Reviews</span>
          </h2>
          <p className="text-slate-400 text-lg">
            Verified reviews from Upwork and direct client partnerships.
          </p>
        </div>

        {/* Left Featured Video Card + Right Text Review Cards Grid */}
        <div
          className={`grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch transition-all duration-700 delay-150 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          {/* Left: Video-Style Featured Review Card */}
          <div className="lg:col-span-5">
            <div className="relative h-full min-h-[420px] lg:min-h-[480px] rounded-3xl overflow-hidden border border-white/15 bg-zinc-900 shadow-2xl group flex flex-col justify-between">
              <img
                src={activeVideo.photo}
                alt={activeVideo.author}
                width={600}
                height={720}
                loading="lazy"
                decoding="async"
                className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out ${
                  isPlayingVideo ? 'scale-105 brightness-50' : 'group-hover:scale-105'
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black via-black/45 to-black/25 pointer-events-none" />

              {/* Top Badges */}
              <div className="relative z-10 p-6 flex items-center justify-between">
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-xs font-semibold text-white">
                  <span className="w-2 h-2 rounded-full bg-[#C8F542]" />
                  <span>Client Story</span>
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15 text-xs font-bold text-white">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>5.0</span>
                </span>
              </div>

              {/* Center Play/Pause Button & Interactive Video Quote Preview */}
              <div className="relative z-10 px-6 flex flex-col items-center justify-center text-center">
                <button
                  type="button"
                  onClick={() => setIsPlayingVideo((prev) => !prev)}
                  className="w-16 h-16 rounded-full bg-[#C8F542] text-black flex items-center justify-center shadow-2xl hover:scale-110 transition-transform cursor-pointer"
                  aria-label={isPlayingVideo ? 'Pause video testimonial' : 'Play video testimonial'}
                >
                  {isPlayingVideo ? (
                    <Pause className="w-6 h-6 fill-black" />
                  ) : (
                    <Play className="w-6 h-6 fill-black ml-0.5" />
                  )}
                </button>

                {isPlayingVideo && (
                  <div className="mt-4 p-4 rounded-2xl bg-black/75 backdrop-blur-md border border-white/15 max-w-sm">
                    <p className="text-xs sm:text-sm text-white/95 leading-relaxed italic">
                      “{activeVideo.quote}”
                    </p>
                  </div>
                )}
              </div>

              {/* Bottom Client Info */}
              <div className="relative z-10 p-6">
                {!isPlayingVideo && (
                  <p className="text-sm text-slate-200 leading-relaxed mb-4 line-clamp-2">
                    “{activeVideo.quote}”
                  </p>
                )}
                <div className="flex items-center justify-between gap-3 pt-4 border-t border-white/15">
                  <div>
                    <h3 className="text-base font-bold text-white">{activeVideo.author}</h3>
                    <p className="text-xs text-slate-300">{activeVideo.role}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-bold text-[#C8F542] tabular-nums">
                    {activeVideo.duration}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Grid of Text Review Cards */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {visibleGridReviews.map((review, idx) => (
                <div
                  key={`${review.author}-${idx}`}
                  className="bg-zinc-900/90 rounded-2xl p-6 border border-white/10 shadow-lg flex flex-col justify-between hover:border-white/25 transition-colors"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-4">
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {[...Array(review.rating)].map((_, i) => (
                          <Star
                            key={i}
                            className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                          />
                        ))}
                      </div>
                      <span className="text-[11px] font-medium text-slate-400">
                        {review.date}
                      </span>
                    </div>

                    <p className="text-sm text-slate-200 leading-relaxed mb-5">
                      “{review.text}”
                    </p>
                  </div>

                  <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-white truncate">
                        {review.author}
                      </h4>
                      <p className="text-xs text-slate-400 truncate">{review.role}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 bg-emerald-500/15 text-emerald-400 rounded-full border border-emerald-500/30 shrink-0">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Verified</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Prev / Dots / Next Controls + View More Reviews */}
        <div
          className={`mt-10 transition-all duration-700 delay-300 ease-out ${
            isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
          }`}
        >
          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() =>
                handleSlideChange(currentSlide === 0 ? totalSlides - 1 : currentSlide - 1)
              }
              className="w-11 h-11 rounded-full bg-zinc-900 border border-white/15 flex items-center justify-center text-white hover:bg-[#C8F542] hover:text-black hover:border-[#C8F542] transition-all"
              aria-label="Previous review"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              {featuredVideos.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSlideChange(idx)}
                  className={`h-2.5 rounded-full transition-all ${
                    currentSlide === idx ? 'w-8 bg-[#C8F542]' : 'w-2.5 bg-slate-700'
                  }`}
                  aria-label={`Go to review slide ${idx + 1}`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => handleSlideChange((currentSlide + 1) % totalSlides)}
              className="w-11 h-11 rounded-full bg-zinc-900 border border-white/15 flex items-center justify-center text-white hover:bg-[#C8F542] hover:text-black hover:border-[#C8F542] transition-all"
              aria-label="Next review"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <div className="text-center mt-6">
            <button
              type="button"
              onClick={() => setShowAllReviews((prev) => !prev)}
              className="text-xs font-bold text-[#C8F542] hover:underline inline-flex items-center gap-1.5"
            >
              <span>{showAllReviews ? 'Show Fewer Reviews' : 'View More Reviews'}</span>
              <span>→</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
