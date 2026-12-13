/**
 * Single source of truth for Cristi's contact details and business identity.
 * Nothing here should be duplicated inside components.
 */

export const site = {
  name: 'Harmonized Home',
  /** Full legal name of the person running the site. Appears on all four legal pages. */
  legalName: 'Cristi Shaddai',
  /**
   * Postal address, printed on all four legal pages as part of the
   * controller disclosure. A postcode would be better if he has one.
   */
  legalAddress: 'Al. Luminii nr. 2, et. 1, Constanța',
  city: 'Constanța',
  region: 'Constanța County',
  country: 'Romania',
  countryCode: 'RO',

  /** E.164, used for tel: links and structured data. */
  phone: '+40727284658',
  /** Pretty form shown to humans. */
  phoneDisplay: '+40 727 284 658',
  /** Digits only, used for wa.me links. */
  whatsapp: '40727284658',
  /** Public contact address, also where lead alerts are sent. */
  email: 'crsistisarpe@gmail.com',

  /**
   * Alina, Cristi's wife, as a second number for when he cannot pick up.
   * Shown as a fallback, never as the primary way to get in touch.
   */
  secondary: {
    name: 'Alina Shaddai',
    /** Informal form, used in buttons and running copy. */
    firstName: 'Alina',
    phone: '+40726872806',
    phoneDisplay: '+40 726 872 806',
    whatsapp: '40726872806',
  },

  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://harmonizedhome.com',

  /** Shown on the About section. TODO: replace with Cristi's own words. */
  ownerFirstName: 'Cristi',
} as const;

export const telHref = `tel:${site.phone}`;
export const secondaryTelHref = `tel:${site.secondary.phone}`;
export const mailtoHref = `mailto:${site.email}`;

export function waHref(message?: string) {
  const base = `https://wa.me/${site.whatsapp}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** Bumped whenever the consent wording changes, so stored leads stay auditable. */
export const CONSENT_TEXT_VERSION = '2026-12-06.v1';
