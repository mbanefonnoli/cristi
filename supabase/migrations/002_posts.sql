-- Harmonized Home — blog posts
--
-- Moves blog content out of MDX files in the repo and into the database, so
-- Cristi can write and publish from /admin without touching git.
--
-- One row per language version. Two rows sharing a slug (one 'en', one 'ro')
-- are the same post in two languages, which is what keeps the language
-- switcher and the hreflang pair working — the same rule the MDX files used,
-- where both folders held the same filename.
--
-- Access model is identical to `leads`: RLS on, no policies, service role
-- only. The public blog pages read through server code, never the browser.

create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  locale text not null check (locale in ('en','ro')),
  slug text not null,

  title text not null,
  excerpt text not null default '',
  category text not null check (category in ('how-it-works','maintenance','choosing')),

  -- Plain Markdown, written in the admin editor. Rendered with MDX in
  -- `format: 'md'` mode so a stray '<' or '{' is literal text, not code.
  body text not null default '',

  -- Path under /public, or null.
  cover text,

  published boolean not null default false,
  -- Set the first time a post is published; drives the public sort order.
  published_at timestamptz
);

-- A slug identifies a post within one language.
create unique index if not exists posts_locale_slug_idx on posts (locale, slug);

-- The public index lists published posts, newest first, optionally by category.
create index if not exists posts_public_idx
  on posts (locale, published, published_at desc);
create index if not exists posts_category_idx on posts (category);

comment on table posts is
  'Blog posts, authored in /admin. One row per language version; rows sharing a slug are translations of each other.';
comment on column posts.published_at is
  'Stamped when published becomes true. Null while the post has never been published.';
comment on column posts.body is
  'Plain Markdown. COMPLIANCE: no health, medical, cure, prevention or disease claims, and no earnings claims.';

alter table posts enable row level security;
-- Intentionally no policies: service role only.

-- Keep updated_at honest without relying on the application to remember.
create or replace function set_posts_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists posts_set_updated_at on posts;
create trigger posts_set_updated_at
  before update on posts
  for each row execute function set_posts_updated_at();

-- --------------------------------------------------------------- seed data
-- The six planned posts, carried over from the MDX seeds. All unpublished:
-- they are titles and a reminder of the rules, not finished articles.

insert into posts (locale, slug, title, category, excerpt, body, published)
values
  ('en', 'how-a-water-ionizer-works', 'How a water ionizer works', 'how-it-works', '',
   $body$TODO: write this post.

Describe what the machine does mechanically and what it needs. No health, medical, cure, prevention or disease claims, and no earnings claims.$body$, false),

  ('en', 'when-to-change-the-filter', 'When to change the filter', 'maintenance', '',
   $body$TODO: write this post.

How often, what tells you it is due, what it costs, and who fits it.$body$, false),

  ('en', 'k8-vs-sd501-platinum-which-fits-your-home', 'K8 vs SD501 Platinum: which fits your home?', 'choosing', '',
   $body$TODO: write this post.

Compare the two models factually — size, plates, flow, price band. No health claims.$body$, false),

  ('en', 'paying-monthly-how-it-works', 'Paying monthly: how it works', 'choosing', '',
   $body$TODO: write this post.

Explain the monthly options plainly, including the total paid. No earnings claims, no hidden fees.$body$, false),

  ('en', 'cleaning-your-machine', 'Cleaning your machine', 'maintenance', '',
   $body$TODO: write this post.

The cleaning cycle, how often to run it, and what Cristi handles.$body$, false),

  ('en', 'setting-up-a-machine-at-the-office', 'Setting up a machine at the office', 'how-it-works', '',
   $body$TODO: write this post.

Plumbing, placement, who looks after the filters.$body$, false),

  ('ro', 'how-a-water-ionizer-works', 'Cum funcționează un ionizator de apă', 'how-it-works', '',
   $body$TODO: de scris acest articol.

Descrieți ce face aparatul din punct de vedere tehnic și de ce are nevoie. Fără afirmații despre sănătate, medicale, de vindecare, de prevenire sau legate de boli și fără afirmații despre câștiguri.$body$, false),

  ('ro', 'when-to-change-the-filter', 'Când se schimbă filtrul', 'maintenance', '',
   $body$TODO: de scris acest articol.

Cât de des, după ce semne se cunoaște, cât costă și cine îl montează.$body$, false),

  ('ro', 'k8-vs-sd501-platinum-which-fits-your-home', 'K8 sau SD501 Platinum: care se potrivește casei dumneavoastră?', 'choosing', '',
   $body$TODO: de scris acest articol.

Comparați cele două modele factual — dimensiuni, plăci, debit, interval de preț. Fără afirmații medicale.$body$, false),

  ('ro', 'paying-monthly-how-it-works', 'Plata în rate: cum funcționează', 'choosing', '',
   $body$TODO: de scris acest articol.

Explicați clar opțiunile de plată lunară, inclusiv totalul plătit. Fără afirmații despre câștiguri, fără costuri ascunse.$body$, false),

  ('ro', 'cleaning-your-machine', 'Curățarea aparatului', 'maintenance', '',
   $body$TODO: de scris acest articol.

Ciclul de curățare, cât de des se face și de ce se ocupă Cristi.$body$, false),

  ('ro', 'setting-up-a-machine-at-the-office', 'Instalarea unui aparat la birou', 'how-it-works', '',
   $body$TODO: de scris acest articol.

Instalație sanitară, amplasare, cine se ocupă de filtre.$body$, false)

on conflict (locale, slug) do nothing;
