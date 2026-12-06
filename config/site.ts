/**
 * Single source of truth for Cristi's contact details and business identity.
 * Nothing here should be duplicated inside components.
 */

export const site = {
  name: 'Harmonized Home',
  /** Full legal name of the person running the site. TODO: confirm before launch. */
  legalName: 'TODO: Cristi — full legal name',
  /** Postal address for the legal pages. TODO: confirm before launch. */
  legalAddress: 'TODO: street, number, Constanța, Romania',
  city: 'Constanța',
  region: 'Constanța County',
  country: 'Romania',
  countryCode: 'RO',

  /** E.164, used for tel: links and structured data. */
  phone: '+40700000000',
  /** Pretty form shown to humans. */
  phoneDisplay: '+40 700 000 000',
  /** Digits only, used for wa.me links. */
  whatsapp: '40700000000',
  email: 'cristi@harmonizedhome.com',

  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://harmonizedhome.com',

  /** Shown on the About section. TODO: replace with Cristi's own words. */
  ownerFirstName: 'Cristi',
} as const;

export const telHref = `tel:${site.phone}`;
export const mailtoHref = `mailto:${site.email}`;

export function waHref(message?: string) {
  const base = `https://wa.me/${site.whatsapp}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** Bumped whenever the consent wording changes, so stored leads stay auditable. */
export const CONSENT_TEXT_VERSION = '2026-12-06.v1';
