import type { MetadataRoute } from 'next';

import { site } from '@/config/site';
import { locales } from '@/i18n/routing';
import { products } from '@/content/products';
import { getPosts } from '@/lib/blog';

/**
 * Sitemap for both languages, with hreflang alternates on every entry.
 *
 * Excluded on purpose: /admin (private), and the legal pages while they are
 * marked DRAFT and carry `robots: noindex`. Add the legal paths here once
 * Cristi has reviewed them — see LAUNCH_CHECKLIST.md.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    { path: '', priority: 1, changeFrequency: 'monthly' as const },
    { path: '/demo', priority: 0.9, changeFrequency: 'yearly' as const },
    { path: '/offices', priority: 0.8, changeFrequency: 'yearly' as const },
    { path: '/blog', priority: 0.7, changeFrequency: 'weekly' as const },
    ...products.map((product) => ({
      path: `/products/${product.slug}`,
      priority: 0.8,
      changeFrequency: 'monthly' as const,
    })),
    // Published posts in either language; drafts are excluded by getPosts.
    ...[
      ...new Set(locales.flatMap((l) => getPosts(l).map((post) => post.slug))),
    ].map((slug) => ({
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
