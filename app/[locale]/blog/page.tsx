import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { Link } from '@/i18n/navigation';
import { isLocale, type Locale } from '@/i18n/routing';
import { site } from '@/config/site';
import { canonicalFor, ogImages, ogLocale } from '@/lib/seo';
import {
  BLOG_CATEGORIES,
  formatPostDate,
  getPublishedPosts,
  isBlogCategory,
  postDate,
} from '@/lib/posts';

/**
 * Rendered per request so a post published in /admin appears immediately,
 * and an unpublished one disappears immediately. At this traffic level the
 * extra query is cheaper than reasoning about stale caches.
 */
export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: 'blog' });

  return {
    title: t('title'),
    description: t('metaDescription'),
    alternates: canonicalFor(locale, '/blog'),
    openGraph: {
      ...ogLocale(locale as Locale),
      images: ogImages,
      title: t('metaTitle'),
      description: t('metaDescription'),
      url: `${site.url}/${locale}/blog`,
    },
  };
}

export default async function BlogIndexPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ category?: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  setRequestLocale(locale);

  const { category } = await searchParams;
  const activeCategory = isBlogCategory(category) ? category : null;

  const t = await getTranslations({ locale, namespace: 'blog' });
  const posts = await getPublishedPosts(locale, activeCategory ?? undefined);

  const filters = [
    { href: '/blog', label: t('all'), active: activeCategory === null },
    ...BLOG_CATEGORIES.map((candidate) => ({
      href: `/blog?category=${candidate}`,
      label: t(`categories.${candidate}`),
      active: activeCategory === candidate,
    })),
  ];

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="font-heading text-3xl sm:text-4xl">{t('title')}</h1>
      <p className="prose-body mt-4 max-w-2xl text-lg">{t('intro')}</p>

      {/*
        Category filter as real links, so it works without JavaScript and
        each filtered view is shareable.
      */}
      <nav aria-label={t('filterLabel')} className="mt-8">
        <ul className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <li key={filter.href}>
              <Link
                href={filter.href}
                aria-current={filter.active ? 'page' : undefined}
                className={
                  filter.active
                    ? 'inline-flex min-h-[44px] items-center rounded-control bg-primary px-4 text-sm font-medium text-primary-contrast'
                    : 'inline-flex min-h-[44px] items-center rounded-control border border-line px-4 text-sm font-medium text-muted hover:bg-sand'
                }
              >
                {filter.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {posts.length === 0 ? (
        <p className="prose-body mt-10">{t('empty')}</p>
      ) : (
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <li key={post.id} className="card-interactive flex h-full flex-col p-6">
              <p className="text-sm text-muted">
                {t(`categories.${post.category}`)}
              </p>
              <h2 className="mt-2 font-heading text-lg font-semibold">
                <Link href={`/blog/${post.slug}`} className="hover:text-primary">
                  {post.title}
                </Link>
              </h2>
              <p className="prose-body mt-2 flex-1 text-sm">{post.excerpt}</p>
              <p className="mt-4 text-xs text-muted">
                <time dateTime={postDate(post)}>
                  {formatPostDate(postDate(post), locale)}
                </time>
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
