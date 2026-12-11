import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import '../globals.css';
import { fontClassNames } from '@/lib/fonts';
import { isAdminRequest } from '@/lib/adminAuth';
import { AdminLocked } from '@/components/admin/AdminLocked';

export const metadata: Metadata = {
  title: 'Leads — Harmonized Home admin',
  // Belt and braces: robots.txt disallows /admin, the proxy sets
  // X-Robots-Tag, and this stops it being indexed if either is missed.
  robots: { index: false, follow: false, nocache: true },
};

/** Never cached, and never statically rendered — it holds personal data. */
export const dynamic = 'force-dynamic';

/**
 * The admin is deliberately outside /[locale]: it is Cristi's own tool, it is
 * English only, and it must not appear in the public sitemap or hreflang set.
 *
 * Access is gated twice. proxy.ts returns a 401 with a Basic Auth challenge
 * before a request reaches here. This layout then checks the same
 * credentials again and refuses to render any admin page without them, so
 * the data stays protected even if the proxy does not run — which is a real
 * possibility on Cloudflare Workers, where Node middleware support is
 * experimental. See lib/adminAuth.ts.
 */
export default async function AdminLayout({ children }: { children: ReactNode }) {
  const authorized = await isAdminRequest();

  return (
    <html lang="en" className={fontClassNames}>
      <body className="min-h-dvh bg-sand text-ink antialiased">
        {authorized ? children : <AdminLocked />}
      </body>
    </html>
  );
}
