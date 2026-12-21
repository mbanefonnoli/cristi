/**
 * PureWaveLiving logo mark.
 *
 * The droplet outline is kept from the Harmonized Home mark — it still
 * reads correctly for "Pure" and for water — but the house-shaped negative
 * space inside it was drawn for a name with "Home" in it and no longer
 * refers to anything under this name. It is replaced with a single wave
 * line, the one word of the new name the old interior didn't carry.
 *
 * Still inline SVG, still recolours from `currentColor`, same viewBox and
 * stroke weights as before — only the interior changed. This remains a
 * working mark, not a finished identity; if a designer is commissioned,
 * replace this component and nothing else changes.
 */
export function LogoMark({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      aria-hidden
      focusable="false"
      className={className}
      fill="none"
    >
      {/* Droplet outline, unchanged */}
      <path
        d="M20 3.5c0 0 11.5 11.2 11.5 19.1C31.5 29.4 26.3 34.5 20 34.5S8.5 29.4 8.5 22.6C8.5 14.7 20 3.5 20 3.5Z"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* A single wave, in place of the old house */}
      <path
        d="M13 23.5q3.5-4 7 0t7 0"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Logo mark plus wordmark, as used in the header and footer. */
export function Logo({
  className = '',
  markClassName = 'h-9 w-9',
}: {
  className?: string;
  markClassName?: string;
}) {
  return (
    <span className={`flex items-center gap-2.5 ${className}`}>
      <LogoMark className={`${markClassName} shrink-0 text-primary`} />
      <span className="font-heading text-lg font-semibold leading-tight text-ink">
        PureWaveLiving
      </span>
    </span>
  );
}
