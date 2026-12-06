import type { ReactNode } from 'react';

/**
 * Pass-through root layout.
 *
 * `<html>` and `<body>` are rendered by the segment layouts, because the
 * `lang` attribute depends on the locale segment (`app/[locale]/layout.tsx`)
 * and `/admin` is deliberately not localized (`app/admin/layout.tsx`).
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return children;
}
