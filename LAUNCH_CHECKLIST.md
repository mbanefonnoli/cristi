# Launch checklist — harmonizedhome.com

Target launch: **10 December 2026.**

Work top to bottom. Anything in **Blockers** must be done before the domain
points at the site — several of them are legal or compliance items, not
polish.

---

## Blockers — do not launch without these

### Approval and identity

- [ ] **Enagic / upline approval of the site obtained.** Send them the
      preview URL and get the sign-off in writing. Distributor agreements
      usually restrict what a distributor may publish; this is the one item
      that can force a rewrite, so do it first, not last.
- [x] Distributor status confirmed active, and he may present these four
      products. SD501 was dropped on his instruction
      (12 Dec 2026); only the Platinum version is listed now.
- [ ] **Confirm each product name against Enagic's own Romanian materials.**
      `emGuarde` was initially wrong in two ways here (spelled "E-Mguard" and
      described as a water machine). Check the others the same way.
- [ ] **emGuarde copy reviewed specifically for EMF health claims.** It is the
      highest-risk product on the site: no protection, sleep, fatigue,
      symptom or "EMF sensitivity" wording anywhere, including specs and FAQ.
- [x] `site.legalName` set to **Cristi Shaddai**. It prints on all four
      legal pages.
- [x] `site.legalAddress` set to **Al. Luminii nr. 2, et. 1, Constanța**.
      It prints on all four legal pages.
- [ ] Add a postcode if Cristi has one — a controller disclosure is
      stronger with a complete address.
- [x] Cristi's real number (+40 727 284 658) and Alina's secondary number
      (+40 726 872 806) are in `config/site.ts`.
- [ ] **Check the spelling of `crsistisarpe@gmail.com`.** It reads like a
      transposition of `cristisarpe@` — "crsisti" rather than "cristi". It
      is used as the public contact address and as the destination for
      every lead alert, so a wrong character means silently losing enquiries.
      Send one test message to it before launch.
- [ ] Note the surname mismatch: the legal name is Shaddai, the email says
      sarpe. Harmless if intentional, worth a glance if not.
- [x] **Alina Shaddai** has agreed to her number being published and
      knows what calls to expect.

### Legal pages

- [ ] **Cristi reads all four legal pages end to end** (`/privacy`, `/terms`,
      `/returns`, `/cookies`, in both languages) and confirms they describe
      what he actually does. They are marked **DRAFT** and are written to be
      understood, not lawyer-reviewed.
- [ ] Resolve the `TODO`s inside [`content/legal.ts`](content/legal.ts):
  - [x] GDPR Chapter V safeguards stated: Supabase keeps data in the EU;
        Resend, Twilio and Cloudflare rely on Standard Contractual Clauses
        and, where applicable, the EU–US Data Privacy Framework.
  - [ ] The exact withdrawal window and who the purchase contract is with.
        The page now says the terms are in the paperwork before signing,
        which is true and no longer shows a TODO, but naming the window
        outright is better. Ask the upline.
  - [x] Warranty lengths published on the returns page: 5 years K8 and
        SD501 Platinum, 3 years Anespa DX, 1 year emGuarde.
  - [ ] Warranty **claim procedure** — who the customer contacts and what
        proof they need. Ask the upline.
- [x] Removed `robots: { index: false }` from the four legal pages
      (`app/[locale]/{privacy,terms,returns,cookies}/page.tsx`) and add their
      paths to [`app/sitemap.ts`](app/sitemap.ts). They are deliberately
      excluded from indexing while they say DRAFT.
- [x] DRAFT banner removed from `components/LegalPage.tsx`.
- [ ] Consider having the privacy policy checked by someone qualified. Cristi
      is the data controller personally.

### Product content

- [ ] **Every `TODO` in [`content/products.ts`](content/products.ts) filled
      from Enagic's official brochures** — descriptions, taglines, all eight
      spec rows per machine, care and filter notes, and FAQ answers, in
      **both** English and Romanian. Run `grep -rn "TODO" content/ config/`
      to list what is left.
- [ ] **Verify every spec figure against Enagic's Romanian materials.**
      K8, SD501 Platinum and Anespa DX are filled from enagic.com.
      Still outstanding:
  - [x] SD501 Platinum: all 12 spec rows filled from Enagic's published
        table. (The earlier "5 of 12" gap was the plain SD501, now dropped.)
  - [ ] Anespa DX: which shower/bath fittings it attaches to in Romania,
        and how often the cartridge is replaced. Both are blank on the
        product page right now — see the note below.
  - [x] **emGuarde confirmed as the portable unit** — everything written matches it.
  - [ ] Descriptions are adapted from Enagic's own copy with health and
        wellness wording removed (see the notes in content/products.ts).
        Have Cristi and the upline read all five before launch.
  - [x] K8 languages set to **8** on Cristi's instruction, matching
        Enagic's comparison table rather than its product page.
