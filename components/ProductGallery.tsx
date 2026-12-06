'use client';

import Image from 'next/image';
import { useState } from 'react';

import { PhotoPlaceholder } from './PhotoPlaceholder';
import { Viewer360, type Viewer360Labels } from './Viewer360';

export type GalleryImage = { src: string; alt: string };

/**
 * Product gallery: a 360° viewer when a frame sequence exists, otherwise the
 * selected still image, otherwise a labelled placeholder while Cristi's
 * photos are still outstanding.
 */
export function ProductGallery({
  slug,
  frames,
  photosAvailable,
  images,
  labels,
  placeholderLabel,
}: {
  slug: string;
  frames: number;
  photosAvailable: boolean;
  images: GalleryImage[];
  labels: Viewer360Labels & { galleryLabel: string; thumbnailsLabel: string };
  placeholderLabel: string;
}) {
  const [selected, setSelected] = useState(0);

  if (!photosAvailable) {
    return (
      <section aria-label={labels.galleryLabel}>
        <PhotoPlaceholder label={placeholderLabel} ratio="aspect-square" />
      </section>
    );
  }

  const active = images[selected] ?? images[0];

  return (
    <section aria-label={labels.galleryLabel}>
      <Viewer360
        slug={slug}
        frames={frames}
        alt={active?.alt ?? ''}
        labels={labels}
        fallback={
          active ? (
            <div className="relative aspect-square w-full overflow-hidden rounded-card border border-line bg-sand">
              <Image
                src={active.src}
                alt={active.alt}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                priority
                className="object-contain"
              />
            </div>
          ) : (
            <PhotoPlaceholder label={placeholderLabel} ratio="aspect-square" />
          )
        }
      />

      {images.length > 1 && (
        <div className="mt-4">
          <h3 className="sr-only">{labels.thumbnailsLabel}</h3>
          <ul className="flex flex-wrap gap-3">
            {images.map((image, index) => (
              <li key={image.src}>
                <button
                  type="button"
                  onClick={() => setSelected(index)}
                  aria-current={index === selected ? 'true' : undefined}
                  className={`relative h-20 w-20 overflow-hidden rounded-control border-2 ${
                    index === selected ? 'border-primary' : 'border-line'
                  }`}
                >
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
