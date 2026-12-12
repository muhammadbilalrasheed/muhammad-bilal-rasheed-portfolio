import fs from 'node:fs';
import path from 'node:path';
import { projectsData } from '../src/data/projects';
import { AppRoute, SITE_URL } from '../src/lib/router';
import {
  buildBlogPostingJsonLd,
  buildHomeJsonLd,
  buildWorkJsonLd,
  DEFAULT_OG_IMAGE,
  getSeoConfigForRoute,
} from '../src/lib/seo';
import { BlogPost, Project } from '../src/types';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const BASE_URL = SITE_URL.replace(/\/+$/, '');
const FIREBASE_PROJECT_ID = 'professional-portfolio-a752e';

function escapeHtml(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeJsonForScript(obj: Record<string, unknown>): string {
  return JSON.stringify(obj).replace(/<\//g, '<\\/');
}

function readFallbackBlogPosts(): BlogPost[] {
  const fallbackPath = path.resolve(process.cwd(), 'src', 'data', 'blogFallback.ts');
  if (!fs.existsSync(fallbackPath)) return [];
  const src = fs.readFileSync(fallbackPath, 'utf8');

  // Map cover image ES import identifiers to /src/assets/images/... paths copied by Vite plugin
  const coverVarMap = new Map<string, string>();
  const importRegex = /import\s+([a-zA-Z0-9_$]+)\s+from\s+['"]\.\.\/assets\/images\/([^'"]+)['"]\s*;/g;
  let imp: RegExpExecArray | null;
  while ((imp = importRegex.exec(src)) !== null) {
    coverVarMap.set(imp[1], `${BASE_URL}/src/assets/images/${imp[2]}`);
  }

  const posts: BlogPost[] = [];
  // Split individual object literals inside BLOG_FALLBACK_POSTS array
  const entryRegex = /\{\s*id:\s*'([^']+)',[\s\S]*?(?=\n\s*\},?\s*(?:\n\s*\{|\n\];))/g;
  let match: RegExpExecArray | null;
  while ((match = entryRegex.exec(src)) !== null) {
    const block = match[0];
    const getSingle = (field: string): string => {
      const r = new RegExp(`${field}:\\s*(?:\\n\\s*)?'((?:\\\\'|[^'])*)'`);
      const m = block.match(r);
      return m ? m[1].replace(/\\'/g, "'") : '';
    };
    const status = getSingle('status');
    if (status !== 'published') continue;

    const slug = getSingle('slug');
    const title = getSingle('title');
    if (!slug || !title) continue;

    const coverVarMatch = block.match(/coverImage:\s*([a-zA-Z0-9_$]+)/);
    const coverStrMatch = block.match(/coverImage:\s*'([^']+)'/);
    const coverImage =
      (coverStrMatch && coverStrMatch[1]) ||
      (coverVarMatch && coverVarMap.get(coverVarMatch[1])) ||
      DEFAULT_OG_IMAGE;

    posts.push({
      id: match[1],
      slug,
      title,
      excerpt: getSingle('excerpt'),
      category: getSingle('category') || 'Article',
      tags: [],
      coverImage,
      content: '',
      featured: /featured:\s*true/.test(block),
      status: 'published',
      author: getSingle('author') || 'Muhammad Bilal Rasheed',
      publishedAt: getSingle('publishedAt') || getSingle('createdAt'),
      createdAt: getSingle('createdAt'),
      seoTitle: getSingle('seoTitle') || undefined,
      seoDescription: getSingle('seoDescription') || undefined,
    });
  }

  return posts;
}

async function fetchPublishedBlogPosts(): Promise<BlogPost[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2500);

  try {
    const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE_PROJECT_ID}/databases/(default)/documents:runQuery`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: 'blogPosts' }],
          where: {
            fieldFilter: {
              field: { fieldPath: 'status' },
              op: 'EQUAL',
              value: { stringValue: 'published' },
            },
          },
          limit: 200,
        },
      }),
      signal: controller.signal,
    });

    if (!res.ok) return readFallbackBlogPosts();

    const rows = (await res.json()) as Array<{
      document?: {
        name?: string;
        fields?: Record<
          string,
          { stringValue?: string; booleanValue?: boolean; timestampValue?: string }
        >;
      };
    }>;

    const posts: BlogPost[] = [];
    for (const row of rows || []) {
      const f = row.document?.fields;
      if (!f || f.status?.stringValue !== 'published') continue;
      const slug = f.slug?.stringValue?.trim();
      const title = f.title?.stringValue?.trim();
      if (!slug || !title) continue;
      const id = row.document?.name?.split('/').pop() || slug;
      posts.push({
        id,
        slug,
        title,
        excerpt: f.excerpt?.stringValue?.trim() || '',
        category: f.category?.stringValue?.trim() || 'Article',
        tags: [],
        coverImage: f.coverImage?.stringValue?.trim() || DEFAULT_OG_IMAGE,
        content: '',
        featured: Boolean(f.featured?.booleanValue),
        status: 'published',
        author: f.author?.stringValue?.trim() || 'Muhammad Bilal Rasheed',
        publishedAt:
          f.publishedAt?.stringValue || f.publishedAt?.timestampValue || f.createdAt?.stringValue,
        createdAt: f.createdAt?.stringValue || f.createdAt?.timestampValue,
        updatedAt: f.updatedAt?.stringValue || f.updatedAt?.timestampValue,
        seoTitle: f.seoTitle?.stringValue?.trim() || undefined,
        seoDescription: f.seoDescription?.stringValue?.trim() || undefined,
      });
    }

    if (posts.length > 0) return posts;
  } catch {
    // Fallback to static published articles
  } finally {
    clearTimeout(timeout);
  }

  return readFallbackBlogPosts();
}

function buildStaticRootShell(params: {
  h1: string;
  eyebrow: string;
  summary: string;
  highlights?: string[];
  links?: Array<{ href: string; label: string }>;
}): string {
  const navLinks = (
    params.links || [
      { href: '/', label: 'Home' },
      { href: '/work', label: 'Selected Work' },
      { href: '/about', label: 'About' },
      { href: '/how-i-work', label: 'How I Work' },
      { href: '/quick-projects', label: 'Quick Projects' },
      { href: '/blog', label: 'Blog' },
    ]
  )
    .map(
      (l) =>
        `<a href="${escapeHtml(l.href)}" class="px-4 py-2 rounded-full bg-white border border-slate-200 text-sm font-bold text-[#111111]">${escapeHtml(l.label)}</a>`
    )
    .join('\n          ');

  const listHtml =
    params.highlights && params.highlights.length > 0
      ? `<ul class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-left mb-8">${params.highlights
          .map(
            (item) =>
              `<li class="p-4 rounded-2xl bg-white border border-slate-200 text-sm font-semibold text-[#111111]">${escapeHtml(item)}</li>`
          )
          .join('')}</ul>`
      : '';

  return `<div class="min-h-screen bg-[#F4F4EE] text-[#111111]">
      <header class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-wrap items-center justify-between gap-4">
        <a href="/" class="text-lg font-black tracking-tight text-[#111111]">Muhammad Bilal Rasheed</a>
        <nav aria-label="Primary navigation" class="flex flex-wrap items-center gap-2">
          ${navLinks}
        </nav>
      </header>
      <main class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <p class="inline-block px-3.5 py-1 rounded-full bg-[#C8F542] text-[#111111] text-xs font-bold uppercase tracking-wider mb-4">${escapeHtml(params.eyebrow)}</p>
        <h1 class="text-4xl sm:text-5xl font-black tracking-tight text-[#111111] mb-4">${escapeHtml(params.h1)}</h1>
        <p class="text-lg text-slate-700 leading-relaxed max-w-3xl mb-8">${escapeHtml(params.summary)}</p>
        ${listHtml}
      </main>
    </div>`;
}

function renderPageHtml(
  templateHtml: string,
  options: {
    route: AppRoute;
    pathname: string;
    projects: Project[];
    project?: Project | null;
    blogPost?: BlogPost | null;
    jsonLd?: Record<string, unknown> | null;
    h1: string;
    eyebrow: string;
    summary: string;
    highlights?: string[];
    links?: Array<{ href: string; label: string }>;
  }
): string {
  const seo = getSeoConfigForRoute({
    route: options.route,
    pathname: options.pathname,
    project: options.project,
    blogPost: options.blogPost,
    projects: options.projects,
    siteSettings: null,
  });

  let html = templateHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(seo.title)}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="robots" content="${escapeHtml(seo.robots)}" />`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapeHtml(seo.url)}" />`
  );

  html = html.replace(
    /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:type" content="${escapeHtml(seo.ogType)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(seo.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${escapeHtml(seo.url)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:site_name"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:site_name" content="${escapeHtml(seo.siteName)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:image" content="${escapeHtml(seo.image)}" />`
  );

  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:image" content="${escapeHtml(seo.image)}" />`
  );

  if (options.jsonLd) {
    const jsonTag = `<script id="structured-data-jsonld" type="application/ld+json">${escapeJsonForScript(
      options.jsonLd
    )}</script>`;
    html = html.replace(
      /<script\s+id="structured-data-jsonld"[^>]*>[\s\S]*?<\/script>/i,
      jsonTag
    );
  } else {
    html = html.replace(
      /\s*<script\s+id="structured-data-jsonld"[^>]*>[\s\S]*?<\/script>/i,
      ''
    );
  }

  const rootShell = buildStaticRootShell({
    h1: options.h1,
    eyebrow: options.eyebrow,
    summary: options.summary,
    highlights: options.highlights,
    links: options.links,
  });

  html = html.replace('<div id="root"></div>', `<div id="root">${rootShell}</div>`);
  return html;
}

function writeRouteFile(relativeOutPath: string, content: string): void {
  const fullOut = path.resolve(DIST_DIR, relativeOutPath);
  fs.mkdirSync(path.dirname(fullOut), { recursive: true });
  fs.writeFileSync(fullOut, content, 'utf8');
}

async function run() {
  const baseIndexPath = path.resolve(DIST_DIR, 'index.html');
  if (!fs.existsSync(baseIndexPath)) {
    throw new Error('dist/index.html not found. Run vite build before prerendering.');
  }

  const templateHtml = fs.readFileSync(baseIndexPath, 'utf8');
  const publishedProjects = projectsData.filter((p) => (p.status || 'published') !== 'draft');
  const publishedBlogs = await fetchPublishedBlogPosts();

  const homeJsonLd = buildHomeJsonLd(publishedProjects, null);
  const workJsonLd = buildWorkJsonLd(publishedProjects, null);

  let generatedCount = 0;

  // 1. Home ('/') -> overwrites dist/index.html cleanly
  writeRouteFile(
    'index.html',
    renderPageHtml(templateHtml, {
      route: 'home',
      pathname: '/',
      projects: publishedProjects,
      jsonLd: homeJsonLd,
      eyebrow: '300+ Projects · 5.0 Top Rated Plus',
      h1: 'Your creative partner. From idea to launch.',
      summary:
        'Muhammad Bilal Rasheed is a Web Designer & Developer designing, building, and animating digital products directly with founders and product teams.',
      highlights: publishedProjects.slice(0, 6).map((p) => `${p.title} — ${p.shortDesc}`),
    })
  );
  generatedCount += 1;

  // 2. All Work ('/work')
  writeRouteFile(
    'work/index.html',
    renderPageHtml(templateHtml, {
      route: 'all-work',
      pathname: '/work',
      projects: publishedProjects,
      jsonLd: workJsonLd,
      eyebrow: 'Portfolio Showcase',
      h1: 'All Work & Case Studies',
      summary:
        'Browse websites, SaaS dashboards, mobile apps, Chrome extensions, and e-commerce storefronts designed and built by Muhammad Bilal Rasheed.',
      highlights: publishedProjects.map((p) => `${p.title} (${p.category})`),
      links: [
        { href: '/', label: 'Home' },
        ...publishedProjects.slice(0, 4).map((p) => ({
          href: `/work/${encodeURIComponent(p.slug || p.id)}`,
          label: p.title.split(/\s[–—]\s/)[0] || p.title,
        })),
        { href: '/blog', label: 'Blog' },
      ],
    })
  );
  generatedCount += 1;

  // 3. About ('/about')
  writeRouteFile(
    'about/index.html',
    renderPageHtml(templateHtml, {
      route: 'about',
      pathname: '/about',
      projects: publishedProjects,
      jsonLd: homeJsonLd,
      eyebrow: '10+ Years Experience',
      h1: 'About Muhammad Bilal Rasheed',
      summary:
        'Web designer and frontend developer partnering 1-on-1 with founders and product teams across Karachi, Dubai, and global startups to deliver 300+ projects.',
    })
  );
  generatedCount += 1;

  // 4. How I Work ('/how-i-work' + alias '/process')
  for (const outRel of ['how-i-work/index.html', 'process/index.html']) {
    writeRouteFile(
      outRel,
      renderPageHtml(templateHtml, {
        route: 'process',
        pathname: '/how-i-work',
        projects: publishedProjects,
        jsonLd: null,
        eyebrow: '7-Step Process',
        h1: 'How I Work & Process',
        summary:
          'A transparent 7-step design and engineering workflow from discovery and wireframes to interactive React builds, QA, and launch.',
      })
    );
    generatedCount += 1;
  }

  // 5. Quick Projects ('/quick-projects')
  writeRouteFile(
    'quick-projects/index.html',
    renderPageHtml(templateHtml, {
      route: 'quick-projects',
      pathname: '/quick-projects',
      projects: publishedProjects,
      jsonLd: null,
      eyebrow: 'Tools & Rapid Builds',
      h1: 'Quick Projects & Utilities',
      summary:
        'Standalone web utilities, UI components, branding kits, and focused digital products shipped rapidly by Muhammad Bilal Rasheed.',
    })
  );
  generatedCount += 1;

  // 6. Blog Index ('/blog')
  writeRouteFile(
    'blog/index.html',
    renderPageHtml(templateHtml, {
      route: 'blog',
      pathname: '/blog',
      projects: publishedProjects,
      jsonLd: null,
      eyebrow: 'Articles & Insights',
      h1: 'Blog & Insights by Muhammad Bilal Rasheed',
      summary:
        'Practical articles on web design systems, React & TypeScript engineering, Core Web Vitals, technical SEO, and real client case studies.',
      highlights: publishedBlogs.slice(0, 6).map((b) => `${b.title} (${b.category})`),
      links: [
        { href: '/', label: 'Home' },
        { href: '/work', label: 'Selected Work' },
        ...publishedBlogs.slice(0, 4).map((b) => ({
          href: `/blog/${encodeURIComponent(b.slug)}`,
          label: b.title,
        })),
      ],
    })
  );
  generatedCount += 1;

  // 7. Each Project Case Study ('/work/<slug>')
  for (const project of publishedProjects) {
    const slug = project.slug || project.id;
    writeRouteFile(
      `work/${slug}/index.html`,
      renderPageHtml(templateHtml, {
        route: 'project-detail',
        pathname: `/work/${slug}`,
        projects: publishedProjects,
        project,
        jsonLd: null,
        eyebrow: project.originalCategory || project.category,
        h1: project.title,
        summary: project.metaDescription || project.shortDesc || project.fullDesc || project.title,
        highlights: project.deliverables || project.metrics,
      })
    );
    generatedCount += 1;
  }

  // 8. Each Published Blog Article ('/blog/<slug>') — drafts strictly excluded
  for (const post of publishedBlogs) {
    const canonicalUrl = `${BASE_URL}/blog/${encodeURIComponent(post.slug)}`;
    const articleJsonLd = buildBlogPostingJsonLd(post, canonicalUrl, DEFAULT_OG_IMAGE, null);
    writeRouteFile(
      `blog/${post.slug}/index.html`,
      renderPageHtml(templateHtml, {
        route: 'blog-post',
        pathname: `/blog/${post.slug}`,
        projects: publishedProjects,
        blogPost: post,
        jsonLd: articleJsonLd,
        eyebrow: post.category || 'Article',
        h1: post.title,
        summary: post.seoDescription || post.excerpt || post.title,
      })
    );
    generatedCount += 1;
  }

  // 9. Admin Routes ('/admin' & '/admin/login') — explicit noindex, nofollow
  for (const adminRoute of [
    { out: 'admin/index.html', route: 'admin' as AppRoute, path: '/admin' },
    { out: 'admin/login/index.html', route: 'admin-login' as AppRoute, path: '/admin/login' },
  ]) {
    writeRouteFile(
      adminRoute.out,
      renderPageHtml(templateHtml, {
        route: adminRoute.route,
        pathname: adminRoute.path,
        projects: publishedProjects,
        jsonLd: null,
        eyebrow: 'Restricted Area',
        h1: 'Admin Portal',
        summary: 'Portfolio administration portal.',
        links: [{ href: '/', label: 'Back to Home' }],
      })
    );
    generatedCount += 1;
  }

  // 10. Static 404 Page ('dist/404.html') — explicit noindex, follow
  writeRouteFile(
    '404.html',
    renderPageHtml(templateHtml, {
      route: 'not-found',
      pathname: '/404',
      projects: publishedProjects,
      jsonLd: null,
      eyebrow: '404 · Page Not Found',
      h1: 'Page Not Found',
      summary: 'The requested page could not be found. Browse selected work or return home.',
      links: [
        { href: '/', label: 'Back to Home' },
        { href: '/work', label: 'Selected Work' },
        { href: '/blog', label: 'Blog' },
      ],
    })
  );
  generatedCount += 1;

  console.log(
    `Prerendered ${generatedCount} static route HTML files in dist/ (${publishedProjects.length} projects, ${publishedBlogs.length} published blog articles, admin noindex, 404.html).`
  );
}

run().catch((err) => {
  console.error('Failed to prerender static routes:', err);
  process.exit(1);
});
