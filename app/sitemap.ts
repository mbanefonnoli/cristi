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
 *
 * On `lastModified`: it used to be `new Date()` on every entry, which told
 * crawlers the whole site changed every time it was deployed. That is not
 * true and it trains them to ignore the field. Blog posts now carry their
 * real `updated_at`; the static pages carry the build date, which for a
 * site whose copy only changes when it is redeployed is accurate.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const publishedSlugs = await getPublishedSlugs();

  /** The most recent edit per slug, across both languages. */
  const postUpdatedAt = new Map<string, string>();
  for (const entry of publishedSlugs) {
    if (!entry.updated_at) continue;
    const current = postUpdatedAt.get(entry.slug);
    if (!current || entry.updated_at > current) {
      postUpdatedAt.set(entry.slug, entry.updated_at);
    }
  }

  const buildDate = new Date();

  const paths: {
    path: string;
    priority: number;
    changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
    lastModified: Date;
  }[] = [
    { path: '', priority: 1, changeFrequency: 'monthly', lastModified: buildDate },
    { path: '/demo', priority: 0.9, changeFrequency: 'yearly', lastModified: buildDate },
    { path: '/offices', priority: 0.8, changeFrequency: 'yearly', lastModified: buildDate },
    { path: '/blog', priority: 0.7, changeFrequency: 'weekly', lastModified: buildDate },
    // Low priority: required reading, but not what anyone searches for.
    { path: '/privacy', priority: 0.3, changeFrequency: 'yearly', lastModified: buildDate },
    { path: '/terms', priority: 0.3, changeFrequency: 'yearly', lastModified: buildDate },
    { path: '/returns', priority: 0.3, changeFrequency: 'yearly', lastModified: buildDate },
    { path: '/cookies', priority: 0.3, changeFrequency: 'yearly', lastModified: buildDate },
    ...products.map((product) => ({
      path: `/products/${product.slug}`,
      priority: 0.8,
      changeFrequency: 'monthly' as const,
      lastModified: buildDate,
    })),
    // Published posts in either language; drafts are never returned.
    ...[...postUpdatedAt.keys()].map((slug) => ({
      path: `/blog/${slug}`,
      priority: 0.6,
      changeFrequency: 'yearly' as const,
      lastModified: new Date(postUpdatedAt.get(slug)!),
    })),
  ];

  return locales.flatMap((locale) =>
    paths.map((entry) => ({
      url: `${site.url}/${locale}${entry.path}`,
      lastModified: entry.lastModified,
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
