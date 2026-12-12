import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  Grid,
  List,
  Loader2,
  Mail,
  Search,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { BlogPost } from '../types';
import {
  formatBlogDate,
  getPostTimestamp,
  getPublishedBlogPosts,
  subscribeToNewsletter,
} from '../lib/blog';
import { isSafeCoverImageUrl } from '../lib/blogFormat';

type SortOption = 'newest' | 'oldest' | 'az';
type LayoutMode = 'grid' | 'list';

interface BlogCoverImageProps {
  src: string;
  alt: string;
  category: string;
  className?: string;
}

function BlogCoverImage({ src, alt, category, className = '' }: BlogCoverImageProps) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const isSafeSrc = isSafeCoverImageUrl(src);

  if (!src || failed || !isSafeSrc) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-[#181818] via-[#22241c] to-[#111111] flex flex-col justify-between p-5 select-none ${className}`}
      >
        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-[#C8F542] text-[#111111] text-[10px] font-bold uppercase tracking-wider w-max">
          {category || 'Article'}
        </span>
        <span className="text-white/90 font-bold text-base sm:text-lg leading-snug line-clamp-2">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={1200}
      height={675}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}

interface BlogProps {
  onSelectPost?: (slug: string) => void;
}

export default function Blog({ onSelectPost }: BlogProps) {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('grid');

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterHoneypot, setNewsletterHoneypot] = useState('');
  const [newsletterSubmitting, setNewsletterSubmitting] = useState(false);
  const [newsletterError, setNewsletterError] = useState<string | null>(null);
  const [newsletterSuccess, setNewsletterSuccess] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getPublishedBlogPosts()
      .then((result) => {
        if (!active) return;
        setPosts(result.posts);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const post of posts) {
      const cat = post.category || 'General';
      counts.set(cat, (counts.get(cat) || 0) + 1);
    }
    return [
      { name: 'All', count: posts.length },
      ...Array.from(counts.entries()).map(([name, count]) => ({ name, count })),
    ];
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const matched = posts.filter((post) => {
      const matchesCategory =
        selectedCategory === 'All' || post.category === selectedCategory;
      if (!matchesCategory) return false;

      if (!q) return true;
      const inTitle = post.title.toLowerCase().includes(q);
      const inExcerpt = post.excerpt.toLowerCase().includes(q);
      const inCategory = post.category.toLowerCase().includes(q);
      const inTags = post.tags.some((t) => t.toLowerCase().includes(q));
      return inTitle || inExcerpt || inCategory || inTags;
    });

    return [...matched].sort((a, b) => {
      if (sortBy === 'oldest') {
        return getPostTimestamp(a) - getPostTimestamp(b);
      }
      if (sortBy === 'az') {
        return a.title.localeCompare(b.title);
      }
      return getPostTimestamp(b) - getPostTimestamp(a);
    });
  }, [posts, searchQuery, selectedCategory, sortBy]);

  const featuredPost = useMemo(() => {
    if (filteredPosts.length === 0) return null;
    const isDefaultView =
      selectedCategory === 'All' && searchQuery.trim() === '' && sortBy === 'newest';
    if (!isDefaultView) return null;
    return filteredPosts.find((p) => p.featured) || filteredPosts[0];
  }, [filteredPosts, selectedCategory, searchQuery, sortBy]);

  const gridPosts = useMemo(() => {
    if (!featuredPost) return filteredPosts;
    return filteredPosts.filter((p) => p.id !== featuredPost.id);
  }, [filteredPosts, featuredPost]);

  const mostReadPosts = useMemo(() => {
    if (posts.length === 0) return [];
    const hasRealViews = posts.some(
      (p) => typeof p.views === 'number' && Number.isFinite(p.views) && p.views > 0
    );

    return [...posts]
      .sort((a, b) => {
        if (hasRealViews) {
          const diff = (b.views ?? 0) - (a.views ?? 0);
          if (diff !== 0) return diff;
        } else {
          if (Boolean(a.featured) !== Boolean(b.featured)) {
            return a.featured ? -1 : 1;
          }
        }
        return getPostTimestamp(b) - getPostTimestamp(a);
      })
      .slice(0, 5);
  }, [posts]);

  const hasActiveFilters =
    selectedCategory !== 'All' || searchQuery.trim() !== '' || sortBy !== 'newest';

  const handleClearFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
    setSortBy('newest');
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterError(null);
    setNewsletterSuccess(false);

    // Spam honeypot: if filled, silently pretend success without writing to Firestore
    if (newsletterHoneypot.trim()) {
      setNewsletterSubmitting(true);
      setTimeout(() => {
        setNewsletterSubmitting(false);
        setNewsletterSuccess(true);
        setNewsletterEmail('');
        setNewsletterHoneypot('');
      }, 350);
      return;
    }

    const trimmed = newsletterEmail.trim();
    if (!trimmed) {
      setNewsletterError('Please enter your email address.');
      return;
    }

    if (trimmed.length > 254) {
      setNewsletterError('Email address cannot exceed 254 characters.');
      return;
    }

    const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!EMAIL_REGEX.test(trimmed)) {
      setNewsletterError('Please enter a valid email address.');
      return;
    }

    setNewsletterSubmitting(true);
    try {
      await subscribeToNewsletter(trimmed);
      setNewsletterSuccess(true);
      setNewsletterEmail('');
      setNewsletterHoneypot('');
    } catch (err) {
      const msg =
        err instanceof Error && err.message
          ? err.message
          : 'Could not save your subscription right now. Please try again.';
      setNewsletterError(msg);
    } finally {
      setNewsletterSubmitting(false);
    }
  };

  const handleArticleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    slug: string
  ) => {
    if (
      !onSelectPost ||
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey
    ) {
      return;
    }
    e.preventDefault();
    onSelectPost(slug);
  };

  return (
    <main className="py-10 sm:py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 overflow-x-clip">
      {/* Hero Section */}
      <section className="mb-10 sm:mb-12">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200 text-[#111111] text-[11px] font-bold uppercase tracking-wider mb-4">
          <Sparkles className="w-3.5 h-3.5 text-[#111111]" />
          Articles &amp; Notes
        </span>

        <h1 className="text-4xl sm:text-6xl font-black text-[#111111] tracking-tight leading-[1.06] mb-4 max-w-3xl">
          Practical Notes on{' '}
          <span className="font-italic-serif font-normal text-[#111111]">
            Design, Code
          </span>{' '}
          &amp; Digital Growth
        </h1>

        <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed mb-7">
          Field-tested guides on product UI, frontend engineering, technical SEO, and shipping client work cleanly.
        </p>

        {/* Live Search Box */}
        <div className="relative w-full max-w-xl">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search articles by title, topic, or tag..."
            aria-label="Search articles"
            className="w-full h-12 pl-11 pr-11 rounded-2xl bg-white border border-slate-200 text-sm text-[#111111] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#C8F542] focus:border-[#111111] shadow-xs transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-[#111111] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </section>

      {/* Filter / Sort / View Toolbar */}
      <section
        aria-label="Filter and sort articles"
        className="mb-8 sm:mb-10 pb-6 border-b border-slate-200/80 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
      >
        {/* Single-line horizontally scrollable category pills on mobile; wraps cleanly on sm+ */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-4 px-4 sm:mx-0 sm:px-0 sm:pb-0 sm:flex-wrap no-scrollbar min-w-0">
          {categories.map((cat) => {
            const active = selectedCategory === cat.name;
            return (
              <button
                key={cat.name}
                type="button"
                onClick={() => setSelectedCategory(cat.name)}
                aria-pressed={active}
                className={`h-10 px-4 rounded-full text-xs font-bold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                  active
                    ? 'bg-[#111111] text-white shadow-sm'
                    : 'bg-white text-slate-700 border border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <span>{cat.name}</span>
                <span
                  className={`text-[11px] font-semibold tabular-nums ${
                    active ? 'text-[#C8F542]' : 'text-slate-400'
                  }`}
                >
                  ({cat.count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Sort + Grid/List Controls */}
        <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2.5 w-full lg:w-auto shrink-0">
          <div className="flex items-center gap-2">
            <label htmlFor="blog-sort-select" className="text-xs font-semibold text-slate-500 whitespace-nowrap">
              Sort:
            </label>
            <select
              id="blog-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-10 px-3.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-[#111111] focus:outline-none focus:ring-2 focus:ring-[#C8F542] cursor-pointer"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="az">A–Z</option>
            </select>
          </div>

          <div className="inline-flex items-center gap-1 bg-white rounded-full p-1 border border-slate-200 shrink-0">
            <button
              type="button"
              onClick={() => setLayoutMode('grid')}
              aria-pressed={layoutMode === 'grid'}
              aria-label="Grid view"
              className={`h-8 w-9 rounded-full inline-flex items-center justify-center transition-colors cursor-pointer ${
                layoutMode === 'grid'
                  ? 'bg-[#111111] text-white'
                  : 'text-slate-600 hover:text-[#111111]'
              }`}
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('list')}
              aria-pressed={layoutMode === 'list'}
              aria-label="List view"
              className={`h-8 w-9 rounded-full inline-flex items-center justify-center transition-colors cursor-pointer ${
                layoutMode === 'list'
                  ? 'bg-[#111111] text-white'
                  : 'text-slate-600 hover:text-[#111111]'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Loading Skeletons */}
      {loading ? (
        <div className="space-y-8 mb-14" aria-busy="true" aria-label="Loading articles">
          <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 animate-pulse grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-6 aspect-[16/10] rounded-2xl bg-slate-200" />
            <div className="lg:col-span-6 flex flex-col justify-center gap-4">
              <div className="h-5 w-28 rounded-full bg-slate-200" />
              <div className="h-8 w-5/6 rounded-lg bg-slate-200" />
              <div className="h-4 w-full rounded bg-slate-200" />
              <div className="h-4 w-2/3 rounded bg-slate-200" />
              <div className="h-11 w-36 rounded-full bg-slate-200 mt-2" />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="rounded-3xl bg-white border border-slate-200 p-5 animate-pulse space-y-4"
              >
                <div className="aspect-[16/10] rounded-2xl bg-slate-200" />
                <div className="h-4 w-1/3 rounded bg-slate-200" />
                <div className="h-6 w-11/12 rounded bg-slate-200" />
                <div className="h-4 w-full rounded bg-slate-200" />
              </div>
            ))}
          </div>
        </div>
      ) : filteredPosts.length === 0 ? (
        /* Empty State */
        <section className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 text-center mb-14">
          <p className="text-lg font-bold text-[#111111] mb-2">
            No matching articles found
          </p>
          <p className="text-sm text-slate-600 mb-6 max-w-md mx-auto">
            Try another search keyword or reset your category and sort filters to browse all published writing.
          </p>
          <button
            type="button"
            onClick={handleClearFilters}
            className="min-h-[44px] px-6 py-2.5 rounded-full bg-[#111111] text-white text-xs font-bold hover:bg-[#C8F542] hover:text-[#111111] transition-colors cursor-pointer"
          >
            Clear filters
          </button>
        </section>
      ) : (
        <div className="space-y-10 sm:space-y-12 mb-16">
          {/* Featured Article Dark Split Card */}
          {featuredPost && (
            <article className="rounded-3xl bg-[#111111] text-white overflow-hidden border border-black shadow-lg group">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <a
                  href={`/blog/${featuredPost.slug}`}
                  onClick={(e) => handleArticleLinkClick(e, featuredPost.slug)}
                  className="lg:col-span-6 relative aspect-[16/10] lg:aspect-auto lg:min-h-[360px] overflow-hidden block bg-zinc-900"
                >
                  <BlogCoverImage
                    src={featuredPost.coverImage}
                    alt={featuredPost.title}
                    category={featuredPost.category}
                    className="transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/15 pointer-events-none" />
                </a>

                <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6 min-w-0">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2.5 text-xs mb-4">
                      <span className="px-3 py-1 rounded-full bg-[#C8F542] text-[#111111] font-bold uppercase tracking-wider text-[11px]">
                        Featured
                      </span>
                      <span className="text-zinc-300 font-semibold">
                        {featuredPost.category}
                      </span>
                      <span className="text-zinc-600" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-zinc-400">
                        {formatBlogDate(featuredPost.publishedAt || featuredPost.createdAt)}
                      </span>
                      <span className="text-zinc-600" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-zinc-400 inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        {featuredPost.readingTime || 4} min read
                      </span>
                    </div>

                    <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white leading-tight mb-3 break-words">
                      <a
                        href={`/blog/${featuredPost.slug}`}
                        onClick={(e) => handleArticleLinkClick(e, featuredPost.slug)}
                        className="hover:text-[#C8F542] transition-colors"
                      >
                        {featuredPost.title}
                      </a>
                    </h2>

                    <p className="text-zinc-300 text-sm sm:text-base leading-relaxed line-clamp-3 break-words">
                      {featuredPost.excerpt}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
                    <div className="flex flex-wrap gap-1.5 min-w-0">
                      {featuredPost.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="px-2.5 py-1 rounded-full bg-white/10 text-zinc-200 text-[11px] font-medium"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <a
                      href={`/blog/${featuredPost.slug}`}
                      onClick={(e) => handleArticleLinkClick(e, featuredPost.slug)}
                      className="min-h-[44px] px-5 py-2.5 rounded-full bg-[#C8F542] text-[#111111] text-xs font-bold inline-flex items-center gap-2 hover:bg-white transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Read Article</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            </article>
          )}

          {/* Active Search / Filter Count Summary */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
              <span>
                Showing <strong className="text-[#111111]">{filteredPosts.length}</strong>{' '}
                {filteredPosts.length === 1 ? 'article' : 'articles'}
              </span>
              <button
                type="button"
                onClick={handleClearFilters}
                className="font-bold text-[#111111] hover:underline cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          )}

          {/* Articles Grid / List */}
          {gridPosts.length > 0 && (
            <section aria-label="Articles list">
              {layoutMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
                  {gridPosts.map((post) => {
                    const publishedDate = formatBlogDate(
                      post.publishedAt || post.createdAt
                    );
                    return (
                      <article
                        key={post.id}
                        className="w-full min-w-0 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs hover:shadow-xl transition-all group flex flex-col justify-between overflow-hidden"
                      >
                        <div className="min-w-0">
                          <a
                            href={`/blog/${post.slug}`}
                            onClick={(e) => handleArticleLinkClick(e, post.slug)}
                            className="block relative aspect-[16/10] w-full mb-5 rounded-2xl overflow-hidden bg-slate-900"
                          >
                            <BlogCoverImage
                              src={post.coverImage}
                              alt={post.title}
                              category={post.category}
                              className="transition-transform duration-500 ease-out group-hover:scale-105"
                            />
                            <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 backdrop-blur-xs text-[#111111] text-[11px] font-bold">
                              {post.category}
                            </span>
                          </a>

                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
                            {publishedDate && <span>{publishedDate}</span>}
                            {publishedDate && <span aria-hidden="true">·</span>}
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                              {post.readingTime || 4} min read
                            </span>
                          </div>

                          <h3 className="text-lg sm:text-xl font-bold text-[#111111] leading-snug mb-2 break-words">
                            <a
                              href={`/blog/${post.slug}`}
                              onClick={(e) => handleArticleLinkClick(e, post.slug)}
                              className="hover:underline decoration-2 underline-offset-4"
                            >
                              {post.title}
                            </a>
                          </h3>

                          <p className="text-slate-600 text-sm leading-relaxed line-clamp-2 mb-4 break-words">
                            {post.excerpt}
                          </p>
                        </div>

                        <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                          <div className="flex flex-wrap gap-1.5 min-w-0 flex-1">
                            {post.tags.slice(0, 2).map((tag) => (
                              <span
                                key={tag}
                                className="px-2.5 py-0.5 rounded-md bg-[#F4F4EE] border border-slate-200/80 text-slate-700 text-[11px] font-semibold break-words max-w-full"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>

                          <a
                            href={`/blog/${post.slug}`}
                            onClick={(e) => handleArticleLinkClick(e, post.slug)}
                            className="min-h-[40px] px-4 py-2 rounded-full bg-[#111111] text-white text-xs font-bold inline-flex items-center gap-1.5 group-hover:bg-[#C8F542] group-hover:text-[#111111] transition-colors whitespace-nowrap shrink-0"
                          >
                            <span>Read</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col gap-4 sm:gap-5">
                  {gridPosts.map((post) => {
                    const publishedDate = formatBlogDate(
                      post.publishedAt || post.createdAt
                    );
                    return (
                      <article
                        key={post.id}
                        className="w-full min-w-0 bg-white rounded-3xl p-4 sm:p-5 md:p-6 border border-slate-200 shadow-xs hover:shadow-xl transition-all group flex flex-col md:flex-row md:items-center gap-4 sm:gap-5 md:gap-6 overflow-hidden"
                      >
                        <a
                          href={`/blog/${post.slug}`}
                          onClick={(e) => handleArticleLinkClick(e, post.slug)}
                          className="relative w-full md:w-64 lg:w-72 aspect-[16/10] shrink-0 rounded-2xl overflow-hidden bg-slate-900 block"
                        >
                          <BlogCoverImage
                            src={post.coverImage}
                            alt={post.title}
                            category={post.category}
                            className="transition-transform duration-500 ease-out group-hover:scale-105"
                          />
                          <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 backdrop-blur-xs text-[#111111] text-[11px] font-bold">
                            {post.category}
                          </span>
                        </a>

                        <div className="flex-1 min-w-0 flex flex-col justify-center">
                          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1.5">
                            {publishedDate && <span>{publishedDate}</span>}
                            {publishedDate && <span aria-hidden="true">·</span>}
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                              {post.readingTime || 4} min read
                            </span>
                          </div>

                          <h3 className="text-lg sm:text-xl font-bold text-[#111111] mb-2 break-words leading-snug">
                            <a
                              href={`/blog/${post.slug}`}
                              onClick={(e) => handleArticleLinkClick(e, post.slug)}
                              className="hover:underline decoration-2 underline-offset-4"
                            >
                              {post.title}
                            </a>
                          </h3>

                          <p className="text-slate-600 text-sm leading-relaxed line-clamp-2 mb-3 break-words">
                            {post.excerpt}
                          </p>

                          {post.tags.length > 0 && (
                            <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                              {post.tags.slice(0, 3).map((tag) => (
                                <span
                                  key={tag}
                                  className="px-2.5 py-0.5 rounded-md bg-[#F4F4EE] border border-slate-200/80 text-slate-700 text-[11px] font-semibold break-words max-w-full"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div className="pt-3 border-t border-slate-100 md:pt-0 md:border-t-0 md:pl-2 flex items-center justify-end md:shrink-0">
                          <a
                            href={`/blog/${post.slug}`}
                            onClick={(e) => handleArticleLinkClick(e, post.slug)}
                            className="w-full md:w-auto min-h-[44px] justify-center px-5 py-2.5 rounded-full bg-[#111111] text-white text-xs font-bold inline-flex items-center gap-1.5 group-hover:bg-[#C8F542] group-hover:text-[#111111] transition-colors whitespace-nowrap shrink-0"
                          >
                            <span>Read Article</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {/* Most-Read + Newsletter Section */}
      <section
        aria-label="Most read articles and newsletter signup"
        className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch"
      >
        {/* Most-Read List */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 flex flex-col justify-between min-w-0">
          <div>
            <div className="flex items-center justify-between gap-3 mb-6">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  Recommended Reading
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#111111]">
                  Most{' '}
                  <span className="font-italic-serif font-normal">Read</span>
                </h2>
              </div>
              <span className="w-10 h-10 rounded-full bg-[#C8F542] text-[#111111] flex items-center justify-center shrink-0">
                <TrendingUp className="w-4 h-4" />
              </span>
            </div>

            <ol className="divide-y divide-slate-100">
              {mostReadPosts.map((post, index) => (
                <li key={post.id} className="py-3.5 first:pt-0 last:pb-0">
                  <a
                    href={`/blog/${post.slug}`}
                    onClick={(e) => handleArticleLinkClick(e, post.slug)}
                    className="flex items-start gap-3.5 group min-w-0"
                  >
                    <span className="w-8 h-8 rounded-full bg-[#F4F4EE] text-[#111111] text-xs font-bold flex items-center justify-center shrink-0 tabular-nums group-hover:bg-[#C8F542] transition-colors">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm sm:text-base font-bold text-[#111111] leading-snug group-hover:underline break-words">
                        {post.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mt-1">
                        <span>{post.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{post.readingTime || 4} min read</span>
                        {typeof post.views === 'number' && post.views > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{post.views.toLocaleString()} views</span>
                          </>
                        )}
                      </div>
                    </div>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Newsletter Signup Card */}
        <div className="lg:col-span-5 bg-[#111111] text-white rounded-3xl p-6 sm:p-8 flex flex-col justify-between min-w-0">
          <div>
            <span className="w-10 h-10 rounded-full bg-[#C8F542] text-[#111111] flex items-center justify-center mb-5">
              <Mail className="w-4 h-4" />
            </span>

            <h2 className="text-2xl sm:text-3xl font-bold leading-tight mb-3">
              Get new{' '}
              <span className="font-italic-serif font-normal text-[#C8F542]">
                notes
              </span>{' '}
              when they ship.
            </h2>

            <p className="text-zinc-300 text-sm leading-relaxed mb-6">
              Occasional articles on UI systems, React craft, and real-world SEO. No spam, no weekly filler.
            </p>
          </div>

          <form onSubmit={handleNewsletterSubmit} noValidate className="space-y-3 relative">
            {/* Spam Honeypot - hidden from real users */}
            <div
              className="absolute -left-[9999px] w-px h-px overflow-hidden opacity-0 pointer-events-none -z-10"
              aria-hidden="true"
            >
              <label htmlFor="blog_newsletter_website_url_hp">Leave this field blank</label>
              <input
                type="text"
                id="blog_newsletter_website_url_hp"
                name="website_url_hp"
                tabIndex={-1}
                autoComplete="off"
                value={newsletterHoneypot}
                onChange={(e) => setNewsletterHoneypot(e.target.value)}
              />
            </div>

            <label htmlFor="blog-newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="blog-newsletter-email"
              type="email"
              maxLength={254}
              value={newsletterEmail}
              onChange={(e) => {
                setNewsletterEmail(e.target.value);
                if (newsletterError) setNewsletterError(null);
                if (newsletterSuccess) setNewsletterSuccess(false);
              }}
              placeholder="you@company.com"
              disabled={newsletterSubmitting}
              className="w-full min-h-[44px] px-4 py-2.5 rounded-2xl bg-white/10 border border-white/20 text-white placeholder:text-zinc-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#C8F542] focus:border-transparent"
            />

            <button
              type="submit"
              disabled={newsletterSubmitting}
              className="w-full min-h-[44px] px-5 py-3 rounded-full bg-[#C8F542] text-[#111111] text-sm font-bold inline-flex items-center justify-center gap-2 hover:bg-white transition-colors disabled:opacity-60 cursor-pointer"
            >
              {newsletterSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Subscribing...</span>
                </>
              ) : (
                <>
                  <span>Subscribe</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            {newsletterError && (
              <p
                role="alert"
                className="text-xs font-medium text-red-300 bg-red-950/50 border border-red-400/30 rounded-xl px-3.5 py-2.5"
              >
                {newsletterError}
              </p>
            )}

            {newsletterSuccess && (
              <p
                role="status"
                className="text-xs font-medium text-[#C8F542] bg-[#C8F542]/10 border border-[#C8F542]/30 rounded-xl px-3.5 py-2.5 flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>You are subscribed. Thanks for reading.</span>
              </p>
            )}
          </form>
        </div>
      </section>
    </main>
  );
}
