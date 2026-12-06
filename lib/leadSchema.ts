import { z } from 'zod';

import { productSlugs } from '@/content/products';
import { locales } from '@/i18n/routing';

export const DEMO_FOR = ['home', 'office', 'online'] as const;
export const CONTACT_PREF = ['phone', 'sms', 'whatsapp', 'email'] as const;

export type DemoFor = (typeof DEMO_FOR)[number];
export type ContactPref = (typeof CONTACT_PREF)[number];

/**
 * Validation messages are translation KEYS, not sentences. The client maps
 * them through `demo.validation.*` so the same schema can run on the server
 * and in the browser without duplicating copy or leaking English into a
 * Romanian form.
 */
const KEYS = {
  fullNameRequired: 'fullNameRequired',
  fullNameTooLong: 'fullNameTooLong',
  phoneRequired: 'phoneRequired',
  phoneInvalid: 'phoneInvalid',
  emailRequired: 'emailRequired',
  emailInvalid: 'emailInvalid',
  demoForRequired: 'demoForRequired',
  contactPrefRequired: 'contactPrefRequired',
  messageTooLong: 'messageTooLong',
  consentRequired: 'consentRequired',
  turnstileRequired: 'turnstileRequired',
} as const;

/** Permissive on format, strict on length: international numbers must work. */
const PHONE_RE = /^\+?[0-9][0-9\s().-]{6,19}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const leadSchema = z.object({
  locale: z.enum(locales),

  // The `error` param covers the wrong-type case too, so a missing field
  // yields a translation key rather than Zod's own English message.
  fullName: z
    .string({ error: KEYS.fullNameRequired })
    .trim()
    .min(1, KEYS.fullNameRequired)
    .max(120, KEYS.fullNameTooLong),

  phone: z
    .string({ error: KEYS.phoneRequired })
    .trim()
    .min(1, KEYS.phoneRequired)
    .max(32, KEYS.phoneInvalid)
    .refine((value) => PHONE_RE.test(value), KEYS.phoneInvalid),

  email: z
    .string({ error: KEYS.emailRequired })
    .trim()
    .min(1, KEYS.emailRequired)
    .max(254, KEYS.emailInvalid)
    .refine((value) => EMAIL_RE.test(value), KEYS.emailInvalid),

  products: z.array(z.enum(productSlugs as [string, ...string[]])).default([]),

  demoFor: z.enum(DEMO_FOR, { error: KEYS.demoForRequired }),

  contactPref: z.enum(CONTACT_PREF, { error: KEYS.contactPrefRequired }),

  preferredTimes: z.string().trim().max(400).optional().default(''),

  message: z
    .string()
    .trim()
    .max(2000, KEYS.messageTooLong)
    .optional()
    .default(''),

  wantsMonthlyInfo: z.boolean().default(false),

  /** Must be literally true — an unticked box is not consent. */
  consentGiven: z.literal(true, { error: KEYS.consentRequired }),

  sourcePage: z.string().max(500).optional().default(''),

  utm: z.record(z.string(), z.string()).optional().default({}),
});

export type LeadInput = z.infer<typeof leadSchema>;

/** Fields the browser posts on top of the lead itself. */
export const leadRequestSchema = leadSchema.extend({
  turnstileToken: z
    .string({ error: KEYS.turnstileRequired })
    .min(1, KEYS.turnstileRequired),
  /**
   * Honeypot. Real people never see this field, so anything in it means a
   * bot filled the form automatically.
   */
  companyWebsite: z.string().max(200).optional().default(''),
});

export type LeadRequest = z.infer<typeof leadRequestSchema>;

/** Every message key this schema can produce, for safe UI lookup. */
export const VALIDATION_KEYS = new Set<string>(Object.values(KEYS));

/**
 * True when a message came from this schema and therefore has a translation.
 * Anything else is Zod's own English text and must not be shown to a visitor.
 */
export function isValidationKey(value: string): boolean {
  return VALIDATION_KEYS.has(value) || value === 'turnstileFailed' || value === 'rateLimited';
}

/** Flattens Zod issues into `{ fieldName: messageKey }` for the form UI. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const result: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = issue.path[0];
    if (typeof field === 'string' && !result[field]) {
      result[field] = issue.message;
    }
  }
  return result;
}
