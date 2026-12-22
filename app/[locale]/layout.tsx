import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { Analytics } from '@vercel/analytics/next';

import '../globals.css';
import { fontClassNames } from '@/lib/fonts';
import { isLocale, locales, type Locale } from '@/i18n/routing';
import { site } from '@/config/site';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { MobileActionBar } from '@/components/MobileActionBar';
import { JsonLd } from '@/components/JsonLd';
import {
  localBusinessSchema,
  ogImages,
  ogLocale,
  webSiteSchema,
} from '@/lib/seo';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};

  const t = await getTranslations({ locale, namespace: 'home' });

  return {
    metadataBase: new URL(site.url),
    title: {
      default: t('metaTitle'),
      template: `%s — ${site.name}`,
    },
    description: t('metaDescription'),
    openGraph: {
      ...ogLocale(locale as Locale),
      images: ogImages,
      type: 'website',
      siteName: site.name,
      locale: locale === 'ro' ? 'ro_RO' : 'en_GB',
      title: t('metaTitle'),
      description: t('metaDescription'),
      url: `${site.url}/${locale}`,
    },
    alternates: {
      canonical: `${site.url}/${locale}`,
      languages: {
        en: `${site.url}/en`,
        ro: `${site.url}/ro`,
        'x-default': `${site.url}/en`,
      },
    },
    robots: { index: true, follow: true },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  // Required so pages under this layout can be statically rendered.
  setRequestLocale(locale as Locale);

  const t = await getTranslations({ locale, namespace: 'common' });

  return (
    <html lang={locale} className={fontClassNames}>
      <body className="flex min-h-dvh flex-col bg-surface text-ink antialiased">
        <NextIntlClientProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-primary focus:px-4 focus:py-3 focus:text-primary-contrast"
          >
            {t('skipToContent')}
          </a>
          <Header locale={locale as Locale} />
          <main id="main" className="flex-1">
            {children}
          </main>
          <Footer locale={locale as Locale} />
          {/* Clears the sticky mobile bar so it never covers the footer. */}
          <div aria-hidden className="h-20 md:hidden" />
          <MobileActionBar />
          {/*
            The two entities every other page's structured data points back
            to by @id. Emitted once, in the layout, rather than repeated.
          */}
          <JsonLd data={localBusinessSchema()} />
          <JsonLd data={webSiteSchema(locale as Locale)} />
        </NextIntlClientProvider>
        {/*
          Analytics: Vercel Web Analytics. The site moved hosts from
          Cloudflare Workers to Vercel, and the dashboard-enabled Cloudflare
          Web Analytics this slot originally reserved only works for traffic
          actually proxied through Cloudflare's network — it doesn't see
          anything once DNS points straight at Vercel. This is cookieless
          and stores nothing in the visitor's browser, so the site still
          needs no consent banner — see the cookies page.

          If this is ever swapped for something that sets a cookie, a
          consent banner becomes mandatory and content/legal.ts must change
          too.
        */}
        <Analytics />
      </body>
    </html>
  );
}
