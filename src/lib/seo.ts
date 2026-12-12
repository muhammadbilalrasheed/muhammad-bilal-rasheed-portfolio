import { BlogPost, Project, SiteSettings } from '../types';
import { AppRoute, SITE_URL } from './router';

export { SITE_URL };
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`;

export interface SeoConfig {
  title: string;
  description: string;
  image: string;
  url: string;
  ogType: 'website' | 'article';
  robots: string;
  siteName: string;
}

function getDisplayName(siteSettings?: SiteSettings | null): string {
  const raw = (siteSettings || {}) as unknown as Record<string, unknown>;
  return (
    (typeof raw.fullName === 'string' && raw.fullName.trim()) ||
    siteSettings?.name?.trim() ||
    'Muhammad Bilal Rasheed'
  );
}

function getSiteOrigin(): string {
  return SITE_URL;
}

function resolveAbsoluteUrl(urlOrPath: string | undefined, fallbackUrl: string): string {
  const raw = (urlOrPath || '').trim();
  if (!raw) return fallbackUrl;
  if (/^https?:\/\//i.test(raw)) return raw;
  const origin = getSiteOrigin().replace(/\/+$/, '');
  return raw.startsWith('/') ? `${origin}${raw}` : `${origin}/${raw}`;
}

function isRealProfileUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return false;
    }
    const cleanPath = parsed.pathname.replace(/\/+$/, '');
    return cleanPath.length > 0;
  } catch {
    return false;
  }
}

function getLinkedSocialUrls(siteSettings?: SiteSettings | null): string[] {
  if (!siteSettings) return [];

  const blockedHost = ['up', 'work'].join('');
  const configured = (siteSettings.socialLinks || [])
    .filter(
      (l) =>
        !l.platform?.toLowerCase().includes(blockedHost) &&
        !l.url?.toLowerCase().includes(blockedHost)
    )
    .map((l) => l.url?.trim() || '')
    .filter(Boolean);

  return Array.from(new Set(configured.filter(isRealProfileUrl)));
}

function upsertMetaTag(
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
): void {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector<HTMLMetaElement>(
    `meta[${attrName}="${attrValue}"]`
  );
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(url: string): void {
  if (typeof document === 'undefined') return;
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export function buildWorkItemListNode(
  projects: Project[],
  displayName: string,
  origin: string
): Record<string, unknown> {
  const publishedProjects = projects.filter(
    (p) => (p.status || 'published') !== 'draft'
  );

  return {
    '@type': 'ItemList',
    '@id': `${origin}/#portfolio`,
    name: `Selected Work & Portfolio Projects — ${displayName}`,
    url: `${origin}/work`,
    numberOfItems: publishedProjects.length,
    itemListElement: publishedProjects.map((project, index) => {
      const slug = project.slug || project.id;
      return {
        '@type': 'ListItem',
        position: index + 1,
        url: `${origin}/work/${encodeURIComponent(slug)}`,
        name: project.seoTitle || project.title,
        ...(project.metaDescription || project.shortDesc
          ? { description: project.metaDescription || project.shortDesc }
          : {}),
        ...(project.image ? { image: project.image } : {}),
      };
    }),
  };
}

export function buildHomeJsonLd(
  projects: Project[],
  siteSettings?: SiteSettings | null
): Record<string, unknown> {
  const origin = getSiteOrigin();
  const displayName = getDisplayName(siteSettings);
  const personImage = siteSettings?.avatar?.trim() || DEFAULT_OG_IMAGE;
  const socialUrls = getLinkedSocialUrls(siteSettings);

  const personNode: Record<string, unknown> = {
    '@type': 'Person',
    '@id': `${origin}/#person`,
    name: displayName,
    url: `${origin}/`,
    jobTitle: siteSettings?.title?.trim() || 'Web Designer & Developer',
    description:
      siteSettings?.bio?.trim() ||
      'Web designer and developer partnering directly with founders and product teams to design, build, and launch digital products.',
    image: personImage,
    ...(socialUrls.length > 0 ? { sameAs: socialUrls } : {}),
  };

  const websiteNode: Record<string, unknown> = {
    '@type': 'WebSite',
    '@id': `${origin}/#website`,
    url: `${origin}/`,
    name: `${displayName} — Web Designer & Developer`,
    description:
      siteSettings?.tagline?.trim() ||
      'Professional Web Designer & Developer. I design, build, and animate digital experiences from idea to launch.',
    inLanguage: 'en',
    publisher: {
      '@id': `${origin}/#person`,
    },
  };

  const itemListNode = buildWorkItemListNode(projects, displayName, origin);

  return {
    '@context': 'https://schema.org',
    '@graph': [websiteNode, personNode, itemListNode],
  };
}

