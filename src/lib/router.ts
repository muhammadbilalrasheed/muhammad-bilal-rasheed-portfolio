export type PublicRoute =
  | 'home'
  | 'about'
  | 'all-work'
  | 'quick-projects'
  | 'process'
  | 'project-detail';

export type AppRoute = PublicRoute | 'admin' | 'admin-login';

export interface ParsedRoute {
  route: AppRoute;
  projectSlug?: string;
}

export function normalizePathname(pathname: string): string {
  const clean = (pathname || '/').split('?')[0].split('#')[0];
  if (clean.length > 1 && clean.endsWith('/')) {
    return clean.slice(0, -1);
  }
  return clean || '/';
}

export function parseAppRoute(pathname: string): ParsedRoute {
  const path = normalizePathname(pathname);
  const lower = path.toLowerCase();

  if (lower === '/admin/login' || lower.startsWith('/admin/login/')) {
    return { route: 'admin-login' };
  }
  if (lower === '/admin' || lower.startsWith('/admin/')) {
    return { route: 'admin' };
  }
  if (lower === '/about') {
    return { route: 'about' };
  }
  if (lower === '/work') {
    return { route: 'all-work' };
  }
  if (lower.startsWith('/work/')) {
    const slug = decodeURIComponent(path.slice('/work/'.length)).split('/')[0].trim();
    if (slug) {
      return { route: 'project-detail', projectSlug: slug };
    }
    return { route: 'all-work' };
  }
  if (lower === '/quick-projects') {
    return { route: 'quick-projects' };
  }
  if (lower === '/how-i-work' || lower === '/process') {
    return { route: 'process' };
  }
  return { route: 'home' };
}

export function getPathForPublicRoute(page: PublicRoute, projectSlug?: string): string {
  switch (page) {
    case 'about':
      return '/about';
    case 'all-work':
      return '/work';
    case 'quick-projects':
      return '/quick-projects';
    case 'process':
      return '/how-i-work';
    case 'project-detail':
      return projectSlug ? `/work/${encodeURIComponent(projectSlug)}` : '/work';
    case 'home':
    default:
      return '/';
  }
}