- [ ] **Never annotate the Negative ORP row.** The number alone is a
      measurement; explaining what it supposedly does to the body is a
      health claim and is prohibited.
- [ ] Decide per machine whether to publish a price. Leaving `price: null`
      shows "Ask for the current price", which is correct if prices move.
- [ ] Replace `home.aboutBody` in `messages/en.json` and `messages/ro.json`
      with Cristi's own bio, in the first person.

### Photos

- [ ] Product stills in `public/products/<slug>/` as WebP under 200 KB.
- [ ] 360° frame sequences in `public/products/<slug>/360/` (see the README).
- [ ] Set `photosAvailable: true` and the correct `threeSixtyFrames` for each
      product that has photos.
- [ ] Hero photo, offices photo and Cristi's portrait. Every remaining grey
      box on the site is a labelled placeholder.
- [x] Logo, favicon, apple touch icon and Open Graph image generated
      from the droplet mark (`pnpm brand`).
- [x] **Enagic product photography approved for use.** Still worth
      asking for media-kit versions — they will be higher resolution.
- [ ] **Replace `portrait.webp`** with a real photograph of Cristi. It is
      still generated placeholder artwork. Do not use an AI-generated
      person for a real named individual.
- [ ] Decide whether to keep the two AI-generated scene photos
      (`hero.webp`, `offices.webp`, made with Kling). They show a kitchen
      and a workplace kitchen, no product and no people. Real photos of
      Cristi's own installs would be better if he has any.
- [ ] Shoot or obtain 360° frame sequences — still the one thing no
      source provides. The viewer falls back to a still until then.
- [ ] Check every `alt` text: descriptive, and **no health claims**.

### Services and environment

- [ ] Supabase project created **in the EU (Frankfurt)** region — not US.
- [ ] Both migrations run **in order**: `001_leads.sql` then
      `002_posts.sql`. Confirm `leads`, `lead_submissions` and `posts` exist
      and that **RLS is on with no policies** on all three.
- [ ] Open `/admin/posts` and confirm the six seeded drafts are listed.
- [ ] Write a throwaway post, preview it, publish it, check it appears on
      `/ro/blog`, then unpublish and delete it.
- [ ] **Add the Supabase keep-alive.** A free project pauses after 7 days
      of no database activity, which would silently drop the next lead.
      Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` as repository
      secrets, then run the "Keep Supabase awake" workflow once by hand to
      prove it. Not needed on Supabase Pro.
- [ ] Schedule `prune_lead_submissions()` (daily) and `prune_inactive_leads()`
      (monthly) in Supabase Cron. The 24-month retention is a promise made in
      the privacy policy — it needs something actually enforcing it.
- [ ] Resend account, and the sending domain **verified with SPF and DKIM**.
      Until this is done, confirmation emails go to spam.
- [ ] `EMAIL_FROM` set to a verified sender on that domain.
- [x] SMS dropped. Twilio removed from the code, the dependencies and
      the privacy policy's processor list. Cristi is alerted by email.
- [ ] Cloudflare Turnstile site created for `harmonizedhome.com`; site key and
      secret key set.
- [ ] `ADMIN_USER` and `ADMIN_PASSWORD` set to a strong, unique password
      stored in a password manager. `/admin` exposes every lead's personal
      data behind this one password.
- [ ] Every secret in `.env.example` pushed with `pnpm wrangler secret put`.
- [ ] `NEXT_PUBLIC_SITE_URL=https://harmonizedhome.com` in the build
      environment (it is baked in at build time, not read at runtime).
- [ ] Cloudflare Web Analytics enabled in the dashboard. It is cookieless,
      which is what keeps the no-consent-banner position valid.
- [ ] **After deploying, open `/admin` in a logged-out browser and confirm
      it returns 401.** Node middleware on Workers is experimental, so the
      proxy that normally enforces this can regress. `lib/adminAuth.ts` is
      the second lock — verify, do not assume.
- [ ] Windows only: Developer Mode on, or `pnpm cf-build` fails with
      `EPERM ... symlink`. Cloudflare's own Linux build is unaffected.
- [ ] Re-check every image in `/public` is WebP and under 200 KB.
      `images.unoptimized` is set because Workers has no image optimizer,
      so nothing will shrink an oversized photo for you.

### Domain

- [ ] `harmonizedhome.com` purchased.
- [ ] Domain added in Cloudflare (Workers & Pages → Settings → Domains),
      apex and `www` both configured.
- [ ] SSL certificate issued and the domain shows as active in Cloudflare.
- [ ] `https://harmonizedhome.com` and `http://` both resolve to HTTPS.
- [ ] `www` redirects to the apex (or the other way — just pick one).

### End-to-end test

- [ ] **Submit the demo form on a real phone, on mobile data, in Romanian**,
      and confirm all three outcomes:
  - [ ] the lead appears in `/admin`
  - [ ] Cristi receives the alert email, with working `tel:` and WhatsApp links
  - [ ] the customer receives the confirmation email, in Romanian, not in spam
