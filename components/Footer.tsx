import { getTranslations } from 'next-intl/server';

import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import { mailtoHref, site, telHref, waHref } from '@/config/site';
import { PartnerBadge } from './PartnerBadge';

export async function Footer({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale });

  const pages = [
    { href: '/#products', label: t('nav.products') },
    { href: '/offices', label: t('nav.offices') },
    { href: '/blog', label: t('nav.blog') },
    { href: '/demo', label: t('common.bookDemo') },
  ];

  const legal = [
    { href: '/privacy', label: t('footer.privacy') },
    { href: '/terms', label: t('footer.terms') },
    { href: '/returns', label: t('footer.returns') },
    { href: '/cookies', label: t('footer.cookies') },
  ];

  return (
    <footer className="border-t border-line bg-sand">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-heading text-lg font-semibold text-ink">{site.name}</p>
          <p className="prose-body mt-2 text-sm">
            {site.city}, {site.country}
          </p>
        </div>

        <nav aria-label={t('footer.sectionsNav')}>
          <h2 className="font-heading text-sm font-semibold uppercase tracking-wide text-ink">
            {t('footer.sectionsNav')}
          </h2>
          <ul className="mt-3 space-y-1">
            {pages.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex min-h-[44px] items-center text-sm text-muted hover:text-primary"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={t('footer.sectionsLegal')}>
          <h2 className="font-heading text-sm font-semibold uppercase tracking-wide text-ink">
            {t('footer.sectionsLegal')}
          </h2>
          <ul className="mt-3 space-y-1">
            {legal.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex min-h-[44px] items-center text-sm text-muted hover:text-primary"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="font-heading text-sm font-semibold uppercase tracking-wide text-ink">
            {t('footer.sectionsContact')}
          </h2>
          <ul className="mt-3 space-y-1">
            <li>
              <a
                href={telHref}
                className="flex min-h-[44px] items-center text-sm text-muted hover:text-primary"
              >
                {site.phoneDisplay}
              </a>
            </li>
            <li>
              <a
                href={waHref()}
                className="flex min-h-[44px] items-center text-sm text-muted hover:text-primary"
              >
                {t('common.whatsapp')}
              </a>
            </li>
            <li>
              <a
                href={mailtoHref}
                className="flex min-h-[44px] items-center break-all text-sm text-muted hover:text-primary"
              >
                {site.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/*
        Partner badge. The header hides it below xl, so this is where it is
        guaranteed to appear on a phone.
      */}
      <div className="border-t border-line">
        <div className="container-page py-6">
          <PartnerBadge />
        </div>
      </div>

      {/* Required disclaimer — appears on every page, in both languages. */}
      <div className="border-t border-line">
        <div className="container-page flex flex-col gap-3 py-6 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-3xl">{t('footer.disclaimer')}</p>
          <p className="shrink-0">
            {t('footer.copyright', { year: new Date().getFullYear() })}
          </p>
        </div>
      </div>
    </footer>
  );
}
