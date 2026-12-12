// Firestore Data Models matching existing site data and administrative schema

export type ProjectCategory =
  | 'Websites'
  | 'Apps'
  | 'Products'
  | 'Ecommerce'
  | 'Branding'
  | 'Dashboards'
  | string;

export interface ProjectChapter {
  title: string;
  desc: string;
}

export interface ProjectUserFlow {
  user: string;
  system: string;
  marker?: string;
}

export interface ProjectResult {
  stat: string;
  label: string;
}

export interface Project {
  id: string;
  title: string;
  seoTitle?: string;
  metaDescription?: string;
  slug?: string;
  subtitle?: string;
  category: ProjectCategory;
  originalCategory?: string;
  description?: string;
  shortDesc?: string;
  fullDesc?: string;
  image?: string;
  logo?: string;
  liveUrl?: string;
  githubUrl?: string;
  gradient?: string;
  accentColor?: string;
  stats?: string[] | ProjectResult[];
  metrics?: string[];
  tags: string[];
  client?: string;
  duration?: string;
  year?: string;
  industry?: string;
  servicesProvided?: string[];
  overviewP1?: string;
  overviewP2?: string;
  challengeHeading?: string;
  challengeDesc?: string;
  challengeFlex?: string[];
  challengeStay?: string[];
  deliverables?: string[];
  toolsRow?: string[];
  chapters?: ProjectChapter[];
  userFlow?: ProjectUserFlow[];
  results?: ProjectResult[];
  outcome?: string;
  takeaway?: string;
  reviewText?: string;
  reviewAuthor?: string;
  reviewRole?: string;
  quickType?: boolean;
  featured?: boolean;
  order?: number;
  status?: 'published' | 'draft';
  createdAt?: string | number | Date;
  updatedAt?: string | number | Date;
}

export interface QuickProject {
  id: string;
  title: string;
  slug?: string;
  subtitle?: string;
  category: string;
  description?: string;
  shortDesc?: string;
  fullDesc?: string;
  image?: string;
  gradient?: string;
  accentColor?: string;
  metrics?: string[];
  tags: string[];
  client?: string;
  duration?: string;
  year?: string;
  industry?: string;
  servicesProvided?: string[];
  deliverables?: string[];
  toolsRow?: string[];
  chapters?: ProjectChapter[];
  userFlow?: ProjectUserFlow[];
  results?: ProjectResult[];
  reviewText?: string;
  reviewAuthor?: string;
  reviewRole?: string;
  featured?: boolean;
  order?: number;
  status?: 'published' | 'draft';
  link?: string;
  createdAt?: string | number | Date;
  updatedAt?: string | number | Date;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  company?: string;
  photo?: string;
  rating: number;
  text: string;
  featured?: boolean;
  order?: number;
  date?: string;
  status?: 'published' | 'draft';
  createdAt?: string | number | Date;
  updatedAt?: string | number | Date;
}

export interface Service {
  id?: string;
  title: string;
  subtitle: string;
  desc: string;
  description?: string;
  whatYouGet: string[];
  icon?: string;
  price?: string;
  link?: string;
  status?: 'published' | 'draft';
  featured?: boolean;
  order?: number;
  createdAt?: string | number | Date;
  updatedAt?: string | number | Date;
}

export interface Faq {
  id?: string;
  q: string;
  a: string;
  question?: string;
  answer?: string;
  status?: 'published' | 'draft';
  order?: number;
  createdAt?: string | number | Date;
  updatedAt?: string | number | Date;
}

export interface SiteSocialLink {
  platform: string;
  url: string;
}

export interface SiteSettings {
  id?: string;
  name: string;
  title: string;
  headline: string;
  tagline: string;
  bio: string;
  avatar?: string;
  phone?: string;
  location?: string;
  yearsExperience?: string;
  footerText?: string;
  availability: string;
  rating: string;
  projectsCompleted: string;
  contactEmail: string;
  upworkUrl?: string;
  socialLinks?: SiteSocialLink[];
  stats?: Record<string, string | number>;
  updatedAt?: string | number | Date;
}

export interface ContactMessage {
  id?: string;
  name: string;
  email: string;
  subject?: string;
  service?: string;
  services?: string[];
  budget?: string;
  message: string;
  read?: boolean;
  replied?: boolean;
  repliedAt?: string | number | Date;
  status?: 'new' | 'read' | 'replied' | 'archived';
  createdAt: string | number | Date;
  updatedAt?: string | number | Date;
}

export type UserRole = 'admin' | 'editor' | 'viewer';

export interface AppUser {
  id?: string;
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  blocked?: boolean;
  status?: 'active' | 'blocked';
  photoURL?: string;
  createdAt?: string | number | Date;
  lastLoginAt?: string | number | Date;
  updatedAt?: string | number | Date;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  category: string;
  tags: string[];
  coverImage: string;
  content: string;
  featured?: boolean;
  status: 'published' | 'draft';
  seoTitle?: string;
  seoDescription?: string;
  publishedAt?: string | number | Date;
  createdAt?: string | number | Date;
  updatedAt?: string | number | Date;
  readingTime?: number;
  views?: number;
  author?: string;
}

export interface NewsletterSubscriber {
  id?: string;
  email: string;
  source?: string;
  status?: 'active' | 'unsubscribed';
  createdAt: string | number | Date;
}

