export const SITE_URL = 'https://muhammadbilalrasheed.online';

export type PublicRoute =
  | 'home'
  | 'about'
  | 'all-work'
  | 'quick-projects'
  | 'process'
  | 'blog'
  | 'blog-post'
  | 'project-detail'
  | 'not-found';

export type AppRoute = PublicRoute | 'admin' | 'admin-login';

export interface RouteDefinition {
  route: AppRoute;
  path: string;
  aliases?: string[];
  dynamic?: boolean;
  prefixMatch?: boolean;
  indexable: boolean;
  changefreq?:
    | 'always'
    | 'hourly'
    | 'daily'
    | 'weekly'
    | 'monthly'
    | 'yearly'
    | 'never';
  priority?: string;
}

export const APP_ROUTES: RouteDefinition[] = [
  {
    route: 'home',
    path: '/',
    indexable: true,
    changefreq: 'weekly',
    priority: '1.0',
  },
  {
    route: 'all-work',
    path: '/work',
    indexable: true,
    changefreq: 'weekly',
    priority: '0.9',
  },
  {
    route: 'about',
    path: '/about',
    indexable: true,
    changefreq: 'monthly',
    priority: '0.8',
  },
  {
    route: 'process',
    path: '/how-i-work',
    aliases: ['/process'],
    indexable: true,
    changefreq: 'monthly',
    priority: '0.8',
  },
  {
    route: 'quick-projects',
    path: '/quick-projects',
    indexable: true,
    changefreq: 'monthly',
    priority: '0.7',
  },
  {
    route: 'blog',
    path: '/blog',
    indexable: true,
    changefreq: 'weekly',
    priority: '0.9',
  },
  {
    route: 'blog-post',
    path: '/blog/:slug',
    dynamic: true,
    indexable: true,
    changefreq: 'monthly',
    priority: '0.8',
  },
  {
    route: 'project-detail',
    path: '/work/:slug',
    dynamic: true,
    indexable: true,
    changefreq: 'monthly',
    priority: '0.85',
  },
  {
    route: 'admin-login',
    path: '/admin/login',
    prefixMatch: true,
    indexable: false,
  },
  {
    route: 'admin',
    path: '/admin',
    prefixMatch: true,
    indexable: false,
  },
];

export interface ParsedRoute {
  route: AppRoute;
  projectSlug?: string;
  blogSlug?: string;
}

export function normalizePathname(pathname: string): string {
  const clean = (pathname || '/').split('?')[0].split('#')[0];
  if (clean.length > 1 && clean.endsWith('/')) {
    return clean.slice(0, -1);
  }
  return clean || '/';
}

const prefixRoutesBySpecificity = APP_ROUTES.filter((r) => r.prefixMatch).sort(
  (a, b) => b.path.length - a.path.length
);

export function parseAppRoute(pathname: string): ParsedRoute {
  const path = normalizePathname(pathname);
  const lower = path.toLowerCase();

  for (const def of prefixRoutesBySpecificity) {
    const defLower = def.path.toLowerCase();
    if (lower === defLower || lower.startsWith(`${defLower}/`)) {
      return { route: def.route };
    }
  }

  for (const def of APP_ROUTES) {
    if (!def.dynamic) continue;
    const paramIndex = def.path.indexOf('/:');
    if (paramIndex === -1) continue;
    const basePrefix = `${def.path.slice(0, paramIndex).toLowerCase()}/`;
    if (lower.startsWith(basePrefix)) {
      const slug = decodeURIComponent(path.slice(basePrefix.length))
        .split('/')[0]
        .trim();
      if (def.route === 'blog-post') {
        return slug ? { route: 'blog-post', blogSlug: slug } : { route: 'blog' };
      }
      if (slug) {
        return { route: def.route, projectSlug: slug };
      }
      return { route: 'all-work' };
    }
  }

  for (const def of APP_ROUTES) {
    if (def.dynamic || def.prefixMatch) continue;
    if (
      def.path.toLowerCase() === lower ||
      def.aliases?.some((alias) => alias.toLowerCase() === lower)
    ) {
      return { route: def.route };
    }
  }

  return { route: 'not-found' };
}

export function getPathForPublicRoute(page: PublicRoute, slug?: string): string {
  const def = APP_ROUTES.find((r) => r.route === page);
  if (!def) return '/';
  if (def.dynamic && def.path.includes(':slug')) {
    if (slug) {
      return def.path.replace(':slug', encodeURIComponent(slug));
    }
    return page === 'blog-post' ? '/blog' : '/work';
  }
  return def.path;
}
