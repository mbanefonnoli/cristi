/**
 * Build-time feature flags.
 *
 * showTestimonials stays false until Cristi has real testimonials with
 * written permission from the people who gave them. Do not flip it to
 * populate the section with sample text.
 */
export const flags = {
  showTestimonials: false,
} as const;
