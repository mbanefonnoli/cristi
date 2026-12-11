# Harmonized Home — harmonizedhome.com

Presentation site for Cristi, an independent Enagic distributor in Constanța,
Romania. Five pages in English and Romanian, plus a demo-request form that
saves a lead and alerts Cristi by email and SMS.

**Nothing is sold on this site.** There is no checkout, no payment and no
ordering. Every "buy" intent goes to *Book a free demo* or *Ask about monthly
payments*; Cristi places orders manually through his upline.

---

## Contents

- [Stack](#stack)
- [Local setup](#local-setup)
- [Environment variables](#environment-variables)
- [Database](#database)
- [Project layout](#project-layout)
- [How to change the brand colours](#how-to-change-the-brand-colours)
- [How to add product photos and a 360° sequence](#how-to-add-product-photos-and-a-360-sequence)
- [How to fill in a product's details](#how-to-fill-in-a-products-details)
- [How to publish a blog post](#how-to-publish-a-blog-post)
- [The lead admin](#the-lead-admin)
- [Content and compliance rules](#content-and-compliance-rules)
- [Deploying to Cloudflare Workers](#deploying-to-cloudflare-workers)
- [Placeholder photos](#placeholder-photos)
- [Connecting the domain](#connecting-the-domain)

---

## Stack

| Concern | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, TypeScript) |
| Styling | Tailwind CSS v4 (tokens in `app/globals.css`) |
| Database | Supabase Postgres, **EU — Frankfurt** |
| Email | Resend |
| SMS | Twilio |
| Spam protection | Cloudflare Turnstile + honeypot + per-IP rate limit |
| i18n | next-intl, `/en/...` and `/ro/...` |
| Blog | Posts in Supabase, written in `/admin` |
| Analytics | Cloudflare Web Analytics (cookieless) |
| Fonts | Space Grotesk (headings), Inter (body), via `next/font` |
| Hosting | Cloudflare Workers, via `@opennextjs/cloudflare` |

Two implementation choices worth knowing about:

- **`proxy.ts`, not `middleware.ts`.** Next.js 16 renamed the file. It does
  two jobs: locale negotiation for public pages, and HTTP Basic Auth for
  `/admin`.
- **TypeScript is pinned to 5.x.** TypeScript 7 builds fine, but
  `typescript-eslint` (pulled in by `eslint-config-next`) refuses to run on
  it, which would cost us the `jsx-a11y` accessibility rules. Revisit when
  `typescript-eslint` supports TS 7.

## Local setup

Requires Node 20+ and pnpm.

```bash
pnpm install
cp .env.example .env.local   # then fill it in
pnpm dev                     # http://localhost:3000
```

The site works without any services configured, with these caveats:

- The demo form will reject submissions (Turnstile and Supabase are required).
- `/admin` returns 401 until `ADMIN_USER` and `ADMIN_PASSWORD` are set — it
  fails closed on purpose.

Other commands:

```bash
pnpm build       # production build
pnpm typecheck   # tsc --noEmit
pnpm lint        # eslint (includes jsx-a11y)
```

## Environment variables

Every variable is listed with a comment in [`.env.example`](.env.example).
Locally they go in `.env.local`; in production they are Cloudflare secrets
(see [Setting secrets](#setting-secrets)).

| Variable | Needed for |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URLs, sitemap, Open Graph, JSON-LD |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | Saving and reading leads |
| `RESEND_API_KEY`, `ALERT_EMAIL_TO`, `EMAIL_FROM` | Alert + confirmation email |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM`, `ALERT_SMS_TO` | SMS alert |
| `TURNSTILE_SITE_KEY`, `TURNSTILE_SECRET_KEY` | Spam check on the form |
| `ADMIN_USER`, `ADMIN_PASSWORD` | `/admin` Basic Auth |

The service role key bypasses row-level security. It is used only in server
code (`lib/supabase.ts` is marked `server-only`) and must never be exposed to
the browser or committed.

Cristi's phone, WhatsApp and email live in **one** file:
[`config/site.ts`](config/site.ts). Change them there, not in components.

## Database

Run the migrations in `supabase/migrations/` **in order** against a Supabase
project in the EU (Frankfurt) region — paste each into the SQL editor, or use
the Supabase CLI.

`001_leads.sql` creates:

- `leads` — the demo requests.
- `lead_submissions` — rate-limit counters holding a salted SHA-256 of the
  submitter's IP. **The raw IP is never stored.**

`002_posts.sql` creates `posts` — the blog, written in `/admin` — and seeds
the six planned articles as drafts.

All three tables have RLS enabled with **no policies**, so only the service
role can read or write them.

Two housekeeping functions are included. Schedule them (Supabase → Database →
Cron) or run them by hand:

- `prune_lead_submissions()` — deletes rate-limit rows older than 24 hours.
- `prune_inactive_leads()` — deletes leads older than 24 months, matching the
  retention period stated in the privacy policy.

### Room for v2

`leads` records an *enquiry*, keyed by a UUID. When real orders are added, an
`orders` table can reference `leads.id` without restructuring anything.
`leads.products` holds product slugs as plain text rather than foreign keys,
so renaming a product cannot damage a historical lead.

## Project layout

```
app/
  [locale]/            public pages (html/body + header/footer live here)
    page.tsx           home
    products/[slug]/   product template
    demo/              demo request form
    offices/           for offices and businesses
    blog/              index + [slug]
    privacy|terms|returns|cookies/
    not-found.tsx, error.tsx
  admin/               leads + blog editor (outside i18n, Basic Auth, noindex)
  api/lead/            lead intake route handler
  sitemap.ts, robots.ts, llms.txt/
  globals.css          ← all design tokens
components/            UI, including Viewer360 and DemoForm
config/site.ts         Cristi's contact details and legal identity
config/flags.ts        feature flags (testimonials are off)
content/products.ts    the five machines
content/legal.ts       legal page drafts, both languages
i18n/                  next-intl routing, navigation, request config
lib/                   schema, Supabase, Turnstile, rate limit, notify, posts, seo
messages/{en,ro}.json  all UI copy
proxy.ts               locale negotiation + admin Basic Auth
supabase/migrations/   SQL
```

## How to change the brand colours

All of them are in one `@theme` block at the top of
[`app/globals.css`](app/globals.css):

```css
@theme {
  --color-primary: #2f5d50;
  --color-ink: #1f1f1f;
  --color-muted: #45413b;
  --color-sand: #f5f3ef;
  --color-line: #d9d6d0;
  --radius-card: 12px;
  --radius-control: 8px;
}
```

Change a value and it changes everywhere — `bg-primary`, `text-muted`,
`border-line`, `rounded-card` and so on are generated from these tokens.
Fonts are tokens too (`--font-heading`, `--font-body`).

Two rules when changing colours:

1. Text on a background must keep a contrast ratio of at least **4.5:1**.
   Check it before shipping; `--color-primary` is used for white text on
   green buttons and for green text on white.
2. There are no hard-coded hex values in components. Keep it that way — the
   one exception is the HTML email template in `lib/notify.ts`, where email
   clients cannot use CSS variables. If you change the brand colour, update
   it there too.

## How to add product photos and a 360° sequence

Each product has a folder under `public/products/<slug>/`.

**Still photos.** Save them as `01.webp`, `02.webp`, `03.webp` in that
folder, matching the `images` list in `content/products.ts`.

**360° sequence.** Shoot the machine on a turntable, one frame per step —
36 frames (10° apart) is the usual choice. Export them as WebP, named with
a two-digit, 1-based index, into the `360/` subfolder:

```
public/products/k8/360/01.webp
public/products/k8/360/02.webp
...
public/products/k8/360/36.webp
```

Then edit the product's entry in [`content/products.ts`](content/products.ts):

```ts
{
  slug: 'k8',
  photosAvailable: true,   // was false — switches from placeholder to real images
  threeSixtyFrames: 36,    // was 0 — must match the number of files in 360/
  ...
}
```

That is the whole process. With `threeSixtyFrames: 0` the viewer falls back
to the first still image; with `photosAvailable: false` the gallery shows a
labelled grey placeholder instead of a broken image, which is why the site
looks honest rather than broken while photos are outstanding.

**Requirements for every image:** WebP, under 200 KB, shot against a plain
background, consistent framing and lighting across the sequence (a frame
that jumps in size or brightness makes the rotation look wrong). Keep the
frame order consistent — the viewer assumes they are sequential.

The viewer is keyboard-operable: left/right arrows step frames when it has
focus, and the slider underneath does the same thing for anyone who cannot
drag.

## How to fill in a product's details

Every description, spec and FAQ answer in `content/products.ts` currently
starts with `TODO`. Replace them from **Enagic's official brochures only** —
not from forum posts, not from other distributors' sites, not from memory.

Each field is an object with `en` and `ro`, so both languages must be filled:

```ts
description: {
  en: 'The K8 has eight platinum-dipped titanium plates…',
  ro: 'K8 are opt plăci de titan placate cu platină…',
},
```

`price` is `number | null`. While it is `null` the page shows "Ask for the
current price" and the `Product` JSON-LD omits `offers` — which is correct,
because publishing an offer with no price is invalid structured data. Set a
real number only when you are willing to keep it up to date.

To find everything still outstanding:

```bash
grep -rn "TODO" content/ config/ messages/
```

## How to publish a blog post

Posts are written in the admin, not in the repo. Cristi does not need git,
a GitHub account, or help from a developer.

1. Go to `/admin/posts` and click **Write a new post**.
2. Fill in the title, pick the language and category, write the article.
3. Leave **Publish this post** unticked to keep it a draft; tick it to go live.
4. Save. A published post appears on the site immediately.

The editor is a plain HTML form posting to a server action, so it works on a
phone and works with JavaScript disabled.

### How posts are stored

One row in the `posts` table per language version. Two rows sharing a `slug`
— one `en`, one `ro` — are the same post in two languages, which is what
keeps the language switcher and the `hreflang` pair working. This is the same
rule the old MDX files used, where both locale folders held the same filename.

A draft is genuinely invisible: not listed, its URL 404s, and it never
reaches the sitemap. Previewing a draft happens at
`/admin/posts/<id>/preview`, which sits behind the admin's Basic Auth.

### Writing safely

The body is **plain Markdown, not MDX**. It is compiled with
`format: 'md'`, so a stray `<` or `{` is literal text rather than code —
Cristi cannot write something that executes or fails to build. If a body
somehow still fails to compile, `components/PostBody.tsx` falls back to
rendering it as plain paragraphs rather than returning a 500.

One known quirk: something that looks like an HTML tag (`<nu>`) is treated as
HTML by Markdown and disappears from the output. Use the Preview button
before publishing and it is obvious.

### Compliance

The editor shows the rule in red next to the text box, and it is not
decoration: no health, medical, cure, prevention or disease claims, and no
earnings claims. The blog is the easiest place on the site to break this.

## The lead admin

`/admin`, protected by HTTP Basic Auth (`ADMIN_USER` / `ADMIN_PASSWORD`),
`noindex`, and disallowed in `robots.txt`. Two sections:

- **Leads** — newest first, filter by status, change status, save notes,
  export CSV.
- **Blog posts** (`/admin/posts`) — write, edit, preview, publish and delete
  posts in both languages.

With either credential unset the admin returns 401 — it fails closed rather
than falling open.

The CSV export contains personal data: it is sent with `no-store`, and values
beginning with `=`, `+`, `-` or `@` are prefixed with an apostrophe so a
spreadsheet cannot execute something typed into the form.

## Content and compliance rules

These are not style preferences. Breaking them creates legal exposure for
Cristi.

- **No health claims.** Nothing anywhere — copy, alt text, meta descriptions,
  blog posts, structured data — may say or imply that a machine treats,
  cures, prevents or diagnoses anything.
- **No earnings claims** and no "financial freedom" framing.
- **No fake social proof.** No invented testimonials, ratings, counters or
  urgency timers. The testimonials section is hidden behind
  `config/flags.ts` and stays hidden until Cristi has real testimonials
  **with written permission** from the people who gave them.
- **No pre-ticked consent.** The privacy consent box on the demo form must
  always start unticked.
- **The footer disclaimer appears on every page**, in both languages. It is
  in `messages/{en,ro}.json` under `footer.disclaimer`.
- **No cookie banner is needed** because the site sets nothing that requires
  consent: cookieless analytics, a language cookie you chose, and Turnstile.
  If anything that sets a non-essential cookie is ever added — an embedded
  video, a chat widget, an ad pixel, a different analytics tool — **a consent
  banner becomes mandatory** and `content/legal.ts` must be updated in the
  same change.
- **Accessibility: WCAG 2.1 AA.** Real `<button>`/`<a>`/`<label>`, visible
  focus rings, 44px touch targets, 4.5:1 contrast, alt text on every image,
  keyboard-operable 360° viewer and accordion, `prefers-reduced-motion`
  respected. `pnpm lint` runs `jsx-a11y`, but it cannot catch everything —
  tab through a page before shipping a change.
- **Form contents are never logged.** Error paths log identifiers and error
  codes only.

## Deploying to Cloudflare Workers

The site deploys to Cloudflare Workers via `@opennextjs/cloudflare`.

```bash
pnpm preview   # build + run the real Workers runtime locally
pnpm deploy    # build + deploy
```

### Read this before you trust the deploy

**Node middleware on Workers is experimental.** The build prints it:

> WARN Node.js middleware support is experimental in cloudflare, and not
> officially maintained by OpenNext maintainers. Use at your own risk.

`proxy.ts` is Node middleware, and it does two jobs: locale negotiation and
HTTP Basic Auth on `/admin`. If that support regresses, the proxy silently
stops running.

That is why admin auth is checked **twice**. `app/admin/layout.tsx` and
`app/admin/export/route.ts` re-check the same credentials in the render
path, via [`lib/adminAuth.ts`](lib/adminAuth.ts), so `/admin` stays locked
even with no proxy at all. Do not remove that second check as a
"duplicate" — it is the thing standing between a platform regression and
every lead's phone number.

After any deploy, confirm `/admin` returns 401 in a logged-out browser.

### Building on Windows

`pnpm cf-build` fails on Windows with `EPERM: operation not permitted,
symlink` unless symlink creation is allowed:

**Settings → System → For developers → Developer Mode → On**, then restart
the terminal.

Without it you get:

```
Error: EPERM: operation not permitted, symlink '...@swc/helpers' -> '...'
```

This only affects local builds. Cloudflare's own build system runs Linux
and is unaffected, so Git-triggered deploys work either way.

### Images are not optimized

Workers has no built-in Next image optimizer, so `images.unoptimized` is
set in [`next.config.ts`](next.config.ts). **Whatever is in `/public` is
what the visitor downloads.** The placeholder artwork is 7–9 KB each, but
real product photography must be exported as WebP and kept under 200 KB
per file, because nothing will shrink it for you.

To get optimization back, set up Cloudflare Images and point
`images.loader` at it.

### Setting secrets

Secrets do not go in `wrangler.jsonc`. Push each one:

```bash
pnpm wrangler secret put SUPABASE_URL
pnpm wrangler secret put SUPABASE_SERVICE_ROLE_KEY
pnpm wrangler secret put RESEND_API_KEY
pnpm wrangler secret put ALERT_EMAIL_TO
pnpm wrangler secret put EMAIL_FROM
pnpm wrangler secret put TWILIO_ACCOUNT_SID
pnpm wrangler secret put TWILIO_AUTH_TOKEN
pnpm wrangler secret put TWILIO_FROM
pnpm wrangler secret put ALERT_SMS_TO
pnpm wrangler secret put TURNSTILE_SITE_KEY
pnpm wrangler secret put TURNSTILE_SECRET_KEY
pnpm wrangler secret put ADMIN_USER
pnpm wrangler secret put ADMIN_PASSWORD
```

`NEXT_PUBLIC_SITE_URL` is baked in at build time, so set it in the build
environment, not as a secret.

### Why Cloudflare and not Vercel

Cloudflare's free tier permits commercial use; Vercel's Hobby plan does not,
so a commercial Vercel deploy starts at $20/month. The trade is the
experimental middleware support above and the loss of image optimization.
Both are managed rather than ignored — see the two sections above.

If this ever moves back to Vercel: remove `images.unoptimized`, delete
`wrangler.jsonc` and `open-next.config.ts`, and **keep** `lib/adminAuth.ts`.

## Placeholder photos

Every image on the site is generated demo artwork, not photography:

```bash
pnpm photos   # regenerates everything in public/site and public/products
```

[`scripts/make-placeholder-photos.mjs`](scripts/make-placeholder-photos.mjs)
writes PNGs using only `node:zlib`, so the repo needs no image library. They
are deliberately abstract — flat shapes with a hatched corner — so nobody
mistakes one for a real Enagic machine, and the alt text says "Placeholder
graphic ... standing in for a photo of ...".

To replace them with real photos:

1. Export as WebP, under 200 KB each.
2. Drop them in `public/products/<slug>/` and `public/site/`.
3. In [`content/products.ts`](content/products.ts), change the extension in
   `placeholderImages` from `.png` to `.webp` and rewrite the alt text to
   describe what the photograph actually shows.
4. Delete `scripts/make-placeholder-photos.mjs`.

## Connecting the domain

1. Buy `harmonizedhome.com`.
2. Cloudflare dashboard → Workers & Pages → your Worker → **Settings → Domains & Routes → Add**, enter
   `harmonizedhome.com`, and add `www.harmonizedhome.com` too, then
   redirect one to the other with a Cloudflare redirect rule.
3. If the domain's nameservers are on Cloudflare, adding a custom domain
   creates the DNS records for you. If not, move the domain to Cloudflare
   first — custom domains on Workers require it.
4. Cloudflare issues the SSL certificate automatically. Wait for the domain
   to show as active.
5. Set `NEXT_PUBLIC_SITE_URL=https://harmonizedhome.com` in Production and
   redeploy, so canonical URLs, `hreflang`, the sitemap and JSON-LD all point
   at the real domain.
6. Submit `https://harmonizedhome.com/sitemap.xml` in Google Search Console.

If email is also set up on the domain, add the Resend SPF and DKIM records
**before** sending the first real confirmation email, or it will land in spam.
