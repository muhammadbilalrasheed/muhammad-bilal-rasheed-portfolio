import fs from 'node:fs';
import path from 'node:path';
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

const staticPages: SitemapEntry[] = [
  { path: '/', changefreq: 'weekly', priority: '1.0' },
  { path: '/work', changefreq: 'weekly', priority: '0.9' },
  { path: '/about', changefreq: 'monthly', priority: '0.8' },
  { path: '/how-i-work', changefreq: 'monthly', priority: '0.8' },
  { path: '/quick-projects', changefreq: 'monthly', priority: '0.7' },
];

const projectPages: SitemapEntry[] = projectsData
  .filter((p) => (p.status || 'published') !== 'draft')
  .map((project) => {
    const slug = project.slug || project.id;
    return {
      path: `/work/${encodeURIComponent(slug)}`,
      changefreq: 'monthly',
      priority: project.featured ? '0.85' : '0.75',
    };
  });

const allEntries = [...staticPages, ...projectPages];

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
  `Generated ${outputPath} with ${allEntries.length} URLs (${projectPages.length} project routes).`
);
