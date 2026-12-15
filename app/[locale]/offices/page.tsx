import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { Link } from '@/i18n/navigation';
import { isLocale, type Locale } from '@/i18n/routing';
import { site, telHref } from '@/config/site';
import { canonicalFor, ogImages, ogLocale } from '@/lib/seo';
import { Section } from '@/components/Section';
import { SitePhoto } from '@/components/SitePhoto';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: 'offices' });

  return {
    title: t('title'),
    description: t('metaDescription'),
    alternates: canonicalFor(locale, '/offices'),
    openGraph: {
      ...ogLocale(locale as Locale),
      images: ogImages,
      title: t('metaTitle'),
      description: t('metaDescription'),
      url: `${site.url}/${locale}/offices`,
    },
  };
}

export default async function OfficesPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  setRequestLocale(locale);

  const t = await getTranslations({ locale });

  const audiences = [
    {
      title: t('offices.whoOfficesTitle'),
      body: t('offices.whoOfficesBody'),
    },
    {
      title: t('offices.whoHospitalityTitle'),
      body: t('offices.whoHospitalityBody'),
    },
    {
      title: t('offices.whoFacilitiesTitle'),
      body: t('offices.whoFacilitiesBody'),
    },
  ];

  const steps = [
    { title: t('offices.processStep1Title'), body: t('offices.processStep1Body') },
    { title: t('offices.processStep2Title'), body: t('offices.processStep2Body') },
    { title: t('offices.processStep3Title'), body: t('offices.processStep3Body') },
    { title: t('offices.processStep4Title'), body: t('offices.processStep4Body') },
  ];

  return (
    <>
      {/* ---------------------------------------------------------------- Hero */}
      <section className="bg-sand">
        <div className="container-page grid gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:items-center">
          <div>
            <h1 className="font-heading text-3xl leading-tight sm:text-4xl">
              {t('offices.title')}
            </h1>
            <p className="prose-body mt-5 max-w-xl text-lg">
              {t('offices.intro')}
            </p>
            <p className="prose-body mt-3 max-w-xl text-sm">
              {t('offices.onlineNote')}
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              {/* Preselects "office" on the demo form. */}
              <Link href="/demo?demo_for=office" className="btn-primary">
                {t('offices.ctaButton')}
              </Link>
              <a href={telHref} className="btn-secondary">
                {t('common.callCristi')}
              </a>
            </div>
          </div>
          <SitePhoto
            src="/site/offices.webp"
            alt={t('common.officesPhotoAlt')}
            ratio="aspect-[4/3]"
            priority
          />
        </div>
      </section>

      {/* -------------------------------------------------------- Who it's for */}
      <Section title={t('offices.whoTitle')}>
        <ul className="grid gap-6 md:grid-cols-3">
          {audiences.map((audience) => (
            <li key={audience.title} className="card-interactive p-6">
              <h3 className="font-heading text-lg font-semibold">
                {audience.title}
              </h3>
              <p className="prose-body mt-2 text-sm">{audience.body}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* ------------------------------------------------------------- Process */}
      <Section title={t('offices.processTitle')} tone="sand">
        <ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li key={step.title} className="card-interactive p-6">
              <span
                aria-hidden
                className="flex h-10 w-10 items-center justify-center rounded-full bg-primary font-heading text-base font-semibold text-primary-contrast"
              >
                {index + 1}
              </span>
              <h3 className="mt-4 font-heading text-lg font-semibold">
                {step.title}
              </h3>
              <p className="prose-body mt-2 text-sm">{step.body}</p>
            </li>
          ))}
        </ol>
      </Section>

      {/* ------------------------------------------------------------ CTA band */}
      <section className="bg-primary">
        <div className="container-page py-12 sm:py-16">
          <h2 className="font-heading text-2xl text-primary-contrast sm:text-3xl">
            {t('offices.ctaTitle')}
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-primary-contrast/90">
            {t('offices.ctaBody')}
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/demo?demo_for=office"
              className="btn min-h-[44px] bg-surface text-primary hover:bg-sand"
            >
              {t('offices.ctaButton')}
            </Link>
            <a
              href={telHref}
              className="btn min-h-[44px] border border-primary-contrast/60 text-primary-contrast hover:bg-primary-hover"
            >
              {t('common.callCristi')}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
