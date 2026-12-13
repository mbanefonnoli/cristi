import { site } from '@/config/site';
import type { Locale } from '@/i18n/routing';
import type { Product } from '@/content/products';

/**
 * LocalBusiness schema for the whole site.
 *
 * COMPLIANCE: no aggregateRating (there are no real reviews), no medical
 * specialty, no health-related properties.
 */
export function localBusinessSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: site.name,
    url: site.url,
    telephone: site.phone,
    email: site.email,
    description:
      'Independent Enagic distributor in Constanța, Romania. Free in-person demonstrations of Kangen water machines and other Enagic products for homes and businesses.',
    areaServed: [
      { '@type': 'City', name: site.city },
      { '@type': 'Country', name: site.country },
    ],
    address: {
      '@type': 'PostalAddress',
      addressLocality: site.city,
      addressRegion: site.region,
      addressCountry: site.countryCode,
    },
    /** Filled in once Cristi has public profiles he wants linked. */
    sameAs: [] as string[],
  };
}

/**
 * Product schema.
 *
 * `offers` is omitted while `price` is null — publishing an offer without a
 * price is invalid, and inventing one would be a false price claim. No
 * aggregateRating or review: there are none.
 */
export function productSchema(product: Product, locale: Locale) {
  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description[locale],
    brand: { '@type': 'Brand', name: 'Enagic' },
    url: `${site.url}/${locale}/products/${product.slug}`,
    image: product.images.map((image) => `${site.url}${image.src}`),
  };

  if (product.price !== null) {
    schema.offers = {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: product.currency,
      availability: 'https://schema.org/InStock',
      seller: { '@type': 'LocalBusiness', name: site.name },
      url: `${site.url}/${locale}/products/${product.slug}`,
    };
  }

  return schema;
}

/**
 * The social share card, served from app/opengraph-image.png.
 *
 * Next only attaches the file-convention image automatically when a page
 * does not define its own `openGraph` object. Every page here does, so the
 * image has to be spread in explicitly — otherwise the og:image tag simply
 * disappears and a shared link previews as a bare URL.
 */
export const ogImages = [
  {
    url: `${site.url}/opengraph-image.png`,
    width: 1200,
    height: 630,
    alt: `${site.name} — Kangen water machines in ${site.city}`,
  },
];

/** hreflang alternates for a path that exists in both languages. */
export function alternatesFor(path: string) {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return {
    languages: {
      en: `${site.url}/en${clean}`,
      ro: `${site.url}/ro${clean}`,
      'x-default': `${site.url}/en${clean}`,
    },
  };
}

/** Canonical + hreflang for one locale of a shared path. */
export function canonicalFor(locale: Locale, path: string) {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return {
    canonical: `${site.url}/${locale}${clean}`,
    ...alternatesFor(clean),
  };
}
