import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { isLocale, type Locale } from '@/i18n/routing';
import { site } from '@/config/site';
import { canonicalFor } from '@/lib/seo';
import { DemoForm } from '@/components/DemoForm';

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
      title: t('metaTitle'),
      description: t('metaDescription'),
      url: `${site.url}/${locale}/demo`,
    },
  };
}

export default async function DemoPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: 'demo' });

  // The Turnstile site key is public, but reading it on the server keeps the
  // env var name as specified rather than needing a NEXT_PUBLIC_ alias.
  const turnstileSiteKey = process.env.TURNSTILE_SITE_KEY ?? '';

  return (
    <div className="container-page max-w-3xl py-10 sm:py-14">
      <h1 className="font-heading text-3xl sm:text-4xl">{t('title')}</h1>
      <p className="prose-body mt-4 text-lg">{t('intro')}</p>

      <div className="mt-10">
        <Suspense fallback={<p className="prose-body">{t('submitting')}</p>}>
          <DemoForm turnstileSiteKey={turnstileSiteKey} />
        </Suspense>
      </div>
    </div>
  );
}
