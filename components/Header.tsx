'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import { isPlaceholder } from '@/content/products';
import type { Locale } from '@/i18n/routing';
import { LanguageSwitcher } from './LanguageSwitcher';
import { Logo } from './Logo';
import { PartnerBadge } from './PartnerBadge';

export function Header({ locale }: { locale: Locale }) {
  const t = useTranslations();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    // v1 has no products index page; the grid lives on the home page.
    { href: '/#products', label: t('nav.products') },
    { href: '/offices', label: t('nav.offices') },
    { href: '/blog', label: t('nav.blog') },
    // The About section is hidden until Cristi writes his bio, so the link
    // to it would be a dead anchor until then.
    ...(isPlaceholder(t('home.aboutBody'))
      ? []
      : [{ href: '/#about', label: t('nav.about') }]),
    { href: '/#contact', label: t('nav.contact') },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">
      <div className="container-page flex min-h-[64px] items-center justify-between gap-4 py-3">
        <Link
          href="/"
          className="flex items-center gap-3"
          onClick={() => setMenuOpen(false)}
        >
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-6 lg:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="link-underline flex min-h-[44px] items-center text-base text-muted transition-colors hover:text-primary"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {/*
            Below xl the header is already carrying nav, the language switch
            and the demo CTA; the badge is the first thing to give up its
            space. It reappears in the hero and the footer, so it is never
            lost on a phone.
          */}
          <PartnerBadge size="compact" className="hidden xl:inline-flex" />
          <LanguageSwitcher locale={locale} />
          {/*
            whitespace-nowrap + shrink-0: in the squeeze between the language
            switcher and the mobile-menu button at narrower widths, this was
            wrapping onto two lines ("Book a" / "demo"), which made the pill
            taller than the badge and language switch beside it even though
            all three share the same min-h-[44px].
          */}
          <Link
            href="/demo"
            className="btn-primary hidden shrink-0 whitespace-nowrap md:inline-flex"
          >
            {t('common.bookDemoShort')}
          </Link>
          <button
            type="button"
            className="btn-quiet px-3 lg:hidden"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="sr-only">
              {menuOpen ? t('common.closeMenu') : t('common.openMenu')}
            </span>
            <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2}>
              {menuOpen ? (
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav"
          aria-label="Main"
          className="border-t border-line bg-surface lg:hidden"
        >
          <ul className="container-page flex flex-col py-2">
            {navItems.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="flex min-h-[44px] items-center border-b border-line py-3 text-base text-ink"
                  onClick={() => setMenuOpen(false)}
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="py-3">
              <Link
                href="/demo"
                className="btn-primary w-full"
                onClick={() => setMenuOpen(false)}
              >
                {t('common.bookDemo')}
              </Link>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
