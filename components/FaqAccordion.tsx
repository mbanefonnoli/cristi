/**
 * FAQ accordion built on native <details>/<summary>.
 *
 * Native elements give us keyboard operation (Enter/Space), correct
 * expanded/collapsed announcement and in-page find-on-page support for free,
 * with no JavaScript and nothing to go wrong when JS fails to load.
 */
export function FaqAccordion({
  items,
}: {
  items: { question: string; answer: string }[];
}) {
  return (
    <ul className="divide-y divide-line overflow-hidden rounded-card border border-line">
      {items.map((item) => (
        <li key={item.question}>
          <details className="group">
            <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 p-5 font-heading text-base font-semibold text-ink marker:content-none hover:bg-sand">
              <span>{item.question}</span>
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                className="h-5 w-5 shrink-0 text-primary transition-transform group-open:rotate-180"
                fill="none"
                stroke="currentColor"
                strokeWidth={2}
              >
                <path d="M6 9l6 6 6-6" strokeLinecap="round" />
              </svg>
            </summary>
            <div className="px-5 pb-5">
              <p className="prose-body">{item.answer}</p>
            </div>
          </details>
        </li>
      ))}
    </ul>
  );
}
