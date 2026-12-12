import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  query,
  setDoc,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';
import { BlogPost } from '../types';
import { BLOG_FALLBACK_POSTS } from '../data/blogFallback';

export const BLOG_DEFAULT_CATEGORIES = [
  'Web Design',
  'Development',
  'SEO & Growth',
  'AI Tools',
  'Freelancing',
  'Case Studies',
] as const;

export interface BlogPostsResult {
  posts: BlogPost[];
  isFallback: boolean;
}

/**
 * Compute estimated reading time in minutes (at ~200 words per minute).
 */
export function computeReadingTime(content: string): number {
  const plainText = (content || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/[#>*_`[\]()]/g, ' ')
    .trim();
  if (!plainText) return 1;
  const wordCount = plainText.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(wordCount / 200));
}

/**
 * Safely convert ISO string, number, Date, or Firestore Timestamp-like object into epoch ms.
 */
export function toMillis(value: unknown): number {
  if (!value) return 0;
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? 0 : value.getTime();
  if (
    typeof value === 'object' &&
    value !== null &&
    'toDate' in value &&
    typeof (value as { toDate: () => Date }).toDate === 'function'
  ) {
    const d = (value as { toDate: () => Date }).toDate();
    return Number.isNaN(d.getTime()) ? 0 : d.getTime();
  }
  if (typeof value === 'string') {
    const parsed = new Date(value).getTime();
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

export function getPostTimestamp(post: BlogPost): number {
  return toMillis(post.publishedAt) || toMillis(post.createdAt);
}

export function formatBlogDate(value: unknown): string {
  const ms = toMillis(value);
  if (!ms) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(ms));
}

export function normalizeBlogSlug(value: string): string {
  return (value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

export function isValidBlogSlug(slug: string): boolean {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug.trim());
}

function normalizeBlogPost(id: string, raw: Partial<BlogPost>): BlogPost {
  const content = typeof raw.content === 'string' ? raw.content : '';
  const parsedReadingTime =
    typeof raw.readingTime === 'number' && Number.isFinite(raw.readingTime) && raw.readingTime > 0
      ? Math.round(raw.readingTime)
      : computeReadingTime(content);

  const tags = Array.isArray(raw.tags)
    ? raw.tags.map((t) => String(t).trim()).filter(Boolean)
    : [];

  return {
    id,
    title: (raw.title || 'Untitled Article').trim(),
    slug: normalizeBlogSlug(raw.slug || raw.title || id) || id,
    excerpt: (raw.excerpt || '').trim(),
    category: (raw.category || 'General').trim(),
    tags,
    coverImage: (raw.coverImage || '').trim(),
    content,
    featured: Boolean(raw.featured),
    status: raw.status === 'published' ? 'published' : 'draft',
    seoTitle: raw.seoTitle?.trim() || undefined,
    seoDescription: raw.seoDescription?.trim() || undefined,
    publishedAt: raw.publishedAt || raw.createdAt || new Date().toISOString(),
    createdAt: raw.createdAt || raw.publishedAt || new Date().toISOString(),
    updatedAt: raw.updatedAt,
    readingTime: parsedReadingTime,
    views: typeof raw.views === 'number' && Number.isFinite(raw.views) ? raw.views : undefined,
    author: raw.author?.trim() || 'Muhammad Bilal Rasheed',
  };
}

/**
 * Fetch all published blog posts from Firestore `blogPosts`.
 * Uses `where('status', '==', 'published')` so Firestore Security Rules allow public reads
 * while keeping draft documents strictly private.
 * - If Firestore returns 1+ published posts, ONLY those real posts are returned (never mixed with fallback).
 * - If Firestore returns 0 published posts or fails, falls back cleanly to the 12 sample posts.
 */
export async function getPublishedBlogPosts(): Promise<BlogPostsResult> {
  try {
    const q = query(collection(db, 'blogPosts'), where('status', '==', 'published'));
    const snapshot = await getDocs(q);
    const published = snapshot.docs
      .map((d) => normalizeBlogPost(d.id, d.data() as Partial<BlogPost>))
      .filter((post) => post.status === 'published')
      .sort((a, b) => getPostTimestamp(b) - getPostTimestamp(a));

    if (published.length > 0) {
      return { posts: published, isFallback: false };
    }
  } catch (err) {
    console.warn('Error fetching published blogPosts from Firestore, falling back to sample posts:', err);
  }

  return {
    posts: BLOG_FALLBACK_POSTS.map((post) => ({
      ...post,
      readingTime: post.readingTime ?? computeReadingTime(post.content),
    })),
    isFallback: true,
  };
}

/**
 * Fetch ALL blog posts (published + drafts) for the Admin portal.
 * Does NOT fall back to sample data so admin sees exact Firestore state.
 */
export async function getAdminBlogPosts(): Promise<BlogPost[]> {
  const snapshot = await getDocs(collection(db, 'blogPosts'));
  return snapshot.docs
    .map((d) => normalizeBlogPost(d.id, d.data() as Partial<BlogPost>))
    .sort((a, b) => getPostTimestamp(b) - getPostTimestamp(a));
}

async function ensureUniqueBlogSlug(slug: string, excludeId?: string): Promise<void> {
  const snapshot = await getDocs(collection(db, 'blogPosts'));
  const lowerSlug = slug.toLowerCase();
  const conflict = snapshot.docs.find((d) => {
    if (excludeId && d.id === excludeId) return false;
    const data = d.data() as Partial<BlogPost>;
    const existingSlug = normalizeBlogSlug(data.slug || d.id);
    return existingSlug === lowerSlug || d.id.toLowerCase() === lowerSlug;
  });

  if (conflict) {
    throw new Error(`A blog post with the slug "${slug}" already exists. Please choose a unique URL slug.`);
  }
}

/**
 * Create a new blog post in Firestore `blogPosts`.
 */
export async function createBlogPost(
  postData: Omit<BlogPost, 'id'>,
  customId?: string
): Promise<string> {
  const cleanSlug = normalizeBlogSlug(customId || postData.slug || postData.title);
  if (!cleanSlug || !isValidBlogSlug(cleanSlug)) {
    throw new Error('Please provide a valid lowercase hyphenated URL slug (letters, numbers, hyphens).');
  }

  await ensureUniqueBlogSlug(cleanSlug);

  const now = new Date().toISOString();
  const content = typeof postData.content === 'string' ? postData.content : '';
  const cleanData: Record<string, unknown> = {
    ...postData,
    title: postData.title.trim(),
    slug: cleanSlug,
    excerpt: (postData.excerpt || '').trim(),
    category: (postData.category || 'Web Design').trim(),
    tags: Array.isArray(postData.tags) ? postData.tags : [],
    coverImage: (postData.coverImage || '').trim(),
    content,
    featured: Boolean(postData.featured),
    status: postData.status === 'published' ? 'published' : 'draft',
    readingTime: computeReadingTime(content),
    publishedAt: postData.publishedAt || now,
    createdAt: now,
    updatedAt: now,
    author: (postData.author || 'Muhammad Bilal Rasheed').trim(),
  };

  Object.keys(cleanData).forEach((key) => {
    if (cleanData[key] === undefined) {
      delete cleanData[key];
    }
  });

  await setDoc(doc(db, 'blogPosts', cleanSlug), cleanData);
  return cleanSlug;
}

/**
 * Update an existing blog post in Firestore `blogPosts`.
 */
export async function updateBlogPost(
  postId: string,
  postData: Partial<BlogPost>
): Promise<void> {
  if (postData.slug !== undefined) {
    const cleanSlug = normalizeBlogSlug(postData.slug);
    if (!cleanSlug || !isValidBlogSlug(cleanSlug)) {
      throw new Error('Please provide a valid lowercase hyphenated URL slug (letters, numbers, hyphens).');
    }
    await ensureUniqueBlogSlug(cleanSlug, postId);
    postData.slug = cleanSlug;
  }

  const now = new Date().toISOString();
  const cleanData: Record<string, unknown> = {
    ...postData,
    updatedAt: now,
  };

  if (typeof postData.content === 'string') {
    cleanData.readingTime = computeReadingTime(postData.content);
  }

  delete cleanData.id;
  delete cleanData.createdAt;
  Object.keys(cleanData).forEach((key) => {
    if (cleanData[key] === undefined) {
      delete cleanData[key];
    }
  });

  await setDoc(doc(db, 'blogPosts', postId), cleanData, { merge: true });
}

/**
 * Delete a blog post from Firestore `blogPosts`.
 */
export async function deleteBlogPost(postId: string): Promise<void> {
  await deleteDoc(doc(db, 'blogPosts', postId));
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Save a newsletter subscriber email to Firestore `newsletterSubscribers`.
 * Never fakes success: throws on invalid email or Firestore failure.
 */
export async function subscribeToNewsletter(email: string): Promise<string> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || normalizedEmail.length > 254 || !EMAIL_PATTERN.test(normalizedEmail)) {
    throw new Error('Please enter a valid email address (max 254 characters).');
  }

  const docRef = await addDoc(collection(db, 'newsletterSubscribers'), {
    email: normalizedEmail,
    source: 'blog',
    status: 'active',
    createdAt: new Date().toISOString(),
  });

  return docRef.id;
}