- [ ] Repeat in English.
- [ ] Submit from a product page and confirm that machine arrives preselected.
- [ ] Submit from the offices CTA and confirm `demo_for=office` arrives.
- [ ] Try submitting with the consent box unticked — it must be refused.
- [ ] Submit six times in an hour from one connection — the sixth must be
      rate-limited.
- [ ] Delete the test leads from the database afterwards.

### Compliance read-through

- [ ] Read every page in both languages looking only for health, medical,
      cure, prevention or disease claims. Include alt text, meta descriptions
      and JSON-LD. Anything found gets rewritten, not softened.
- [ ] Same pass for earnings or "financial freedom" claims.
- [ ] Confirm the footer disclaimer appears on every page, in both languages.
- [ ] Confirm `flags.showTestimonials` is still `false` unless real
      testimonials exist **with written permission**.
- [ ] Confirm the consent checkbox is unticked on first load.
- [ ] Confirm no cookie-setting script has been added. If one has, a consent
      banner is now mandatory and the cookies page must be updated.

---

## Verify before launch

### Build and code

- [ ] `pnpm build` passes
- [ ] `pnpm typecheck` passes
- [ ] `pnpm lint` passes with no warnings
- [ ] No `.env` file committed; `git log -p -- .env*` shows nothing secret

### Responsive and accessibility

- [ ] Every page checked at **375**, **768** and **1280** px
- [ ] Primary CTA visible without scrolling on mobile (375px)
- [ ] Sticky mobile bar does not cover the footer or any form control
- [ ] Tab through the home page, a product page and the demo form: focus is
      always visible and never trapped
- [ ] 360° viewer operable with left/right arrow keys and with the slider
- [ ] FAQ accordion operable by keyboard
- [ ] Form errors announced — submit the empty form with a screen reader on
- [ ] Text contrast ≥ 4.5:1 everywhere (check white-on-green buttons)
- [ ] Zoom to 200%: nothing clipped or overlapping
- [ ] Test with `prefers-reduced-motion: reduce` enabled

### i18n

- [ ] A browser set to Romanian lands on `/ro`; anything else lands on `/en`
- [ ] The language switcher keeps you on the same page
- [ ] No English text left on Romanian pages, and no untranslated keys
- [ ] Romanian diacritics render correctly (ă â î ș ț)

### SEO

- [ ] Every page has a unique `<title>` and meta description, in both languages
- [ ] `hreflang` alternates correct on all pages (`en`, `ro`, `x-default`)
- [ ] `https://harmonizedhome.com/sitemap.xml` loads and lists both languages
- [ ] `robots.txt` disallows `/admin`
- [ ] `llms.txt` loads and reads correctly
- [ ] `Product` JSON-LD validates, with **no `offers`** while price is null
      and **no `aggregateRating`** anywhere
- [ ] `LocalBusiness` JSON-LD validates
- [ ] Open Graph preview looks right — paste the live link into WhatsApp
      once the domain exists. The card is built and every page carries it.
- [ ] Every image is WebP and under 200 KB

### Privacy and security

- [ ] `/admin` returns 401 without credentials, from a logged-out browser
- [ ] `/admin/export` also returns 401 without credentials
- [ ] `/admin` is not in the sitemap and is disallowed in `robots.txt`
- [ ] The service role key is not in any client bundle:
      `grep -r "service_role" .next/static/` returns nothing
- [ ] Confirm raw IPs are not stored — `lead_submissions` holds hashes only
- [ ] Cloudflare Web Analytics enabled; no other third-party script present

---

## After launch

- [ ] Google Search Console: property created, ownership verified, sitemap
      submitted
- [ ] Google Business Profile created for Constanța, with the same phone
      number and no health claims in the description
- [ ] Add Cristi's public profile links to `sameAs` in
      [`lib/seo.ts`](lib/seo.ts) if he has any
- [ ] Send a test lead a week after launch to confirm nothing has silently
      broken (API keys expire, Twilio balances run out)
- [ ] Write the six seeded blog posts in `/admin/posts` and publish each when
      it is ready
- [ ] Show Cristi how to write a post — it is his tool, and he will not use
      it if nobody walks him through it once
- [ ] Diarise: review the 24-month lead retention is actually running

---

## Known deliberate gaps in v1

Not oversights — scoped out, and worth saying out loud so nobody "fixes"
them by accident:

- **No checkout, payments or ordering.** Enagic has no public order API and
  Cristi's distributor setup is not confirmed. Every buying intent routes to
  a demo booking.
- **No third-party CMS.** The blog editor is built into `/admin`, behind the
  same password as the leads.
- **No testimonials.** The section exists behind a flag and stays off until
  real ones with written permission exist.
- **No cookie banner,** because nothing requiring consent is set. This
  becomes wrong the moment a third-party script is added.
- **Prices are hidden by default** (`price: null`) rather than risking a
  stale figure.
