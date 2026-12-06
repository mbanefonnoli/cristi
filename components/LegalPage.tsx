import { getTranslations } from 'next-intl/server';

import type { Locale } from '@/i18n/routing';
import { legalDocs, type LegalSlug } from '@/content/legal';
import { Breadcrumb } from './Breadcrumb';

const titleKeys: Record<LegalSlug, 'privacyTitle' | 'termsTitle' | 'returnsTitle' | 'cookiesTitle'> = {
  privacy: 'privacyTitle',
  terms: 'termsTitle',
  returns: 'returnsTitle',
  cookies: 'cookiesTitle',
};

export async function LegalPage({
  slug,
  locale,
}: {
  slug: LegalSlug;
  locale: Locale;
}) {
  const t = await getTranslations({ locale });
  const doc = legalDocs[slug][locale];
  const title = t(`legal.${titleKeys[slug]}`);

  const formattedDate = new Intl.DateTimeFormat(
    locale === 'ro' ? 'ro-RO' : 'en-GB',
    { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' },
  ).format(new Date(doc.updated));

  return (
    <>
      <Breadcrumb
        items={[{ href: '/', label: t('common.home') }, { label: title }]}
      />

      <article className="container-page max-w-3xl py-8 sm:py-12">
        {/*
          Draft banner. Every legal page carries it until Cristi has read the
          page, filled the TODOs and confirmed it matches what he does.
        */}
        <p className="rounded-control border border-danger bg-danger/5 px-4 py-3 text-sm font-semibold text-danger">
          {t('common.draftNotice')}
        </p>

        <h1 className="mt-6 font-heading text-3xl sm:text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-muted">
          {t('legal.lastUpdated', { date: formattedDate })}
        </p>

        {doc.intro.map((paragraph) => (
          <p key={paragraph} className="prose-body mt-4">
            {paragraph}
          </p>
        ))}

        {doc.sections.map((section) => (
          <section key={section.heading} className="mt-10">
            <h2 className="font-heading text-xl font-semibold">
              {section.heading}
            </h2>
            {section.body.map((paragraph) => (
              <p key={paragraph} className="prose-body mt-3">
                {paragraph}
              </p>
            ))}
            {section.list && (
              <ul className="mt-3 list-disc space-y-2 pl-6 text-muted">
                {section.list.map((item) => (
                  <li key={item} className="leading-relaxed">
                    {item}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </article>
    </>
  );
}
