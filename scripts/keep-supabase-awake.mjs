/**
 * Touches the Supabase database so a free-tier project is never paused.
 *
 *   node scripts/keep-supabase-awake.mjs
 *
 * WHY THIS EXISTS
 *
 * Supabase pauses a free project after 7 days with no database activity.
 * For a lead-capture site that is a silent failure mode: a quiet week, the
 * project pauses, and the next person who fills in the demo form gets an
 * error. Nobody finds out until Cristi wonders why the enquiries stopped.
 *
 * One cheap read per day is enough to keep it awake. This runs as a
 * scheduled GitHub Action (.github/workflows/keep-supabase-awake.yml), but
 * it is a plain Node script with no GitHub-specific code, so it works from
 * any scheduler — cron, a laptop, anything that can run Node.
 *
 * It reads one row count and writes nothing.
 */

import { readFileSync, existsSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';

// Load .env.local when running by hand; CI supplies real env vars instead.
if (existsSync('.env.local')) {
  for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    if (!process.env[key]) process.env[key] = trimmed.slice(eq + 1).trim();
  }
}

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not set.');
  process.exit(1);
}

const supabase = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const { count, error } = await supabase
  .from('leads')
  .select('*', { count: 'exact', head: true });

if (error) {
  // Exit non-zero so the scheduled run goes red and somebody notices.
  console.error('Keep-alive failed:', error.message);
  process.exit(1);
}

console.log(`Keep-alive OK — ${count ?? 0} leads. Project is awake.`);