export function buildWorkJsonLd(
  projects: Project[],
  siteSettings?: SiteSettings | null
): Record<string, unknown> {
  const origin = getSiteOrigin();
  const displayName = getDisplayName(siteSettings);
  return {
    '@context': 'https://schema.org',
    ...buildWorkItemListNode(projects, displayName, origin),
  };
}

export function buildBlogPostingJsonLd(
  blogPost: BlogPost,
  canonicalUrl: string,
  siteImage: string,
  siteSettings?: SiteSettings | null
): Record<string, unknown> {
  const origin = getSiteOrigin();
  const authorName = blogPost.author?.trim() || getDisplayName(siteSettings);
  const coverImage = resolveAbsoluteUrl(blogPost.coverImage, siteImage);
  const rawDate = blogPost.publishedAt || blogPost.createdAt;
  const parsedDate = rawDate ? new Date(rawDate as string | number | Date) : null;
  const isoPublished =
    parsedDate && !Number.isNaN(parsedDate.getTime())
      ? parsedDate.toISOString()
      : new Date().toISOString();

  const rawModified = blogPost.updatedAt || rawDate;
  const parsedModified = rawModified ? new Date(rawModified as string | number | Date) : null;
  const isoModified =
    parsedModified && !Number.isNaN(parsedModified.getTime())
      ? parsedModified.toISOString()
      : isoPublished;

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: blogPost.seoTitle?.trim() || blogPost.title,
    description: blogPost.seoDescription?.trim() || blogPost.excerpt,
    image: coverImage,
    datePublished: isoPublished,
    dateModified: isoModified,
    url: canonicalUrl,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
    author: {
      '@type': 'Person',
      name: authorName,
      url: `${origin}/`,
    },
  };
}

function syncStructuredDataJsonLd(params: {
  route: AppRoute;
  canonicalUrl: string;
  siteImage: string;
  projects: Project[];
  blogPost?: BlogPost | null;
  siteSettings?: SiteSettings | null;
}): void {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById('structured-data-jsonld');

  let jsonLd: Record<string, unknown> | null = null;
  if (params.route === 'home' || params.route === 'about') {
    jsonLd = buildHomeJsonLd(params.projects, params.siteSettings);
  } else if (params.route === 'all-work') {
    jsonLd = buildWorkJsonLd(params.projects, params.siteSettings);
  } else if (params.route === 'blog-post' && params.blogPost) {
    jsonLd = buildBlogPostingJsonLd(
      params.blogPost,
      params.canonicalUrl,
      params.siteImage,
      params.siteSettings
    );
  }

  if (!jsonLd) {
    if (existing) {
      existing.remove();
    }
    return;
  }

  let script = existing as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = 'structured-data-jsonld';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(jsonLd);
}

