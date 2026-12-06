'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';

import { site } from '@/config/site';

/**
 * Localized error boundary for everything under /[locale].
 *
 * Must be a client component. It shows Cristi's phone number, because a
 * visitor who hits an error still has a way to reach him.
 */
export default function LocaleError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('error');

  useEffect(() => {
    // Digest only — never log page or form contents.
    console.error('[error boundary]', error.digest ?? error.message);
  }, [error]);

  return (
    <div className="container-page max-w-2xl py-20 text-center">
      <h1 className="font-heading text-3xl sm:text-4xl">{t('title')}</h1>
      <p className="prose-body mt-4">{t('body', { phone: site.phoneDisplay })}</p>
      <button type="button" onClick={reset} className="btn-primary mt-8">
        {t('retry')}
      </button>
    </div>
  );
}
