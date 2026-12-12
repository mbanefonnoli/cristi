import Image from 'next/image';
import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import type { Locale } from '@/i18n/routing';
import type { Product } from '@/content/products';
import { PhotoPlaceholder } from './PhotoPlaceholder';

export function ProductCard({
  product,
  locale,
}: {
  product: Product;
  locale: Locale;
}) {
  const t = useTranslations('common');

  return (
    <article className="card-interactive flex h-full flex-col overflow-hidden">
      {product.photosAvailable && product.images[0] ? (
        <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-line bg-sand">
          <Image
            src={product.images[0].src}
            alt={product.images[0].alt[locale]}
            fill
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      ) : (
        <PhotoPlaceholder
          label={`${product.name} — ${t('photoPlaceholder')}`}
          ratio="aspect-[4/3]"
          className="rounded-b-none border-0 border-b border-dashed"
        />
      )}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-heading text-lg font-semibold text-ink">
          {product.name}
        </h3>
        <p className="prose-body mt-2 flex-1 text-sm">{product.tagline[locale]}</p>

        {/* Shown on every card, as agreed in the wireframe. */}
        <p className="mt-4 text-sm font-medium text-primary">
          {t('monthlyAvailable')}
        </p>

        <Link
          href={`/products/${product.slug}`}
          className="btn-secondary mt-4 w-full"
        >
          {t('learnMore')}
          <span className="sr-only"> — {product.name}</span>
        </Link>
      </div>
    </article>
  );
}
