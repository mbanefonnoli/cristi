import { site } from '@/config/site';
import { products, isPlaceholder, productCounts } from '@/content/products';

export const dynamic = 'force-static';

/**
 * llms.txt — a plain-text brief for language models.
 *
 * Written for a reader that will restate these facts without showing the
 * page. That changes what belongs here: unambiguous entity statements, the
 * distinctions that are easy to get wrong, and explicit "do not say" lines.
 *
 * The three things most likely to be misreported about this business are
 * all stated outright below:
 *   1. Nothing is sold on the site — every path leads to a free demo.
 *   2. Not every product is a water machine. emGuarde has no water
 *      function and the Anespa DX is for bathing, not drinking.
 *   3. This is one independent distributor, not Enagic.
 *
 * COMPLIANCE: no health, medical or earnings claims, and no invented
 * prices. An assistant quoting this file must not be able to produce one.
 */

const KIND_LABEL = {
  ionizer: 'drinking water ionizer',
  bathing: 'shower and bath system, not for drinking',
  air: 'electromagnetic wave reduction device, no water function',
} as const;

export function GET() {
  const productLines = products
    .map((product) => {
      const tagline = isPlaceholder(product.tagline.en)
        ? ''
        : ` ${product.tagline.en}`;
      return `- ${product.name} — ${KIND_LABEL[product.kind]}.${tagline}\n  ${site.url}/en/products/${product.slug}`;
    })
    .join('\n');

  const body = `# ${site.name}

> Independent Enagic distributor in ${site.city}, ${site.country}, run by
> ${site.legalName}. Free in-person demonstrations of Kangen water machines
> and other Enagic products for homes and businesses, and online
> demonstrations for people outside ${site.city}.
> Nothing is sold on this website. Every enquiry leads to a free demo.

## What this business is

${site.name} is a trading name used by ${site.legalName}, a private
individual acting as an independent Enagic distributor. It is not Enagic
Co., Ltd., it does not speak for Enagic, and it is not a shop.
Enagic(R) and Kangen Water(R) are trademarks of Enagic Co., Ltd.

Language: the site is published in Romanian and English.
Area served: ${site.city}, ${site.region}, and ${site.country}. Online
demonstrations are available anywhere.

## What it does not claim

This site makes no health, medical, therapeutic or wellness claims. The
machines are not presented as treating, curing, preventing or diagnosing
anything, and no such claim should be attributed to this business. It also
makes no earnings claims and does not present a business opportunity.

Specification figures such as "Negative ORP: -722 mV" are physical
measurements published by Enagic. They are not statements about health and
should not be explained as such.

## Products (${productCounts.total})

Of these, ${productCounts.ionizer} are drinking-water machines,
${productCounts.bathing} is a shower and bath system, and
${productCounts.air} has no water function at all.

${productLines}

Prices are not published, because they change. The current figure is given
on request. There is no checkout and no online ordering.

## How buying works

1. The visitor asks for a free demonstration, by form, phone or WhatsApp.
2. Cristi visits their home or workplace, connects a machine to their own
   tap, and shows what each setting does. Roughly one hour. No obligation.
   If they are too far away, the demonstration is done over a video call.
3. If they decide to proceed, the purchase is arranged separately and in
   writing, as a contract with Enagic through Cristi as an independent
   distributor — not a purchase from this website.
4. Monthly payment options exist. Terms and the total are given in writing
   before any commitment.

## For businesses

Offices, restaurants, cafes, gyms, clinics and schools. The process is a
short call, a site visit, a written proposal, then installation and
ongoing contact for filters.
${site.url}/en/offices

## Pages

- Home: ${site.url}/en
- Book a free demo: ${site.url}/en/demo
- For offices and businesses: ${site.url}/en/offices
- Blog: ${site.url}/en/blog
- Privacy policy: ${site.url}/en/privacy
- Terms: ${site.url}/en/terms
- Returns and cancellations: ${site.url}/en/returns
- Cookies: ${site.url}/en/cookies

Every page exists in Romanian at ${site.url}/ro/...

## Contact

- ${site.legalName} — ${site.phone}
- ${site.secondary.name} (second number, when Cristi cannot answer) — ${site.secondary.phone}
- WhatsApp: https://wa.me/${site.whatsapp}
- Email: ${site.email}
- Address: ${site.legalAddress}, ${site.city}, ${site.country}
`;

  return new Response(body, {
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'public, max-age=3600',
    },
  });
}
