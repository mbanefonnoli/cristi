import 'server-only';

import { getSupabaseAdmin } from './supabase';
import type { Locale } from '@/i18n/routing';

export const BLOG_CATEGORIES = ['how-it-works', 'maintenance', 'choosing'] as const;
export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

export type Post = {
  id: string;
  created_at: string;
  updated_at: string;
  locale: Locale;
  slug: string;
  title: string;
  excerpt: string;
  category: BlogCategory;
  body: string;
  cover: string | null;
  published: boolean;
  published_at: string | null;
};

export function isBlogCategory(value: unknown): value is BlogCategory {
  return (
    typeof value === 'string' &&
    (BLOG_CATEGORIES as readonly string[]).includes(value)
  );
}

/**
 * Turns a title into a URL-safe slug.
 *
 * Romanian diacritics are folded to their ASCII equivalents, because a slug
 * ends up in a URL that gets pasted into WhatsApp and typed by hand.
 */
export function slugify(input: string): string {
  return input
    .normalize('NFD')
    // Strip combining marks: ă â î ș ț all decompose to letter + mark.
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

/**
 * Published posts for one language, newest first.
 *
 * Fails SOFT: if the database is unreachable the blog shows as empty rather
 * than taking the whole site down. The failure is logged, not surfaced.
 */
export async function getPublishedPosts(
  locale: Locale,
  category?: BlogCategory,
): Promise<Post[]> {
  try {
    const supabase = getSupabaseAdmin();
    let query = supabase
      .from('posts')
      .select('*')
      .eq('locale', locale)
      .eq('published', true)
      .order('published_at', { ascending: false, nullsFirst: false })
      .limit(200);

    if (category) query = query.eq('category', category);

    const { data, error } = await query;
    if (error) throw error;
    return (data ?? []) as Post[];
  } catch (error) {
    console.error('[posts] failed to load published posts', error);
    return [];
  }
}

/** One published post, or null. Drafts are never returned here. */
export async function getPublishedPost(
  locale: Locale,
  slug: string,
): Promise<Post | null> {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('posts')
      .select('*')
      .eq('locale', locale)
      .eq('slug', slug)
      .eq('published', true)
      .maybeSingle();

    if (error) throw error;
    return (data as Post | null) ?? null;
  } catch (error) {
    console.error('[posts] failed to load post', error);
    return null;
  }
}

export async function getLatestPosts(
  locale: Locale,
  count: number,
): Promise<Post[]> {
  const posts = await getPublishedPosts(locale);
  return posts.slice(0, count);
}

/** Every published slug, for the sitemap. */
export async function getPublishedSlugs(): Promise<
  { locale: Locale; slug: string; updated_at: string | null }[]
> {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('posts')
      // updated_at travels with the slug so the sitemap can give each post a
      // real lastmod instead of the build time.
      .select('locale, slug, updated_at')
      .eq('published', true);

    if (error) throw error;
    return (data ?? []) as {
      locale: Locale;
      slug: string;
      updated_at: string | null;
    }[];
  } catch (error) {
    console.error('[posts] failed to load slugs', error);
    return [];
  }
}

// ----------------------------------------------------------------- admin

/** All posts including drafts, for the admin list. Throws so the UI can say so. */
export async function listAllPosts(): Promise<Post[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .order('updated_at', { ascending: false })
    .limit(500);

  if (error) throw error;
  return (data ?? []) as Post[];
}

/** One post by id, draft or published. Admin only. */
export async function getPostById(id: string): Promise<Post | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('posts')
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return (data as Post | null) ?? null;
}

/** Formats a post date in the reader's language. */
export function formatPostDate(date: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'ro' ? 'ro-RO' : 'en-GB', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(date));
}

/** The date shown publicly: publication date, falling back to creation. */
export function postDate(post: Post): string {
  return post.published_at ?? post.created_at;
}
