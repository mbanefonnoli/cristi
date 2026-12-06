/**
 * Stands in for a photo Cristi will supply later. Deliberately obvious, so
 * nothing ships looking finished when it is not. Decorative, so it carries
 * no alt text of its own.
 */
export function PhotoPlaceholder({
  label,
  className = '',
  ratio = 'aspect-[4/3]',
}: {
  label: string;
  className?: string;
  ratio?: string;
}) {
  return (
    <div
      role="img"
      aria-label={label}
      className={`photo-placeholder ${ratio} ${className}`}
    >
      <span>{label}</span>
    </div>
  );
}
