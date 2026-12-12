import type { ReactNode } from 'react';

import { Reveal } from './Reveal';

/**
 * Page section with consistent vertical rhythm and an optional sand
 * background. Headings are always rendered as <h2> so the page keeps one
 * <h1> and a flat, predictable outline.
 */
export function Section({
  id,
  title,
  lead,
  tone = 'plain',
  children,
  headingClassName = '',
}: {
  id?: string;
  title?: string;
  lead?: string;
  tone?: 'plain' | 'sand';
  children?: ReactNode;
  headingClassName?: string;
}) {
  return (
    <section
      id={id}
      className={`scroll-mt-24 py-14 sm:py-20 ${tone === 'sand' ? 'bg-sand' : 'bg-surface'}`}
    >
      <div className="container-page">
        {(title || lead) && (
          <Reveal>
            {title && (
              <h2 className={`font-heading text-2xl sm:text-3xl ${headingClassName}`}>
                {title}
              </h2>
            )}
            {lead && <p className="prose-body mt-3 max-w-2xl">{lead}</p>}
          </Reveal>
        )}
        {children && (
          <Reveal delay={80} className={title || lead ? 'mt-8' : ''}>
            {children}
          </Reveal>
        )}
      </div>
    </section>
  );
}
