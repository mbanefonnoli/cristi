/**
 * Supabase connection check.
 *
 *   node scripts/check-supabase.mjs
 *
 * Confirms the credentials work, both migrations have been run, and the
 * seeded posts are there. Read-only: it writes nothing and prints no key.
 */

import { readFileSync, existsSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

// Minimal .env.local reader, so this works without extra dependencies.
function loadEnv() {
  if (!existsSync('.env.local')) return;
  for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = value;
  }
}

loadEnv();

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

const ok = (m) => console.log(`  PASS  ${m}`);
const bad = (m) => console.log(`  FAIL  ${m}`);

console.log('\nChecking Supabase setup\n');

if (!url || !key) {
  bad('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY missing from .env.local');
  console.log('\n  Add both, then run this again.\n');
  process.exit(1);
}
ok(`credentials found (${url})`);

if (!url.includes('.supabase.co')) {
  console.log(`  WARN  that URL looks unusual — expected https://<ref>.supabase.co`);
}

const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

let failures = 0;

async function checkTable(table, label) {
  const { error, count } = await supabase
    .from(table)
    .select('*', { count: 'exact', head: true });

  if (error) {
    bad(`${label} — ${error.message}`);
    failures += 1;
    return null;
  }
  ok(`${label} (${count ?? 0} rows)`);
  return count ?? 0;
}

await checkTable('leads', 'table "leads" exists (migration 001)');
await checkTable('lead_submissions', 'table "lead_submissions" exists (migration 001)');
const posts = await checkTable('posts', 'table "posts" exists (migration 002)');

if (posts !== null) {
  const { data, error } = await supabase
    .from('posts')
    .select('locale, published');

  if (error) {
    bad(`could not read posts — ${error.message}`);
    failures += 1;
  } else {
    const en = data.filter((p) => p.locale === 'en').length;
    const ro = data.filter((p) => p.locale === 'ro').length;
    const live = data.filter((p) => p.published).length;

    if (data.length === 0) {
      console.log('  WARN  posts table is empty — the seed block of 002 did not run');
    } else {
      ok(`seeded posts: ${en} English, ${ro} Romanian, ${live} published`);
    }
  }
}

console.log(
  failures === 0
    ? '\nAll good. Start the site and open /admin/posts.\n'
    : `\n${failures} check(s) failed — see the messages above.\n`,
);

process.exit(failures === 0 ? 0 : 1);
