'use client';

import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import { telHref } from '@/config/site';

/**
 * Sticky bar shown only on small screens, so the two things a visitor is
 * most likely to want are always one tap away.
 */
export function MobileActionBar() {
  const t = useTranslations('common');

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
      <div className="flex gap-2 p-3">
        <a href={telHref} className="btn-quiet flex-1">
          {t('call')}
        </a>
        <Link href="/demo" className="btn-primary flex-[2]">
          {t('bookDemoShort')}
        </Link>
      </div>
    </div>
  );
}
