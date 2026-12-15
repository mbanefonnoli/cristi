import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { Link } from '@/i18n/navigation';
import { isLocale, locales, type Locale } from '@/i18n/routing';
import { site, waHref } from '@/config/site';
import { getProduct, isPlaceholder, products } from '@/content/products';
import {
  breadcrumbSchema,
  canonicalFor,
  faqSchema,
  ogImages,
  ogLocale,
  productSchema,
} from '@/lib/seo';
import { Breadcrumb } from '@/components/Breadcrumb';
import { FaqAccordion } from '@/components/FaqAccordion';
import { JsonLd } from '@/components/JsonLd';
import { ProductGallery } from '@/components/ProductGallery';
import { Section } from '@/components/Section';

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    products.map((product) => ({ locale, slug: product.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const product = getProduct(slug);
  if (!isLocale(locale) || !product) return {};

  const t = await getTranslations({ locale, namespace: 'product' });
  const description = t('metaDescription', { product: product.name });

  return {
    title: product.name,
    description,
    alternates: canonicalFor(locale, `/products/${product.slug}`),
    openGraph: {
      ...ogLocale(locale as Locale),
      images: ogImages,
      title: `${product.name} — ${site.name}`,
      description,
      url: `${site.url}/${locale}/products/${product.slug}`,
    },
  };
}

function formatPrice(price: number, currency: string, locale: Locale) {
  return new Intl.NumberFormat(locale === 'ro' ? 'ro-RO' : 'en-GB', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(price);
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  setRequestLocale(locale);

  const product = getProduct(slug);
  if (!product) notFound();

  const t = await getTranslations({ locale });

  return (
    <>
      <Breadcrumb
        items={[
          { href: '/', label: t('common.home') },
          { href: '/#products', label: t('nav.products') },
          { label: product.name },
        ]}
      />

      <div className="container-page grid gap-10 py-8 lg:grid-cols-2 lg:gap-14 lg:py-12">
        <ProductGallery
          slug={product.slug}
          frames={product.threeSixtyFrames}
          photosAvailable={product.photosAvailable}
          images={product.images.map((image) => ({
            src: image.src,
            alt: image.alt[locale],
          }))}
          labels={{
            galleryLabel: t('product.galleryLabel'),
            thumbnailsLabel: t('product.thumbnailsLabel'),
            viewerLabel: t('product.viewer360Label'),
            hint: t('product.viewer360Hint'),
            sliderLabel: t('product.viewer360Hint'),
          }}
          placeholderLabel={`${product.name} — ${t('common.photoPlaceholder')}`}
        />

        <div>
          <h1 className="font-heading text-3xl sm:text-4xl">{product.name}</h1>
          <p className="prose-body mt-4 whitespace-pre-line">
            {product.description[locale]}
          </p>

          {/* Price box. `price: null` means the figure must be requested. */}
          <div className="card mt-8 bg-sand p-5">
            <h2 className="font-heading text-sm font-semibold uppercase tracking-wide text-muted">
              {t('product.priceTitle')}
            </h2>
            {product.price === null ? (
              <p className="mt-2 font-heading text-xl font-semibold text-ink">
                {t('common.askForPrice')}
              </p>
            ) : (
              <>
                <p className="mt-2 font-heading text-2xl font-semibold text-ink">
                  {formatPrice(product.price, product.currency, locale)}
                </p>
                <p className="prose-body mt-2 text-sm">{t('product.priceNote')}</p>
              </>
            )}
          </div>

          <p className="prose-body mt-4 text-sm">{t('product.monthlyNote')}</p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            {/* Preselects this machine on the demo form. */}
            <Link
              href={`/demo?product=${product.slug}`}
              className="btn-primary"
            >
              {t('product.ctaDemo')}
            </Link>
            <a
              href={waHref(
                t('product.whatsappMessage', { product: product.name }),
              )}
              className="btn-secondary"
            >
              {t('product.ctaWhatsapp')}
            </a>
          </div>
        </div>
      </div>

      {/* ---------------------------------------------------------------- Specs */}
      <Section title={t('product.specsTitle')} tone="sand">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse text-left text-sm">
            <caption className="sr-only">
              {product.name} — {t('product.specsTitle')}
            </caption>
            <tbody>
              {product.specs
                .filter((spec) => !isPlaceholder(spec.value[locale]))
                .map((spec) => (
                <tr key={spec.label[locale]} className="border-b border-line">
                  <th
                    scope="row"
                    className="w-1/3 py-3 pr-4 align-top font-heading font-semibold text-ink"
                  >
                    {spec.label[locale]}
                  </th>
                  {/* pre-line so multi-row values (e.g. production rate per
                      water type) keep their line breaks. */}
                  <td className="whitespace-pre-line py-3 align-top text-muted">
                    {spec.value[locale]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      {/* ------------------------------------------------------ Care and filters */}
      <Section title={t('product.careTitle')}>
        <ul className="max-w-2xl space-y-3">
          {product.care
            .filter((item) => !isPlaceholder(item[locale]))
            .map((item) => (
            <li key={item[locale]} className="prose-body flex gap-3">
              <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
              <span>{item[locale]}</span>
            </li>
          ))}
        </ul>
      </Section>

      {/* ------------------------------------------------------------------ FAQ */}
      <Section title={t('product.faqTitle')} tone="sand">
        <div className="max-w-3xl">
          <FaqAccordion
            items={product.faq
              .filter((entry) => !isPlaceholder(entry.answer[locale]))
              .map((entry) => ({
                question: entry.question[locale],
                answer: entry.answer[locale],
              }))}
          />
        </div>
      </Section>

      {/* ------------------------------------------------------- Bottom CTA band */}
      <section className="bg-primary">
        <div className="container-page py-12 sm:py-16">
          <h2 className="font-heading text-2xl text-primary-contrast sm:text-3xl">
            {t('product.bottomCtaTitle')}
          </h2>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-primary-contrast/90">
            {t('product.bottomCtaBody')}
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              href={`/demo?product=${product.slug}`}
              className="btn min-h-[44px] bg-surface text-primary hover:bg-sand"
            >
              {t('common.bookDemo')}
            </Link>
            <Link
              href="/#products"
              className="btn min-h-[44px] border border-primary-contrast/60 text-primary-contrast hover:bg-primary-hover"
            >
              {t('common.backToProducts')}
            </Link>
          </div>
        </div>
      </section>

      {/*
        Product schema. `offers` is omitted while price is null and there is
        no aggregateRating — see lib/seo.ts.
      */}
      <JsonLd data={productSchema(product, locale)} />

      {/* Mirrors the visible breadcrumb exactly. */}
      <JsonLd
        data={breadcrumbSchema(locale, [
          { name: t('common.home'), path: '' },
          { name: t('nav.products'), path: '/#products' },
          { name: product.name },
        ])}
      />

      {/* Only emitted when at least two questions have real answers. */}
      {(() => {
        const faq = faqSchema(product, locale);
        return faq ? <JsonLd data={faq} /> : null;
      })()}
    </>
  );
}
