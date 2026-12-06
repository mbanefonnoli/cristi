import { getTranslations } from 'next-intl/server';

import { Link } from '@/i18n/navigation';

/**
 * Localized 404. Rendered inside the locale layout, so the visitor keeps the
 * header, footer and their language.
 */
export default async function LocaleNotFound() {
  const t = await getTranslations('notFound');

  return (
    <div className="container-page max-w-2xl py-20 text-center">
      <p className="font-heading text-sm font-semibold uppercase tracking-wide text-primary">
        404
      </p>
      <h1 className="mt-3 font-heading text-3xl sm:text-4xl">{t('title')}</h1>
      <p className="prose-body mt-4">{t('body')}</p>
      <Link href="/" className="btn-primary mt-8">
        {t('cta')}
      </Link>
    </div>
  );
}
