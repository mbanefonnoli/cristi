import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

import type { Locale } from '@/i18n/routing';

export const BLOG_CATEGORIES = ['how-it-works', 'maintenance', 'choosing'] as const;
export type BlogCategory = (typeof BLOG_CATEGORIES)[number];

export type BlogPost = {
  slug: string;
  title: string;
  /** ISO date string from the frontmatter. */
  date: string;
  category: BlogCategory;
  excerpt: string;
  /** Path under /public, or null while no cover image exists. */
  cover: string | null;
  draft: boolean;
  /** Raw MDX body, compiled by the post page. */
  content: string;
};

const CONTENT_ROOT = path.join(process.cwd(), 'content', 'blog');

function isCategory(value: unknown): value is BlogCategory {
  return (
    typeof value === 'string' &&
    (BLOG_CATEGORIES as readonly string[]).includes(value)
  );
}

function readPost(locale: Locale, fileName: string): BlogPost | null {
  const filePath = path.join(CONTENT_ROOT, locale, fileName);
  const raw = fs.readFileSync(filePath, 'utf8');
  const { data, content } = matter(raw);

  if (typeof data.title !== 'string' || !isCategory(data.category)) {
    // A post with a broken or missing frontmatter category is skipped rather
    // than crashing the build; the author sees it missing from the index.
    return null;
  }

  const date =
    data.date instanceof Date
      ? data.date.toISOString()
      : typeof data.date === 'string'
        ? data.date
        : new Date(0).toISOString();

  return {
    slug: fileName.replace(/\.mdx?$/, ''),
    title: data.title,
    date,
    category: data.category,
    excerpt: typeof data.excerpt === 'string' ? data.excerpt : '',
    cover: typeof data.cover === 'string' && data.cover ? data.cover : null,
    draft: data.draft === true,
    content,
  };
}

/** All publishable posts for a locale, newest first. Drafts are excluded. */
export function getPosts(locale: Locale): BlogPost[] {
  const dir = path.join(CONTENT_ROOT, locale);
  if (!fs.existsSync(dir)) return [];

  return fs
    .readdirSync(dir)
    .filter((file) => file.endsWith('.mdx') || file.endsWith('.md'))
    .map((file) => readPost(locale, file))
    .filter((post): post is BlogPost => post !== null && !post.draft)
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getPost(locale: Locale, slug: string): BlogPost | null {
  const posts = getPosts(locale);
  return posts.find((post) => post.slug === slug) ?? null;
}

export function getLatestPosts(locale: Locale, count: number): BlogPost[] {
  return getPosts(locale).slice(0, count);
}

/** Formats a post date for display, in the reader's language. */
export function formatPostDate(date: string, locale: Locale): string {
  return new Intl.DateTimeFormat(locale === 'ro' ? 'ro-RO' : 'en-GB', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(date));
}
