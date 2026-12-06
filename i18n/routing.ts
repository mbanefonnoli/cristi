import { defineRouting } from 'next-intl/routing';

export const locales = ['en', 'ro'] as const;
export type Locale = (typeof locales)[number];

export const routing = defineRouting({
  locales,
  /**
   * `en` is the fallback. Romanian browsers are matched by Accept-Language
   * negotiation in the middleware, so a `ro-RO` visitor lands on /ro.
   */
  defaultLocale: 'en',
  localePrefix: 'always',
  localeDetection: true,
});

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}
