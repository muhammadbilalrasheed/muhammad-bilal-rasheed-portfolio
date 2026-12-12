import fs from 'node:fs';
import path from 'node:path';
import { APP_ROUTES, SITE_URL } from '../src/lib/router';
import { projectsData } from '../src/data/projects';

const BASE_SITE_URL = SITE_URL.replace(/\/+$/, '');
const TODAY = new Date().toISOString().split('T')[0];
const FIREBASE_PROJECT_ID = 'professional-portfolio-a752e';

interface SitemapEntry {
  path: string;
  changefreq: string;
  priority: string;
}

interface SitemapBlogEntry {
  slug: string;
  featured?: boolean;
}

function isExcludedPath(routePath: string): boolean {
  const lower = routePath.toLowerCase();
  return (
    lower === '/admin' ||
    lower.startsWith('/admin/') ||
    lower.includes('*') ||
    lower === '/404'
  );
}

function readFallbackBlogEntries(): SitemapBlogEntry[] {
  const fallbackPath = path.resolve(process.cwd(), 'src', 'data', 'blogFallback.ts');
  if (!fs.existsSync(fallbackPath)) return [];

  const source = fs.readFileSync(fallbackPath, 'utf8');
  const entries: SitemapBlogEntry[] = [];
  const blockRegex = /\{\s*id:\s*'([^']+)'[\s\S]*?slug:\s*'([^']+)'[\s\S]*?featured:\s*(true|false)[\s\S]*?status:\s*'([^']+)'/g;

  let match: RegExpExecArray | null;
  while ((match = blockRegex.exec(source)) !== null) {
    const slug = match[2]?.trim();
    const featured = match[3] === 'true';
    const status = match[4]?.trim();
    if (slug && status === 'published') {
      entries.push({ slug, featured });
    }
  }

  return entries;
}

async function fetchPublishedBlogEntries(): Promise<SitemapBlogEntry[]> {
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
    if (!res.ok) {
      return readFallbackBlogEntries();
    }

    const rows = (await res.json()) as Array<{
      document?: {
        fields?: {
          slug?: { stringValue?: string };
          status?: { stringValue?: string };
          featured?: { booleanValue?: boolean };
        };
      };
    }>;

    const firestorePosts: SitemapBlogEntry[] = [];
    for (const row of rows || []) {
      const fields = row.document?.fields;
      const status = fields?.status?.stringValue;
      const slug = fields?.slug?.stringValue?.trim();
      if (status === 'published' && slug) {
        firestorePosts.push({
          slug,
          featured: Boolean(fields?.featured?.booleanValue),
        });
      }
    }

    if (firestorePosts.length > 0) {
      return firestorePosts;
    }
  } catch {
    // Offline build or Firestore unavailable -> use fallback slugs cleanly
  } finally {
    clearTimeout(timeout);
  }

  return readFallbackBlogEntries();
}

async function generateSitemap() {
  const publishedProjects = projectsData.filter(
    (p) => (p.status || 'published') !== 'draft'
  );
  const publishedBlogPosts = await fetchPublishedBlogEntries();

  const allEntries: SitemapEntry[] = [];
  const seenPaths = new Set<string>();

  for (const def of APP_ROUTES) {
    if (!def.indexable || isExcludedPath(def.path)) {
      continue;
    }

    if (def.dynamic && def.path.includes(':slug')) {
      if (def.route === 'project-detail') {
        for (const project of publishedProjects) {
          const slug = project.slug || project.id;
          const expandedPath = def.path.replace(':slug', encodeURIComponent(slug));
          if (seenPaths.has(expandedPath) || isExcludedPath(expandedPath)) {
            continue;
          }
          seenPaths.add(expandedPath);
          allEntries.push({
            path: expandedPath,
            changefreq: def.changefreq || 'monthly',
            priority: project.featured ? '0.85' : '0.75',
          });
        }
        continue;
      }

      if (def.route === 'blog-post') {
        for (const post of publishedBlogPosts) {
          const expandedPath = def.path.replace(':slug', encodeURIComponent(post.slug));
          if (seenPaths.has(expandedPath) || isExcludedPath(expandedPath)) {
            continue;
          }
          seenPaths.add(expandedPath);
          allEntries.push({
            path: expandedPath,
            changefreq: def.changefreq || 'monthly',
            priority: post.featured ? '0.85' : '0.8',
          });
        }
        continue;
      }
    }

    if (def.path.includes(':')) {
      continue;
    }

    if (seenPaths.has(def.path)) {
      continue;
    }

    seenPaths.add(def.path);
    allEntries.push({
      path: def.path,
      changefreq: def.changefreq || 'monthly',
      priority: def.priority || '0.7',
    });
  }

  const xmlLines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...allEntries.map(
      (entry) => `  <url>
    <loc>${BASE_SITE_URL}${entry.path}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
    ),
    '</urlset>',
    '',
  ];

  const outputPath = path.resolve(process.cwd(), 'public', 'sitemap.xml');
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, xmlLines.join('\n'), 'utf8');

  console.log(
    `Generated ${outputPath} with ${allEntries.length} URLs from APP_ROUTES (${publishedProjects.length} project routes, ${publishedBlogPosts.length} blog post routes).`
  );
}

generateSitemap();
