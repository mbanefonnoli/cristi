import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import '../globals.css';
import { fontClassNames } from '@/lib/fonts';

export const metadata: Metadata = {
  title: 'Leads — Harmonized Home admin',
  // Belt and braces: robots.txt disallows /admin, the proxy sets
  // X-Robots-Tag, and this stops it being indexed if either is missed.
  robots: { index: false, follow: false, nocache: true },
};

/**
 * The admin is deliberately outside /[locale]: it is Cristi's own tool, it is
 * English only, and it must not appear in the public sitemap or hreflang set.
 * Access is gated by HTTP Basic Auth in proxy.ts.
 */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={fontClassNames}>
      <body className="min-h-dvh bg-sand text-ink antialiased">{children}</body>
    </html>
  );
}
