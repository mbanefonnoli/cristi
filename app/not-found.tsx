import Link from 'next/link';

import { fontClassNames } from '@/lib/fonts';
import { site } from '@/config/site';

import './globals.css';

/**
 * Root 404, for paths outside any locale (and anything the proxy did not
 * rewrite). It carries no locale, so both languages are shown side by side
 * rather than guessing one.
 */
export default function RootNotFound() {
  return (
    <html lang="en" className={fontClassNames}>
      <body className="flex min-h-dvh items-center justify-center bg-surface text-ink antialiased">
        <main className="container-page max-w-xl py-20 text-center">
          <p className="font-heading text-sm font-semibold uppercase tracking-wide text-primary">
            404
          </p>
          <h1 className="mt-3 font-heading text-3xl">Page not found</h1>
          <p className="prose-body mt-4">
            That page does not exist, or it has moved.
          </p>
          <p className="prose-body mt-2" lang="ro">
            Pagina nu există sau a fost mutată.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/en" className="btn-primary">
              English
            </Link>
            <Link href="/ro" className="btn-secondary" lang="ro">
              Română
            </Link>
          </div>
          <p className="mt-10 text-sm text-muted">
            {site.name} — {site.phoneDisplay}
          </p>
        </main>
      </body>
    </html>
  );
}
