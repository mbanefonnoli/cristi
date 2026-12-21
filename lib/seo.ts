import { site } from '@/config/site';
import { locales, type Locale } from '@/i18n/routing';
import { isPlaceholder, type Product } from '@/content/products';

/**
 * Structured data for the site.
 *
 * Two audiences, one set of facts:
 *
 * - Search engines, for rich results and local presence.
 * - Answer engines, which lift facts out of a page and restate them without
 *   a click. They reward explicit, resolvable entities over prose, which is
 *   why everything below is given a stable `@id` and cross-referenced
 *   rather than repeated. One business entity, one website entity, and
 *   products that point at the business that sells them.
 *
 * COMPLIANCE, and this applies to every function here:
 * - No `aggregateRating` or `review`. There are none, and inventing them
 *   would be fabricated social proof.
 * - No `offers` while `price` is null. An offer without a price is invalid
 *   structured data and a made-up price is a false claim.
 * - No health, medical or therapeutic properties of any kind. Structured
 *   data is still a public claim; the rules that govern the copy govern it.
 */

/** Stable identifiers, so the graph resolves to one business and one site. */
export const ENTITY = {
  business: `${site.url}/#business`,
  website: `${site.url}/#website`,
} as const;

const BUSINESS_DESCRIPTION =
  'Independent Enagic distributor in Constanța, Romania. Free in-person demonstrations of Kangen water machines and other Enagic products for homes and businesses, with online demonstrations for people further away.';

/**
 * The business itself.
 *
 * Deliberately omitted: `geo`, `openingHours` and `priceRange`. Precise
 * coordinates and trading hours are not known, and guessing them in
 * structured data is worse than leaving them out — a wrong pin on a map is
 * harder to undo than a missing one. Add them once Cristi confirms.
 */
export function localBusinessSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    '@id': ENTITY.business,
    name: site.name,
    legalName: site.legalName,
    url: site.url,
    telephone: site.phone,
    email: site.email,
    description: BUSINESS_DESCRIPTION,
    image: `${site.url}/opengraph-image.png`,
    logo: `${site.url}/icon.svg`,
    /** Both languages are served, which matters for a bilingual market. */
    knowsLanguage: ['ro', 'en'],
    currenciesAccepted: 'RON',
    areaServed: [
      { '@type': 'City', name: site.city },
      { '@type': 'AdministrativeArea', name: site.region },
      { '@type': 'Country', name: site.country },
    ],
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.legalAddress,
      addressLocality: site.city,
      addressRegion: site.region,
      addressCountry: site.countryCode,
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'sales',
        telephone: site.phone,
        email: site.email,
        availableLanguage: ['ro', 'en'],
      },
      {
        '@type': 'ContactPoint',
        contactType: 'customer support',
        telephone: site.secondary.phone,
        name: site.secondary.name,
        availableLanguage: ['ro', 'en'],
      },
    ],
    /** Filled in once Cristi has public profiles he wants linked. */
    sameAs: [] as string[],
  };
}

/** The website entity, so pages resolve to a named publisher. */
export function webSiteSchema(locale: Locale) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': ENTITY.website,
    url: site.url,
    name: site.name,
    description: BUSINESS_DESCRIPTION,
    inLanguage: locale === 'ro' ? 'ro-RO' : 'en-GB',
    publisher: { '@id': ENTITY.business },
  };
}

