import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  Lightbulb,
  ListTree,
} from 'lucide-react';
import { BlogPost as BlogPostModel, SiteSettings } from '../types';
import { PublicRoute } from '../lib/router';
import {
  computeReadingTime,
  formatBlogDate,
  getPostTimestamp,
  getPublishedBlogPosts,
} from '../lib/blog';
import {
  BlogContentBlock,
  extractBlogHeadings,
  isSafeContentImageUrl,
  isSafeCoverImageUrl,
  isSafeLinkHref,
  parseBlogContent,
} from '../lib/blogFormat';

interface BlogPostProps {
  slug: string;
  setCurrentPage: (page: PublicRoute) => void;
  onSelectPost: (slug: string) => void;
  onNavigateToSection?: (sectionId: string) => void;
  siteSettings?: SiteSettings | null;
  onResolvedPost?: (post: BlogPostModel | null) => void;
}

function renderInlineMarkdown(text: string): React.ReactNode[] {
  // Tokenize markdown formatting:
  // 1. Content images: ![alt](url)
  // 2. Bold: **text**
  // 3. Italic: *text*
  // 4. Inline code: `code`
  // 5. Links: [label](url)
  const tokenRegex =
    /(!\[[^\]]*\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;

    // Content image: ![alt](url) -> only https:// URLs allowed
    const imgMatch = part.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imgMatch) {
      const alt = imgMatch[1];
      const src = imgMatch[2].trim();
      if (isSafeContentImageUrl(src)) {
        return (
          <img
            key={idx}
            src={src}
            alt={alt}
            width={1200}
            height={675}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="my-4 rounded-2xl max-w-full h-auto border border-slate-200"
          />
        );
      }
      return <React.Fragment key={idx}>[Image: {alt || 'blocked'}]</React.Fragment>;
    }

    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-[#111111]">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }

    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 rounded-md bg-[#F4F4EE] border border-slate-200 text-[#111111] font-mono text-[0.875em] break-words"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const label = linkMatch[1];
      const href = linkMatch[2].trim();
      // Requirement: http://, https://, mailto:, and internal / paths only. Block javascript:, data:, //, etc.
      if (isSafeLinkHref(href)) {
        const external = /^https?:\/\//i.test(href);
        return (
          <a
            key={idx}
            href={href}
            {...(external
              ? { target: '_blank', rel: 'noopener noreferrer' }
              : {})}
            className="font-semibold text-[#111111] underline decoration-[#C8F542] decoration-2 underline-offset-4 hover:bg-[#C8F542]/40 transition-colors rounded-xs px-0.5"
          >
            {label}
          </a>
        );
      }
      // Unsafe link: render label as inert text only
      return <React.Fragment key={idx}>{label}</React.Fragment>;
    }

    // Raw HTML (e.g. <script>, <img onerror>, <iframe>) renders as inert text node via React JSX
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function ArticleCoverImage({
  src,
  alt,
  category,
}: {
  src: string;
  alt: string;
  category: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const isSafeSrc = isSafeCoverImageUrl(src);

  if (!src || failed || !isSafeSrc) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#181818] via-[#22241c] to-[#111111] flex flex-col justify-between p-6 sm:p-10 select-none">
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#C8F542] text-[#111111] text-xs font-bold uppercase tracking-wider w-max">
          {category || 'Article'}
        </span>
        <span className="text-white/95 font-bold text-xl sm:text-3xl leading-snug max-w-2xl">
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
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="w-full h-full object-cover"
    />
  );
}

function CodeBlock({ language, code }: { language: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="my-6 rounded-2xl bg-[#111111] border border-black overflow-hidden max-w-full">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10 text-xs text-zinc-400">
        <span className="font-mono uppercase tracking-wider text-[11px] font-semibold">
          {language || 'code'}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 hover:bg-[#C8F542] hover:text-[#111111] text-zinc-200 text-[11px] font-semibold transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 sm:p-5 overflow-x-auto max-w-full text-xs sm:text-sm leading-relaxed text-zinc-100 font-mono">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export default function BlogPost({
  slug,
  setCurrentPage,
  onSelectPost,
  onNavigateToSection,
  siteSettings,
  onResolvedPost,
}: BlogPostProps) {
  const [posts, setPosts] = useState<BlogPostModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [readingProgress, setReadingProgress] = useState(0);
  const [activeHeadingId, setActiveHeadingId] = useState<string>('');
  const [mobileTocOpen, setMobileTocOpen] = useState(false);
  const [authorImgFailed, setAuthorImgFailed] = useState(false);

  const articleRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getPublishedBlogPosts()
      .then((res) => {
        if (!active) return;
        setPosts(res.posts);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const sortedPosts = useMemo(() => {
    return [...posts].sort((a, b) => getPostTimestamp(b) - getPostTimestamp(a));
  }, [posts]);

  const normalizedSlug = decodeURIComponent(slug || '').toLowerCase().trim();

  const currentIndex = useMemo(() => {
    if (!normalizedSlug) return -1;
    return sortedPosts.findIndex(
      (p) =>
        p.slug.toLowerCase() === normalizedSlug ||
        p.id.toLowerCase() === normalizedSlug
    );
  }, [sortedPosts, normalizedSlug]);

  const currentPost = currentIndex >= 0 ? sortedPosts[currentIndex] : null;

  useEffect(() => {
    if (!loading && onResolvedPost) {
      onResolvedPost(currentPost);
    }
  }, [loading, currentPost, onResolvedPost]);

  useEffect(() => {
    setMobileTocOpen(false);
    setAuthorImgFailed(false);
  }, [normalizedSlug]);

  const blocks = useMemo<BlogContentBlock[]>(() => {
    if (!currentPost) return [];
    return parseBlogContent(currentPost.content);
  }, [currentPost]);

  const headings = useMemo(() => {
    if (!currentPost) return [];
    return extractBlogHeadings(currentPost.content);
  }, [currentPost]);

  useEffect(() => {
    if (headings.length > 0) {
      setActiveHeadingId(headings[0].id);
    } else {
      setActiveHeadingId('');
    }
  }, [headings]);

  // Track reading progress + active TOC heading on scroll
  useEffect(() => {
    if (!currentPost) {
      setReadingProgress(0);
      return;
    }

    const updateProgressAndHeading = () => {
      const el = articleRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const totalScrollable = Math.max(1, el.offsetHeight - window.innerHeight * 0.55);
        const scrolledPastTop = Math.max(0, -rect.top + window.innerHeight * 0.15);
        const pct = Math.min(100, Math.max(0, (scrolledPastTop / totalScrollable) * 100));
        setReadingProgress(pct);
      }

      if (headings.length > 0) {
        let currentId = headings[0].id;
        for (const h of headings) {
          const headingEl = document.getElementById(h.id);
          if (headingEl) {
            const top = headingEl.getBoundingClientRect().top;
            if (top <= 150) {
              currentId = h.id;
            }
          }
        }
        setActiveHeadingId(currentId);
      }
    };

    updateProgressAndHeading();
    window.addEventListener('scroll', updateProgressAndHeading, { passive: true });
    window.addEventListener('resize', updateProgressAndHeading, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateProgressAndHeading);
      window.removeEventListener('resize', updateProgressAndHeading);
    };
  }, [currentPost, headings]);

  const rawSettings = (siteSettings || {}) as unknown as Record<string, unknown>;
  const siteAuthorName =
    (typeof rawSettings.fullName === 'string' && rawSettings.fullName.trim()) ||
    siteSettings?.name?.trim() ||
    'Muhammad Bilal Rasheed';
  const authorName = siteSettings?.name?.trim() || currentPost?.author?.trim() || siteAuthorName;
  const authorAvatar = !authorImgFailed ? siteSettings?.avatar?.trim() || '' : '';
  const authorRole = siteSettings?.title?.trim() || 'Web Designer & Developer';
  const authorBio =
    siteSettings?.bio?.trim() ||
    'Web designer and developer partnering directly with founders and product teams to design, build, and launch clean digital products.';
  const authorInitials =
    authorName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('') || 'MB';

  const newerPost = currentIndex > 0 ? sortedPosts[currentIndex - 1] : null;
  const olderPost =
    currentIndex >= 0 && currentIndex < sortedPosts.length - 1
      ? sortedPosts[currentIndex + 1]
      : null;

  const relatedPosts = useMemo(() => {
    if (!currentPost) return [];
    const currentTags = new Set(currentPost.tags.map((t) => t.toLowerCase()));
    return sortedPosts
      .filter((p) => p.id !== currentPost.id)
      .map((candidate) => {
        let score = candidate.category === currentPost.category ? 3 : 0;
        for (const tag of candidate.tags) {
          if (currentTags.has(tag.toLowerCase())) score += 1;
        }
        return { post: candidate, score };
      })
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return getPostTimestamp(b.post) - getPostTimestamp(a.post);
      })
      .slice(0, 3)
      .map((entry) => entry.post);
  }, [currentPost, sortedPosts]);

  const handleRouteAnchor = (
    e: React.MouseEvent<HTMLAnchorElement>,
    page: PublicRoute
  ) => {
    if (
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
    setCurrentPage(page);
  };

  const handlePostAnchor = (
    e: React.MouseEvent<HTMLAnchorElement>,
    targetSlug: string
  ) => {
    if (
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
    onSelectPost(targetSlug);
  };

  const scrollToHeading = (id: string) => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setActiveHeadingId(id);
      setMobileTocOpen(false);
    }
  };

  if (loading) {
    return (
      <main className="py-12 sm:py-16 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 overflow-x-clip">
        <div className="animate-pulse space-y-6">
          <div className="h-5 w-48 rounded-full bg-slate-200" />
          <div className="h-12 w-full max-w-2xl rounded-2xl bg-slate-200" />
          <div className="h-6 w-full max-w-xl rounded-xl bg-slate-200" />
          <div className="aspect-[16/9] w-full rounded-3xl bg-slate-200" />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-4">
            <div className="lg:col-span-8 space-y-4">
              <div className="h-5 w-full rounded bg-slate-200" />
              <div className="h-5 w-11/12 rounded bg-slate-200" />
              <div className="h-5 w-5/6 rounded bg-slate-200" />
            </div>
            <div className="hidden lg:block lg:col-span-4 h-64 rounded-3xl bg-slate-200" />
          </div>
        </div>
      </main>
    );
  }

  if (!currentPost) {
    return (
      <main className="py-16 sm:py-24 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 overflow-x-clip">
        <section className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 text-center shadow-xs">
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[#C8F542] text-[#111111] mb-5">
            <BookOpen className="w-5 h-5" />
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-[#111111] tracking-tight mb-3">
            Article Not Found
          </h1>
          <p className="text-slate-600 text-sm sm:text-base max-w-md mx-auto leading-relaxed mb-7">
            This article link may have moved or is not published yet. Browse all published guides and notes on the blog.
          </p>
          <a
            href="/blog"
            onClick={(e) => handleRouteAnchor(e, 'blog')}
            className="min-h-[44px] px-6 py-3 rounded-full bg-[#111111] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-2 hover:bg-[#C8F542] hover:text-[#111111] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Blog</span>
          </a>
        </section>
      </main>
    );
  }

  const publishedDate = formatBlogDate(
    currentPost.publishedAt || currentPost.createdAt
  );
  const readingMinutes = computeReadingTime(currentPost.content);

  return (
    <>
      {/* Fixed Reading Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[3px] z-[60] bg-black/5 pointer-events-none"
      >
        <div
          className="h-full bg-[#C8F542] transition-[width] duration-75 ease-out shadow-[0_0_8px_rgba(200,245,66,0.75)]"
          style={{ width: `${readingProgress}%` }}
        />
      </div>

      <main className="py-8 sm:py-14 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 overflow-x-clip">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-slate-500 mb-6 sm:mb-8 min-w-0"
        >
          <a
            href="/"
            onClick={(e) => handleRouteAnchor(e, 'home')}
            className="min-h-[36px] inline-flex items-center hover:text-[#111111] transition-colors"
          >
            Home
          </a>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
          <a
            href="/blog"
            onClick={(e) => handleRouteAnchor(e, 'blog')}
            className="min-h-[36px] inline-flex items-center hover:text-[#111111] transition-colors"
          >
            Blog
          </a>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
          <span className="text-[#111111] truncate max-w-[210px] sm:max-w-md">
            {currentPost.title}
          </span>
        </nav>

        {/* Article Header */}
        <header className="mb-8 sm:mb-10 max-w-4xl">
          <div className="flex flex-wrap items-center gap-2.5 mb-4">
            <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-[#C8F542] text-[#111111] text-xs font-bold whitespace-nowrap">
              {currentPost.category}
            </span>
            {currentPost.featured && (
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#111111] text-white text-[11px] font-bold uppercase tracking-wider whitespace-nowrap">
                Featured
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-5xl font-black text-[#111111] tracking-tight leading-[1.08] mb-4 break-words">
            {currentPost.title}
          </h1>

          {currentPost.excerpt && (
            <p className="text-base sm:text-xl text-slate-600 leading-relaxed mb-6 break-words">
              {currentPost.excerpt}
            </p>
          )}

          {/* Author + Published Date + Reading Time Row */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-4 border-t border-slate-200/80">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full overflow-hidden border border-slate-200 bg-[#111111] shrink-0">
                {authorAvatar ? (
                  <img
                    src={authorAvatar}
                    alt={authorName}
                    width={40}
                    height={40}
                    decoding="async"
                    onError={() => setAuthorImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-[#111111] text-[#C8F542] flex items-center justify-center text-xs font-black">
                    {authorInitials}
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#111111] truncate">
                  {authorName}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  {publishedDate && <span>{publishedDate}</span>}
                  {publishedDate && <span aria-hidden="true">·</span>}
                  <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    {readingMinutes} min read
                  </span>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Cover Image */}
        <div className="relative w-full aspect-[16/9] rounded-3xl overflow-hidden bg-slate-900 border border-slate-200/80 shadow-sm mb-8 sm:mb-12">
          <ArticleCoverImage
            src={currentPost.coverImage}
            alt={currentPost.title}
            category={currentPost.category}
          />
        </div>

        {/* Mobile Collapsible TOC */}
        {headings.length > 0 && (
          <div className="lg:hidden mb-6">
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              <button
                type="button"
                onClick={() => setMobileTocOpen((prev) => !prev)}
                aria-expanded={mobileTocOpen}
                className="w-full min-h-[44px] px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <span className="inline-flex items-center gap-2 text-xs font-bold text-[#111111] uppercase tracking-wider">
                  <ListTree className="w-4 h-4" />
                  <span>In this article ({headings.length})</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-500 transition-transform ${
                    mobileTocOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {mobileTocOpen && (
                <nav
                  aria-label="Article sections"
                  className="px-4 pb-4 pt-1 border-t border-slate-100 space-y-1"
                >
                  {headings.map((h) => (
                    <button
                      key={h.id}
                      type="button"
                      onClick={() => scrollToHeading(h.id)}
                      className={`w-full min-h-[40px] px-3 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                        h.level === 3 ? 'pl-6' : ''
                      } ${
                        activeHeadingId === h.id
                          ? 'bg-[#111111] text-white font-bold'
                          : 'text-slate-600 hover:bg-[#F4F4EE] hover:text-[#111111] font-medium'
                      }`}
                    >
                      {h.text}
                    </button>
                  ))}
                </nav>
              )}
            </div>
          </div>
        )}

        {/* Main Content + Sticky Desktop TOC */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start mb-12 sm:mb-16">
          {/* Article Body Column */}
          <article
            ref={articleRef}
            className="lg:col-span-8 min-w-0 space-y-8"
          >
            <div className="bg-white rounded-3xl p-5 sm:p-8 lg:p-10 border border-slate-200 shadow-xs min-w-0">
              <div className="space-y-5 text-[#111111] text-[16px] sm:text-[17px] leading-[1.75] min-w-0">
                {blocks.map((block, index) => {
                  if (block.type === 'heading') {
                    if (block.level === 2) {
                      return (
                        <h2
                          key={`${block.id}-${index}`}
                          id={block.id}
                          className="scroll-mt-28 text-2xl sm:text-3xl font-black text-[#111111] tracking-tight leading-snug pt-5 first:pt-0 break-words"
                        >
                          {block.text}
                        </h2>
                      );
                    }
                    return (
                      <h3
                        key={`${block.id}-${index}`}
                        id={block.id}
                        className="scroll-mt-28 text-lg sm:text-xl font-bold text-[#111111] leading-snug pt-3 break-words"
                      >
                        {block.text}
                      </h3>
                    );
                  }

                  if (block.type === 'paragraph') {
                    return (
                      <p key={index} className="text-slate-700 break-words">
                        {renderInlineMarkdown(block.text)}
                      </p>
                    );
                  }

                  if (block.type === 'unordered-list') {
                    return (
                      <ul
                        key={index}
                        className="space-y-2.5 pl-1 text-slate-700"
                      >
                        {block.items.map((item, itemIdx) => (
                          <li key={itemIdx} className="flex items-start gap-3 min-w-0">
                            <span
                              className="w-2 h-2 rounded-full bg-[#C8F542] border border-[#111111] mt-2.5 shrink-0"
                              aria-hidden="true"
                            />
                            <span className="min-w-0 flex-1 break-words">
                              {renderInlineMarkdown(item)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    );
                  }

                  if (block.type === 'ordered-list') {
                    return (
                      <ol key={index} className="space-y-2.5 pl-1 text-slate-700">
                        {block.items.map((item, itemIdx) => (
                          <li key={itemIdx} className="flex items-start gap-3 min-w-0">
                            <span className="w-6 h-6 rounded-full bg-[#F4F4EE] border border-slate-200 text-[#111111] text-xs font-bold flex items-center justify-center mt-0.5 shrink-0 tabular-nums">
                              {itemIdx + 1}
                            </span>
                            <span className="min-w-0 flex-1 break-words">
                              {renderInlineMarkdown(item)}
                            </span>
                          </li>
                        ))}
                      </ol>
                    );
                  }

                  if (block.type === 'quote') {
                    return (
                      <blockquote
                        key={index}
                        className="my-6 pl-5 pr-4 py-4 rounded-r-2xl bg-[#F4F4EE] border-l-4 border-[#111111] text-[#111111] font-italic-serif text-xl sm:text-2xl leading-relaxed break-words"
                      >
                        {renderInlineMarkdown(block.text)}
                      </blockquote>
                    );
                  }

                  if (block.type === 'callout') {
                    return (
                      <aside
                        key={index}
                        className="my-6 rounded-2xl bg-[#F4F4EE] border border-slate-200 p-5 sm:p-6 flex items-start gap-3.5"
                      >
                        <span className="w-9 h-9 rounded-full bg-[#C8F542] text-[#111111] flex items-center justify-center shrink-0 mt-0.5">
                          <Lightbulb className="w-4 h-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold uppercase tracking-wider text-[#111111] mb-1">
                            {block.title}
                          </div>
                          <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed break-words">
                            {renderInlineMarkdown(block.text)}
                          </p>
                        </div>
                      </aside>
                    );
                  }

                  if (block.type === 'code') {
                    return (
                      <CodeBlock
                        key={index}
                        language={block.language}
                        code={block.code}
                      />
                    );
                  }

                  return null;
                })}
              </div>

              {/* Tags Row */}
              {currentPost.tags.length > 0 && (
                <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-slate-500 mr-1">
                    Tags:
                  </span>
                  {currentPost.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-full bg-[#F4F4EE] border border-slate-200 text-slate-700 text-xs font-semibold whitespace-nowrap"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Author Box */}
            <section
              aria-label="About the author"
              className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 flex flex-col sm:flex-row sm:items-center gap-5 min-w-0"
            >
              <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-[#C8F542] bg-[#111111] shrink-0">
                {authorAvatar ? (
                  <img
                    src={authorAvatar}
                    alt={authorName}
                    width={64}
                    height={64}
                    loading="lazy"
                    decoding="async"
                    onError={() => setAuthorImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-[#111111] text-[#C8F542] flex items-center justify-center text-base font-black">
                    {authorInitials}
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-0.5">
                  Written by
                </div>
                <h2 className="text-xl font-bold text-[#111111] mb-1 break-words">
                  {authorName}
                </h2>
                <p className="text-xs font-semibold text-slate-500 mb-2">
                  {authorRole}
                </p>
                <p className="text-sm text-slate-600 leading-relaxed mb-4 break-words">
                  {authorBio}
                </p>
                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href="#contact"
                    onClick={(e) => {
                      e.preventDefault();
                      if (onNavigateToSection) {
                        onNavigateToSection('contact');
                      } else {
                        setCurrentPage('home');
                      }
                    }}
                    className="min-h-[40px] px-4 py-2 rounded-full bg-[#111111] text-white text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#C8F542] hover:text-[#111111] transition-colors"
                  >
                    <span>Start A Project</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href="/work"
                    onClick={(e) => handleRouteAnchor(e, 'all-work')}
                    className="min-h-[40px] px-4 py-2 rounded-full bg-[#F4F4EE] border border-slate-200 text-[#111111] text-xs font-bold inline-flex items-center hover:bg-slate-200/70 transition-colors"
                  >
                    View Work
                  </a>
                </div>
              </div>
            </section>

            {/* Previous / Next Post Navigation */}
            {(newerPost || olderPost) && (
              <nav
                aria-label="Previous and next articles"
                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                {newerPost ? (
                  <a
                    href={`/blog/${newerPost.slug}`}
                    onClick={(e) => handlePostAnchor(e, newerPost.slug)}
                    className="min-h-[44px] bg-white rounded-2xl p-5 border border-slate-200 hover:border-[#111111] hover:shadow-md transition-all flex flex-col justify-between gap-2 group min-w-0"
                  >
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 group-hover:text-[#111111]">
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Previous</span>
                    </span>
                    <span className="text-sm sm:text-base font-bold text-[#111111] leading-snug line-clamp-2 break-words">
                      {newerPost.title}
                    </span>
                    <span className="text-xs text-slate-500">
                      {formatBlogDate(newerPost.publishedAt || newerPost.createdAt)}
                    </span>
                  </a>
                ) : (
                  <div className="hidden sm:block" />
                )}

                {olderPost && (
                  <a
                    href={`/blog/${olderPost.slug}`}
                    onClick={(e) => handlePostAnchor(e, olderPost.slug)}
                    className="min-h-[44px] bg-white rounded-2xl p-5 border border-slate-200 hover:border-[#111111] hover:shadow-md transition-all flex flex-col justify-between gap-2 sm:text-right sm:items-end group min-w-0"
                  >
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 group-hover:text-[#111111]">
                      <span>Next</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-sm sm:text-base font-bold text-[#111111] leading-snug line-clamp-2 break-words">
                      {olderPost.title}
                    </span>
                    <span className="text-xs text-slate-500">
                      {formatBlogDate(olderPost.publishedAt || olderPost.createdAt)}
                    </span>
                  </a>
                )}
              </nav>
            )}
          </article>

          {/* Sticky Desktop TOC Sidebar */}
          <aside className="hidden lg:block lg:col-span-4 sticky top-28 space-y-6">
            {headings.length > 0 && (
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#111111] mb-4">
                  <ListTree className="w-4 h-4" />
                  <span>Table of Contents</span>
                </div>
                <nav aria-label="Table of contents" className="space-y-1">
                  {headings.map((h) => {
                    const isActive = activeHeadingId === h.id;
                    return (
                      <button
                        key={h.id}
                        type="button"
                        onClick={() => scrollToHeading(h.id)}
                        className={`w-full text-left py-2 px-3 rounded-xl text-xs leading-snug transition-colors cursor-pointer ${
                          h.level === 3 ? 'pl-6' : ''
                        } ${
                          isActive
                            ? 'bg-[#111111] text-white font-bold'
                            : 'text-slate-600 hover:bg-[#F4F4EE] hover:text-[#111111] font-medium'
                        }`}
                      >
                        {h.text}
                      </button>
                    );
                  })}
                </nav>
              </div>
            )}

            <div className="bg-[#111111] text-white rounded-3xl p-6">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#C8F542] text-[#111111] text-[11px] font-bold mb-3">
                1-on-1 Partner
              </span>
              <h2 className="text-xl font-bold leading-snug mb-2">
                Need help designing &amp; shipping your{' '}
                <span className="font-italic-serif font-normal text-[#C8F542]">
                  next build?
                </span>
              </h2>
              <p className="text-xs text-zinc-300 leading-relaxed mb-5">
                Direct design and full-stack execution from concept to clean launch.
              </p>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  if (onNavigateToSection) {
                    onNavigateToSection('contact');
                  } else {
                    setCurrentPage('home');
                  }
                }}
                className="w-full min-h-[44px] px-5 py-2.5 rounded-full bg-[#C8F542] text-[#111111] text-xs font-bold inline-flex items-center justify-center gap-2 hover:bg-white transition-colors"
              >
                <span>Start A Project</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </aside>
        </div>

        {/* Related Posts */}
        {relatedPosts.length > 0 && (
          <section
            aria-label="Related articles"
            className="pt-8 sm:pt-10 border-t border-slate-200"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6 sm:mb-8">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  Keep Reading
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold text-[#111111]">
                  Related{' '}
                  <span className="font-italic-serif font-normal">Articles</span>
                </h2>
              </div>

              <a
                href="/blog"
                onClick={(e) => handleRouteAnchor(e, 'blog')}
                className="min-h-[40px] px-4 py-2 rounded-full bg-white border border-slate-200 text-[#111111] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#111111] hover:text-white transition-colors"
              >
                <span>All Articles</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedPosts.map((rel) => {
                const relDate = formatBlogDate(rel.publishedAt || rel.createdAt);
                const relMinutes = computeReadingTime(rel.content);
                return (
                  <article
                    key={rel.id}
                    className="w-full min-w-0 bg-white rounded-3xl p-5 border border-slate-200 shadow-xs hover:shadow-xl transition-all group flex flex-col justify-between overflow-hidden"
                  >
                    <div className="min-w-0">
                      <a
                        href={`/blog/${rel.slug}`}
                        onClick={(e) => handlePostAnchor(e, rel.slug)}
                        className="block relative aspect-[16/10] w-full mb-4 rounded-2xl overflow-hidden bg-slate-900"
                      >
                        <ArticleCoverImage
                          src={rel.coverImage}
                          alt={rel.title}
                          category={rel.category}
                        />
                        <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/95 text-[#111111] text-[11px] font-bold">
                          {rel.category}
                        </span>
                      </a>

                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-2">
                        {relDate && <span>{relDate}</span>}
                        {relDate && <span aria-hidden="true">·</span>}
                        <span>{relMinutes} min read</span>
                      </div>

                      <h3 className="text-base sm:text-lg font-bold text-[#111111] leading-snug mb-2 break-words">
                        <a
                          href={`/blog/${rel.slug}`}
                          onClick={(e) => handlePostAnchor(e, rel.slug)}
                          className="hover:underline decoration-2 underline-offset-4"
                        >
                          {rel.title}
                        </a>
                      </h3>
                    </div>

                    <div className="pt-3 border-t border-slate-100 mt-2">
                      <a
                        href={`/blog/${rel.slug}`}
                        onClick={(e) => handlePostAnchor(e, rel.slug)}
                        className="min-h-[40px] px-4 py-2 rounded-full bg-[#111111] text-white text-xs font-bold inline-flex items-center gap-1.5 group-hover:bg-[#C8F542] group-hover:text-[#111111] transition-colors"
                      >
                        <span>Read Article</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </>
  );
}
