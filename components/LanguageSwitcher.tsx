'use client';

import { useTranslations } from 'next-intl';

import { usePathname, useRouter } from '@/i18n/navigation';
import { locales, type Locale } from '@/i18n/routing';

const labelKeys: Record<Locale, 'english' | 'romanian'> = {
  en: 'english',
  ro: 'romanian',
};

const shortLabels: Record<Locale, string> = {
  en: 'EN',
  ro: 'RO',
};

export function LanguageSwitcher({ locale }: { locale: Locale }) {
  const t = useTranslations('common');
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div
      role="group"
      aria-label={t('languageSwitch')}
      className="flex items-center rounded-control border border-line"
    >
      {locales.map((candidate) => {
        const isActive = candidate === locale;
        return (
          <button
            key={candidate}
            type="button"
            lang={candidate}
            aria-current={isActive ? 'true' : undefined}
            onClick={() => {
              if (isActive) return;
              // Keeps the visitor on the same page in the other language.
              router.replace(pathname, { locale: candidate });
            }}
            className={`flex min-h-[44px] min-w-[44px] items-center justify-center px-3 text-sm font-medium ${
              isActive
                ? 'bg-primary text-primary-contrast'
                : 'bg-transparent text-muted hover:bg-sand'
            } first:rounded-l-control last:rounded-r-control`}
          >
            <span aria-hidden>{shortLabels[candidate]}</span>
            <span className="sr-only">{t(labelKeys[candidate])}</span>
          </button>
        );
      })}
    </div>
  );
}