export function productSchema(product: Product, locale: Locale) {
  const url = `${site.url}/${locale}/products/${product.slug}`;

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${url}#product`,
    name: product.name,
    description: product.description[locale],
    brand: { '@type': 'Brand', name: 'Enagic' },
    url,
    image: product.images.map((image) => `${site.url}${image.src}`),
    inLanguage: locale === 'ro' ? 'ro-RO' : 'en-GB',
    /** Who a buyer actually deals with. */
    seller: { '@id': ENTITY.business },
    /**
     * `category` carries the distinction the whole catalogue depends on:
     * two of these are drinking-water machines, one is a bathing system and
     * one has no water function at all. An answer engine that lifts this
     * page should not be able to call emGuarde a water machine.
     */
    category:
      product.kind === 'ionizer'
        ? 'Water ionizer'
        : product.kind === 'bathing'
          ? 'Shower and bath filtration system'
          : 'Electromagnetic wave reduction device',
  };

  /** Only specs that are actually written get published. */
  const specs = product.specs.filter(
    (spec) => !isPlaceholder(spec.value[locale]),
  );
  if (specs.length > 0) {
    schema.additionalProperty = specs.map((spec) => ({
      '@type': 'PropertyValue',
      name: spec.label[locale],
      value: spec.value[locale],
    }));
  }

  if (product.price !== null) {
    schema.offers = {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: product.currency,
      availability: 'https://schema.org/InStock',
      seller: { '@id': ENTITY.business },
      url,
    };
  }

  return schema;
}

/**
 * FAQPage, built only from questions that have real answers.
 *
 * Returns null when fewer than two survive, because a one-question FAQPage
 * is noise to a crawler and ineligible for rich results anyway.
 */
export function faqSchema(product: Product, locale: Locale) {
  const answered = product.faq.filter(
    (entry) => !isPlaceholder(entry.answer[locale]),
  );
  if (answered.length < 2) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${site.url}/${locale}/products/${product.slug}#faq`,
    inLanguage: locale === 'ro' ? 'ro-RO' : 'en-GB',
    mainEntity: answered.map((entry) => ({
      '@type': 'Question',
      name: entry.question[locale],
      acceptedAnswer: { '@type': 'Answer', text: entry.answer[locale] },
    })),
  };
}

/** Breadcrumbs, matching the visible trail exactly. */
export function breadcrumbSchema(
  locale: Locale,
  trail: { name: string; path?: string }[],
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      ...(crumb.path ? { item: `${site.url}/${locale}${crumb.path}` } : {}),
    })),
  };
}

/** A published blog post. */
export function blogPostingSchema(
  locale: Locale,
  post: {
    slug: string;
    title: string;
    excerpt: string;
    published_at: string | null;
    updated_at: string | null;
  },
) {
  const url = `${site.url}/${locale}/blog/${post.slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${url}#post`,
    headline: post.title,
    description: post.excerpt,
    url,
    mainEntityOfPage: url,
    inLanguage: locale === 'ro' ? 'ro-RO' : 'en-GB',
    ...(post.published_at ? { datePublished: post.published_at } : {}),
    ...(post.updated_at ? { dateModified: post.updated_at } : {}),
    author: { '@id': ENTITY.business },
    publisher: { '@id': ENTITY.business },
    image: `${site.url}/opengraph-image.png`,
  };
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

/**
 * Open Graph locale fields, which Next does not infer per page.
 *
 * `siteName` lives here, not in a shared base `openGraph` object, because
 * every page's `generateMetadata` defines its own `openGraph` and Next
 * replaces that object wholesale rather than merging it with the layout's —
 * a plain `siteName: site.name` on the layout was silently lost on every
 * route. Every page already spreads `...ogLocale(locale)` into its own
 * `openGraph`, so putting it here is the one place that actually reaches
 * every page.
 */
export function ogLocale(locale: Locale) {
  const tag = (l: Locale) => (l === 'ro' ? 'ro_RO' : 'en_GB');
  return {
    siteName: site.name,
    locale: tag(locale),
    alternateLocale: locales.filter((l) => l !== locale).map(tag),
  };
}

/**
 * Normalises a path to its URL suffix, with one rule: the home page gets no
 * trailing slash. Without this, `/` became `/en/` here while every other
 * piece of metadata that builds the same URL by hand (og:url, JSON-LD)
 * wrote it as `/en` — same page, two different canonical forms on one
 * response.
 */
function suffixFor(path: string) {
  const clean = path.startsWith('/') ? path : `/${path}`;
  return clean === '/' ? '' : clean;
}

/** hreflang alternates for a path that exists in both languages. */
export function alternatesFor(path: string) {
  const clean = suffixFor(path);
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
  const clean = suffixFor(path);
  return {
    canonical: `${site.url}/${locale}${clean}`,
    ...alternatesFor(clean),
  };
}
