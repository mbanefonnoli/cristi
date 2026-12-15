import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { Link } from '@/i18n/navigation';
import { isLocale, type Locale } from '@/i18n/routing';
import {
  mailtoHref,
  secondaryTelHref,
  site,
  telHref,
  waHref,
} from '@/config/site';
import { flags } from '@/config/flags';
import { isPlaceholder, productCounts, products } from '@/content/products';
import { getLatestPosts, formatPostDate, postDate } from '@/lib/posts';
import { canonicalFor, ogImages, ogLocale } from '@/lib/seo';
import { Section } from '@/components/Section';
import { ProductCard } from '@/components/ProductCard';
import { SitePhoto } from '@/components/SitePhoto';
import { Reveal } from '@/components/Reveal';
import { PartnerBadge } from '@/components/PartnerBadge';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = await getTranslations({ locale, namespace: 'home' });

  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
    alternates: canonicalFor(locale, '/'),
    openGraph: {
      ...ogLocale(locale as Locale),
      images: ogImages,
      title: t('metaTitle'),
      description: t('metaDescription'),
      url: `${site.url}/${locale}`,
    },
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  setRequestLocale(locale);

  const t = await getTranslations({ locale });
  const latestPosts = await getLatestPosts(locale, 3);

  /*
   * Counts are spelled out so the lead reads as a sentence rather than a
   * spec line. The numbers still come from the catalogue — that is the
   * point of F1 — only their surface form is localised here.
   */
  const numberWord: Record<Locale, string[]> = {
    en: ['no', 'One', 'Two', 'Three', 'Four', 'Five'],
    ro: ['niciun', 'Un', 'Două', 'Trei', 'Patru', 'Cinci'],
  };
  const waterWord =
    numberWord[locale][productCounts.ionizer] ?? String(productCounts.ionizer);

  const steps = [
    { title: t('home.howStep1Title'), body: t('home.howStep1Body') },
    { title: t('home.howStep2Title'), body: t('home.howStep2Body') },
    { title: t('home.howStep3Title'), body: t('home.howStep3Body') },
  ];

  return (
    <>
      {/* ---------------------------------------------------------------- Hero */}
      <section className="bg-sand">
        <div className="container-page grid gap-10 py-12 sm:py-16 lg:grid-cols-2 lg:items-center lg:py-24">
          <Reveal>
            <h1 className="font-heading text-3xl leading-tight sm:text-4xl lg:text-5xl">
              {t('home.heroTitle')}
            </h1>
            <p className="prose-body mt-5 max-w-xl text-lg">{t('home.heroBody')}</p>
            {/* Both CTAs sit above the fold at 375px. */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/demo" className="btn-primary">
                {t('common.bookDemo')}
              </Link>
              <a href={telHref} className="btn-secondary">
                {t('common.callCristi')}
              </a>
            </div>
            <PartnerBadge className="mt-6" />
          </Reveal>
          <Reveal delay={120}>
            <SitePhoto
              src="/site/hero.webp"
              alt={t('common.heroPhotoAlt')}
              ratio="aspect-[4/3]"
              priority
            />
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------------ Products */}
      <Section
        id="products"
        title={t('home.productsTitle')}
        lead={t('home.productsBody', {
          water: waterWord,
          bathing: productCounts.bathing,
        })}
      >
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <li key={product.slug}>
              <ProductCard product={product} locale={locale} />
            </li>
          ))}
        </ul>
      </Section>

      {/* ------------------------------------------------------ Monthly payments */}
      <Section id="monthly" tone="sand">
        <div className="card mx-auto max-w-3xl p-6 sm:p-10">
          <h2 className="font-heading text-2xl sm:text-3xl">
            {t('home.monthlyTitle')}
          </h2>
          <p className="prose-body mt-4">{t('home.monthlyBody')}</p>
          <Link href="/demo?monthly=1" className="btn-primary mt-6">
            {t('home.monthlyCta')}
          </Link>
        </div>
      </Section>

      {/* ------------------------------------------------------- How a demo works */}
      <Section id="how" title={t('home.howTitle')}>
        <ol className="grid gap-6 md:grid-cols-3">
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

      {/* --------------------------------------------------------- Online demo */}
      <Section id="online" tone="sand">
        <div className="card mx-auto max-w-3xl p-6 sm:p-10">
          <h2 className="font-heading text-2xl sm:text-3xl">
            {t('home.onlineTitle')}
          </h2>
          <p className="prose-body mt-4">{t('home.onlineBody')}</p>
          <Link href="/demo?demo_for=online" className="btn-primary mt-6">
            {t('demo.demoForOnline')}
          </Link>
        </div>
      </Section>

      {/* -------------------------------------------------------- Offices teaser */}
      <Section id="offices">
        <div className="grid gap-8 lg:grid-cols-2 lg:items-center">
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl">
              {t('home.officesTitle')}
            </h2>
            <p className="prose-body mt-4">{t('home.officesBody')}</p>
            <Link href="/offices" className="btn-secondary mt-6">
              {t('home.officesCta')}
            </Link>
          </div>
          <SitePhoto
            src="/site/offices.webp"
            alt={t('common.officesPhotoAlt')}
            ratio="aspect-[16/10]"
          />
        </div>
      </Section>

      {/*
        Testimonials are gated behind a config flag and stay hidden until
        Cristi has real testimonials with written permission. See config/flags.ts.
      */}
      {flags.showTestimonials && (
        <Section id="testimonials" title={t('home.testimonialsTitle')}>
          <p className="prose-body">
            {/* Real, attributed testimonials go here — never invented ones. */}
          </p>
        </Section>
      )}

      {/* ---------------------------------------------------------------- Blog */}
      <Section id="blog" title={t('home.blogTitle')}>
        {latestPosts.length === 0 ? (
          <p className="prose-body">{t('home.blogEmpty')}</p>
        ) : (
          <ul className="grid gap-6 md:grid-cols-3">
            {latestPosts.map((post) => (
              <li key={post.id} className="card-interactive p-6">
                <p className="text-sm text-muted">
                  {t(`blog.categories.${post.category}`)}
                </p>
                <h3 className="mt-2 font-heading text-lg font-semibold">
                  <Link
                    href={`/blog/${post.slug}`}
                    className="hover:text-primary"
                  >
                    {post.title}
                  </Link>
                </h3>
                <p className="prose-body mt-2 text-sm">{post.excerpt}</p>
                <p className="mt-3 text-xs text-muted">
                  <time dateTime={postDate(post)}>
                    {formatPostDate(postDate(post), locale)}
                  </time>
                </p>
              </li>
            ))}
          </ul>
        )}
        <Link href="/blog" className="btn-quiet mt-8">
          {t('home.blogCta')}
        </Link>
      </Section>

      {/*
        About is hidden until Cristi writes his bio. Deferring the content is
        fine; publishing the placeholder is not, so the whole section drops
        out rather than printing scaffolding on the home page.
      */}
      {!isPlaceholder(t('home.aboutBody')) && (
      <Section id="about" tone="sand">
        <div className="grid gap-8 lg:grid-cols-[320px_1fr] lg:items-start">
          <SitePhoto
            src="/site/portrait.webp"
            alt={t('common.portraitPlaceholder')}
            ratio="aspect-[3/4]"
            sizes="(min-width: 1024px) 320px, 100vw"
          />
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl">
              {t('home.aboutTitle')}
            </h2>
            <p className="prose-body mt-4 max-w-2xl">{t('home.aboutBody')}</p>
          </div>
        </div>
      </Section>
      )}

      {/* ------------------------------------------------------------- Contact */}
      <Section
        id="contact"
        title={t('home.contactTitle')}
        lead={t('home.contactBody')}
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a href={telHref} className="btn-primary">
            {t('common.call')} {site.phoneDisplay}
          </a>
          <a href={waHref()} className="btn-secondary">
            {t('common.whatsapp')}
          </a>
          <a href={mailtoHref} className="btn-quiet">
            {t('common.email')}
          </a>
        </div>

        {/*
          Alina's number is a fallback, not a second front door — hence the
          quieter treatment below the primary row rather than a fourth button.
        */}
        <div className="card mt-8 max-w-2xl bg-sand p-5">
          <h3 className="font-heading text-base font-semibold text-ink">
            {t('home.secondaryContactTitle')}
          </h3>
          <p className="prose-body mt-2 text-sm">
            {t('home.secondaryContactBody')}
          </p>
          <a
            href={secondaryTelHref}
            className="mt-3 inline-flex min-h-[44px] items-center font-medium text-primary underline"
          >
            {t('common.callAlina')} — {site.secondary.phoneDisplay}
          </a>
        </div>
      </Section>
    </>
  );
}
