import Image from 'next/image';

/**
 * A site photo slot (hero, offices, portrait).
 *
 * hero.webp and offices.webp are AI-generated scene photographs (Kling).
 * They show a kitchen and a workplace kitchen — context, never a product,
 * because an AI depiction of a machine someone can buy would misrepresent
 * it.
 *
 * portrait.webp is still generated placeholder artwork, and must be
 * replaced with a real photograph of Cristi. Its alt text says so.
 *
 * Whatever goes in /public/site must be WebP under 200 KB — Workers does
 * not optimize images. Run `pnpm photos:optimize` after adding one.
 */
export function SitePhoto({
  src,
  alt,
  ratio = 'aspect-[4/3]',
  className = '',
  priority = false,
  sizes = '(min-width: 1024px) 50vw, 100vw',
}: {
  src: string;
  alt: string;
  ratio?: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  return (
    <div
      className={`relative w-full overflow-hidden rounded-card border border-line bg-sand ${ratio} ${className}`}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover"
      />
    </div>
  );
}
