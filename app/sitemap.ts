import type { MetadataRoute } from 'next';

import { site } from '@/config/site';
import { locales } from '@/i18n/routing';
import { products } from '@/content/products';
import { getPublishedSlugs } from '@/lib/posts';

/**
 * Sitemap for both languages, with hreflang alternates on every entry.
 *
 * Excluded on purpose: /admin, which is private and holds personal data.
 * The legal pages are included — they were held back while they carried a
 * DRAFT banner, and Cristi has since approved them.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const publishedSlugs = await getPublishedSlugs();

  const paths = [
    { path: '', priority: 1, changeFrequency: 'monthly' as const },
    { path: '/demo', priority: 0.9, changeFrequency: 'yearly' as const },
    { path: '/offices', priority: 0.8, changeFrequency: 'yearly' as const },
    { path: '/blog', priority: 0.7, changeFrequency: 'weekly' as const },
    // Low priority: required reading, but not what anyone searches for.
    { path: '/privacy', priority: 0.3, changeFrequency: 'yearly' as const },
    { path: '/terms', priority: 0.3, changeFrequency: 'yearly' as const },
    { path: '/returns', priority: 0.3, changeFrequency: 'yearly' as const },
    { path: '/cookies', priority: 0.3, changeFrequency: 'yearly' as const },
    ...products.map((product) => ({
      path: `/products/${product.slug}`,
      priority: 0.8,
      changeFrequency: 'monthly' as const,
    })),
    // Published posts in either language; drafts are never returned.
    ...[...new Set(publishedSlugs.map((entry) => entry.slug))].map((slug) => ({
      path: `/blog/${slug}`,
      priority: 0.6,
      changeFrequency: 'yearly' as const,
    })),
  ];

  const now = new Date();

  return locales.flatMap((locale) =>
    paths.map((entry) => ({
      url: `${site.url}/${locale}${entry.path}`,
      lastModified: now,
      changeFrequency: entry.changeFrequency,
      priority: entry.priority,
      alternates: {
        languages: Object.fromEntries(
          locales.map((alt) => [alt, `${site.url}/${alt}${entry.path}`]),
        ),
      },
    })),
  );
}
