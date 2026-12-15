import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { isLocale, type Locale } from '@/i18n/routing';
import { site } from '@/config/site';
import { productSlugs } from '@/content/products';
import { DEMO_FOR, type DemoFor } from '@/lib/leadSchema';
import { canonicalFor, ogImages, ogLocale } from '@/lib/seo';
import { DemoForm, type DemoFormPreselection } from '@/components/DemoForm';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: 'demo' });

  return {
    title: t('title'),
    description: t('metaDescription'),
    alternates: canonicalFor(locale, '/demo'),
    openGraph: {
      ...ogLocale(locale as Locale),
      images: ogImages,
      title: t('metaTitle'),
      description: t('metaDescription'),
      url: `${site.url}/${locale}/demo`,
    },
  };
}

type SearchParams = Record<string, string | string[] | undefined>;

function firstValue(value: string | string[] | undefined): string | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

/**
 * Reads and validates the preselection query parameters on the server.
 *
 * Doing it here rather than with `useSearchParams` in the form means the form
 * is in the server-rendered HTML, and an unrecognised `?product=` is dropped
 * instead of reaching the client.
 */
function readPreselection(searchParams: SearchParams): DemoFormPreselection {
  const product = firstValue(searchParams.product);
  const demoFor = firstValue(searchParams.demo_for);

  return {
    product:
      product && productSlugs.includes(product) ? product : null,
    demoFor:
      demoFor && (DEMO_FOR as readonly string[]).includes(demoFor)
        ? (demoFor as DemoFor)
        : null,
    monthly: firstValue(searchParams.monthly) === '1',
    utm: Object.fromEntries(
      Object.entries(searchParams)
        .filter(([key]) => key.startsWith('utm_'))
        .map(([key, value]) => [key, firstValue(value) ?? ''])
        .filter(([, value]) => value !== ''),
    ),
  };
}

export default async function DemoPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<SearchParams>;
}) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  setRequestLocale(locale);

  const preselection = readPreselection(await searchParams);
  const t = await getTranslations({ locale, namespace: 'demo' });

  // The Turnstile site key is public, but reading it on the server keeps the
  // env var name as specified rather than needing a NEXT_PUBLIC_ alias.
  const turnstileSiteKey = process.env.TURNSTILE_SITE_KEY ?? '';

  return (
    <div className="container-page max-w-3xl py-10 sm:py-14">
      <h1 className="font-heading text-3xl sm:text-4xl">{t('title')}</h1>
      <p className="prose-body mt-4 text-lg">{t('intro')}</p>

      <div className="mt-10">
        <DemoForm
          turnstileSiteKey={turnstileSiteKey}
          preselection={preselection}
        />
      </div>
    </div>
  );
}
