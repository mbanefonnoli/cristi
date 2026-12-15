import Image from 'next/image';
import { useTranslations } from 'next-intl';

/**
 * "In partnership with EmpowerLinked" badge.
 *
 * The pill carries its own ground on purpose. EmpowerLinked's wordmark is
 * near-white and their mark is cyan — the logo is drawn for dark grounds and
 * disappears entirely on this site's sand and white surfaces. Rather than
 * recolour someone else's logo, the badge supplies the dark ground itself,
 * in our brand green rather than their navy, so it belongs to this palette.
 *
 * Measured on `--color-primary`: the white wordmark reads at 7.49:1 and the
 * cyan mark at 4.47:1, both clear of their thresholds. If the brand green
 * ever changes, re-check the cyan — it is the one with less headroom.
 *
 * The whole badge is one link to empowerlinked.com. It opens in a new tab
 * because it leaves the site, and carries `rel="noopener"` with it.
 */
export function PartnerBadge({
  className = '',
  size = 'default',
}: {
  className?: string;
  /** `compact` is for the header, where vertical space is tight. */
  size?: 'default' | 'compact';
}) {
  const t = useTranslations('common');

  const compact = size === 'compact';

  return (
    <a
      href="https://www.empowerlinked.com/"
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex min-h-[44px] items-center gap-2.5 rounded-full bg-primary px-4 text-primary-contrast transition-colors hover:bg-primary-hover ${
        compact ? 'py-1.5' : 'py-2'
      } ${className}`}
    >
      <span className={compact ? 'text-xs' : 'text-sm'}>
        {t('inPartnershipWith')}
      </span>
      <Image
        src="/partners/empowerlinked.webp"
        alt="EmpowerLinked"
        width={560}
        height={50}
        className={compact ? 'h-[14px] w-auto' : 'h-[18px] w-auto'}
        // Small, above the fold in the header, and never the LCP element.
        priority={false}
      />
    </a>
  );
}
