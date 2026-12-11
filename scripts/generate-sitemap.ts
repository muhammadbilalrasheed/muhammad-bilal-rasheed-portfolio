import fs from 'node:fs';
import path from 'node:path';
import { APP_ROUTES } from '../src/lib/router';
import { projectsData } from '../src/data/projects';

const RAW_SITE_URL =
  process.env.VITE_SITE_URL || 'https://offibilal.vercel.app';
const SITE_URL = RAW_SITE_URL.replace(/\/+$/, '');
const TODAY = new Date().toISOString().split('T')[0];

interface SitemapEntry {
  path: string;
  changefreq: string;
  priority: string;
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

const publishedProjects = projectsData.filter(
  (p) => (p.status || 'published') !== 'draft'
);

const allEntries: SitemapEntry[] = [];
const seenPaths = new Set<string>();

for (const def of APP_ROUTES) {
  if (!def.indexable || isExcludedPath(def.path)) {
    continue;
  }

  if (def.dynamic && def.path.includes(':slug')) {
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
    <loc>${SITE_URL}${entry.path}</loc>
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
  `Generated ${outputPath} with ${allEntries.length} URLs from APP_ROUTES (${publishedProjects.length} project routes).`
);
