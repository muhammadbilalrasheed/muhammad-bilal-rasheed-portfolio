import { Project, SiteSettings } from '../types';
import { AppRoute } from './router';

export const DEFAULT_SITE_URL = 'https://offibilal.vercel.app';
export const DEFAULT_OG_IMAGE =
  'https://res.cloudinary.com/dpxc652k4/image/upload/v1784552524/projects/Screenshot_2026-07-20_175618_jof2b4.png';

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
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return DEFAULT_SITE_URL;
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

export function buildHomeJsonLd(
  projects: Project[],
  siteSettings?: SiteSettings | null
): Record<string, unknown> {
  const origin = getSiteOrigin();
  const displayName = getDisplayName(siteSettings);
  const avatar = siteSettings?.avatar?.trim() || undefined;
  const socialUrls = (siteSettings?.socialLinks || [])
    .map((l) => l.url?.trim())
    .filter(Boolean);

  const publishedProjects = projects.filter(
    (p) => (p.status || 'published') !== 'draft'
  );

  const personNode: Record<string, unknown> = {
    '@type': 'Person',
    '@id': `${origin}/#person`,
    name: displayName,
    url: `${origin}/`,
    jobTitle: siteSettings?.title?.trim() || 'Web Designer & Developer',
    description:
      siteSettings?.bio?.trim() ||
      'Web designer and developer partnering directly with founders and product teams to design, build, and launch digital products.',
    ...(avatar ? { image: avatar } : {}),
    ...(socialUrls.length > 0 ? { sameAs: socialUrls } : {}),
  };

  const itemListNode: Record<string, unknown> = {
    '@type': 'ItemList',
    '@id': `${origin}/#portfolio`,
    name: `Selected Work & Portfolio Projects — ${displayName}`,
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

  return {
    '@context': 'https://schema.org',
    '@graph': [personNode, itemListNode],
  };
}

function syncHomeJsonLd(
  enabled: boolean,
  projects: Project[],
  siteSettings?: SiteSettings | null
): void {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById('structured-data-jsonld');

  if (!enabled) {
    if (existing) {
      existing.remove();
    }
    return;
  }

  const jsonLd = buildHomeJsonLd(projects, siteSettings);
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
  projects: Project[];
  siteSettings?: SiteSettings | null;
}): SeoConfig {
  const { route, pathname, project, projects, siteSettings } = params;
  const origin = getSiteOrigin();
  const displayName = getDisplayName(siteSettings);
  const cleanPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const fullUrl = `${origin}${cleanPath}`;
  const siteImage =
    siteSettings?.avatar?.trim() ||
    projects.find((p) => p.image)?.image ||
    DEFAULT_OG_IMAGE;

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

  if (route === 'project-detail' && project) {
    const projectTitle = project.seoTitle?.trim() || project.title;
    const projectDesc =
      project.metaDescription?.trim() ||
      project.shortDesc?.trim() ||
      project.fullDesc?.trim() ||
      `Project showcase by ${displayName}.`;
    const projectImg = project.image?.trim() || siteImage;
    return {
      title: projectTitle,
      description: projectDesc,
      image: projectImg,
      url: fullUrl,
      ogType: 'article',
      robots: 'index, follow',
      siteName: displayName,
    };
  }

  if (route === 'all-work') {
    return {
      title: `All Work & Case Studies – ${displayName}`,
      description: `Browse websites, e-commerce stores, and digital products designed and built by ${displayName}.`,
      image: projects.find((p) => p.image)?.image || siteImage,
      url: fullUrl,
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
      url: fullUrl,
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
      url: fullUrl,
      ogType: 'website',
      robots: 'index, follow',
      siteName: displayName,
    };
  }

  if (route === 'about') {
    return {
      title: `About ${displayName} – Web Designer & Developer`,
      description: `Learn about ${displayName} — 10+ years of experience, 300+ completed projects, and Top Rated Plus track record.`,
      image: siteImage,
      url: fullUrl,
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
    url: fullUrl,
    ogType: 'website',
    robots: 'index, follow',
    siteName: displayName,
  };
}

export function applySeoToDocument(params: {
  route: AppRoute;
  pathname: string;
  project?: Project | null;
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

  // JSON-LD structured data (Person + ItemList) on the home page
  syncHomeJsonLd(params.route === 'home', params.projects, params.siteSettings);
}
