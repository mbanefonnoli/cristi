import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { isLocale, type Locale } from '@/i18n/routing';
import { canonicalFor } from '@/lib/seo';
import { LegalPage } from '@/components/LegalPage';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: 'legal' });

  return {
    title: t('returnsTitle'),
    description: t('returnsTitle'),
    alternates: canonicalFor(locale, '/returns'),
    // Draft legal text should not be indexed before Cristi has reviewed it.
    robots: { index: false, follow: true },
  };
}

export default async function ReturnsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  setRequestLocale(locale);

  return <LegalPage slug="returns" locale={locale} />;
}