export function getSeoConfigForRoute(params: {
  route: AppRoute;
  pathname: string;
  project?: Project | null;
  blogPost?: BlogPost | null;
  projects: Project[];
  siteSettings?: SiteSettings | null;
}): SeoConfig {
  const { route, pathname, project, blogPost, siteSettings } = params;
  const origin = getSiteOrigin();
  const displayName = getDisplayName(siteSettings);
  const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const fullUrl = `${origin}${cleanPath === '/index.html' ? '/' : cleanPath}`;
  const siteImage = DEFAULT_OG_IMAGE;

  if (route === 'admin' || route === 'admin-login') {
    return {
      title: `Admin Portal – ${displayName}`,
      description: `Portfolio administration portal for ${displayName}.`,
      image: siteImage,
      url: fullUrl,
      ogType: 'website',
      robots: 'noindex, nofollow',
      siteName: displayName,
    };
  }

  if (route === 'not-found') {
    return {
      title: `Page Not Found (404) – ${displayName}`,
      description: `The requested page could not be found on ${displayName}’s portfolio.`,
      image: siteImage,
      url: fullUrl,
      ogType: 'website',
      robots: 'noindex, follow',
      siteName: displayName,
    };
  }

  if (route === 'blog-post') {
    if (!blogPost) {
      return {
        title: `Article Not Found – ${displayName}`,
        description: `Browse articles on web design, frontend development, and technical SEO by ${displayName}.`,
        image: siteImage,
        url: fullUrl,
        ogType: 'website',
        robots: 'noindex, follow',
        siteName: displayName,
      };
    }

    const articleUrl = `${origin}/blog/${encodeURIComponent(blogPost.slug)}`;
    const articleTitle = blogPost.seoTitle?.trim() || blogPost.title;
    const articleDesc =
      blogPost.seoDescription?.trim() ||
      blogPost.excerpt?.trim() ||
      `Article by ${displayName}.`;
    const articleImage = resolveAbsoluteUrl(blogPost.coverImage, siteImage);

    return {
      title: articleTitle,
      description: articleDesc,
      image: articleImage,
      url: articleUrl,
      ogType: 'article',
      robots: 'index, follow',
      siteName: displayName,
    };
  }

  if (route === 'project-detail') {
    if (!project) {
      return {
        title: `Project Not Found – ${displayName}`,
        description: `Explore selected web design, product UI, and engineering case studies by ${displayName}.`,
        image: siteImage,
        url: fullUrl,
        ogType: 'website',
        robots: 'noindex, follow',
        siteName: displayName,
      };
    }
    const slug = project.slug || project.id;
    const projectUrl = `${origin}/work/${encodeURIComponent(slug)}`;
    const projectTitle = project.seoTitle?.trim() || project.title;
    const projectDesc =
      project.metaDescription?.trim() ||
      project.shortDesc?.trim() ||
      project.fullDesc?.trim() ||
      `Project showcase by ${displayName}.`;
    const projectImg = resolveAbsoluteUrl(project.image, siteImage);
    return {
      title: projectTitle,
      description: projectDesc,
      image: projectImg,
      url: projectUrl,
      ogType: 'article',
      robots: 'index, follow',
      siteName: displayName,
    };
  }

  if (route === 'all-work') {
    return {
      title: `All Work & Case Studies – ${displayName}`,
      description: `Browse websites, e-commerce stores, and digital products designed and built by ${displayName}.`,
      image: siteImage,
      url: `${origin}/work`,
      ogType: 'website',
      robots: 'index, follow',
      siteName: displayName,
    };
  }

  if (route === 'quick-projects') {
    return {
      title: `Quick Projects & Tools – ${displayName}`,
      description: `Explore standalone tools, interactive UI widgets, and rapid product builds by ${displayName}.`,
      image: siteImage,
      url: `${origin}/quick-projects`,
      ogType: 'website',
      robots: 'index, follow',
      siteName: displayName,
    };
  }

  if (route === 'process') {
    return {
      title: `How I Work – 7-Step Process | ${displayName}`,
      description: `Discover ${displayName}’s 7-step collaborative design and development workflow from discovery to launch.`,
      image: siteImage,
      url: `${origin}/how-i-work`,
      ogType: 'website',
      robots: 'index, follow',
      siteName: displayName,
    };
  }

  if (route === 'about') {
    return {
      title: `About ${displayName} – Web Designer & Developer`,
      description: `Learn about ${displayName} — 10+ years of experience, 300+ completed projects, and verified client partnerships.`,
      image: siteImage,
      url: `${origin}/about`,
      ogType: 'website',
      robots: 'index, follow',
      siteName: displayName,
    };
  }

  if (route === 'blog') {
    return {
      title: `Blog & Insights – ${displayName}`,
      description: `Articles on web design, React & TypeScript engineering, technical SEO, AI tools, and real client case studies by ${displayName}.`,
      image: siteImage,
      url: `${origin}/blog`,
      ogType: 'website',
      robots: 'index, follow',
      siteName: displayName,
    };
  }

  // Home ('/')
  return {
    title: `${displayName} — Web Designer & Developer`,
    description:
      siteSettings?.tagline?.trim() ||
      'Professional Web Designer & Developer. I design, build, and animate digital experiences from idea to launch.',
    image: siteImage,
    url: `${origin}/`,
    ogType: 'website',
    robots: 'index, follow',
    siteName: displayName,
  };
}

export function applySeoToDocument(params: {
  route: AppRoute;
  pathname: string;
  project?: Project | null;
  blogPost?: BlogPost | null;
  projects: Project[];
  siteSettings?: SiteSettings | null;
}): void {
  if (typeof document === 'undefined') return;
  const config = getSeoConfigForRoute(params);

  document.title = config.title;
  upsertCanonicalLink(config.url);

  upsertMetaTag('name', 'description', config.description);
  upsertMetaTag('name', 'robots', config.robots);

  // Open Graph tags
  upsertMetaTag('property', 'og:type', config.ogType);
  upsertMetaTag('property', 'og:title', config.title);
  upsertMetaTag('property', 'og:description', config.description);
  upsertMetaTag('property', 'og:url', config.url);
  upsertMetaTag('property', 'og:site_name', config.siteName);
  upsertMetaTag('property', 'og:image', config.image);

  // Twitter Card tags
  upsertMetaTag('name', 'twitter:card', 'summary_large_image');
  upsertMetaTag('name', 'twitter:title', config.title);
  upsertMetaTag('name', 'twitter:description', config.description);
  upsertMetaTag('name', 'twitter:image', config.image);

  syncStructuredDataJsonLd({
    route: params.route,
    canonicalUrl: config.url,
    siteImage: config.image,
    projects: params.projects,
    blogPost: params.blogPost,
    siteSettings: params.siteSettings,
  });
}
