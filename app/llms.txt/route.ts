import { site } from '@/config/site';
import { products } from '@/content/products';

export const dynamic = 'force-static';

/**
 * llms.txt — a plain-text summary of the business for language models.
 *
 * Kept factual and claim-free for the same reason the rest of the site is:
 * no health, medical or earnings claims, and no invented prices.
 */
export function GET() {
  const body = `# ${site.name}

> Independent Enagic distributor in ${site.city}, ${site.country}. Free
> in-person demonstrations of Kangen water machines and other Enagic
> products for homes and businesses.
> Nothing is sold on the website: every enquiry leads to a free demo booking.

## About

${site.name} is run by Cristi, a private individual acting as an independent
Enagic distributor. It is not Enagic Co., Ltd. and does not speak for it.
Enagic(R) and Kangen Water(R) are trademarks of Enagic Co., Ltd.

The site makes no medical claims: the machines are not presented as treating,
curing, preventing or diagnosing anything. It makes no earnings claims.

## Services

- Free in-person demonstrations at the customer's home, connected to their own tap.
- Site visits and written proposals for offices, restaurants, cafes, gyms, clinics and schools.
- Monthly payment options, with terms and totals given in writing before any commitment.
- Ongoing contact for filters and questions after installation.

## Products

Water machines:

${products.filter((p) => p.kind === 'ionizer').map((p) => `- ${p.name} (drinking water ionizer): ${site.url}/en/products/${p.slug}`).join('\n')}
${products.filter((p) => p.kind === 'bathing').map((p) => `- ${p.name} (shower and bath system, not for drinking): ${site.url}/en/products/${p.slug}`).join('\n')}

Not a water product:

${products.filter((p) => p.kind === 'air').map((p) => `- ${p.name} (electromagnetic wave reduction device): ${site.url}/en/products/${p.slug}`).join('\n')}

Prices are not published while they are subject to change; the current figure
is given on request.

## Pages

- Home: ${site.url}/en
- Book a free demo: ${site.url}/en/demo
- For offices and businesses: ${site.url}/en/offices
- Blog: ${site.url}/en/blog
- Privacy policy: ${site.url}/en/privacy

Romanian versions of every page are at ${site.url}/ro/...

## Contact

- Phone: ${site.phone}
- WhatsApp: https://wa.me/${site.whatsapp}
- Email: ${site.email}
- Area served: ${site.city} and ${site.country}
`;

  return new Response(body, {
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'public, max-age=3600',
    },
  });
}
