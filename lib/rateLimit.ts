import 'server-only';

import { createHash } from 'node:crypto';

import { getSupabaseAdmin } from './supabase';

export const RATE_LIMIT_MAX = 5;
export const RATE_LIMIT_WINDOW_MINUTES = 60;

/**
 * Hashes a client IP so it can be counted without being stored.
 *
 * Salted with the service role key, which never leaves the server, so the
 * stored digests cannot be reversed by dictionary attack over the IPv4 space
 * by anyone who only has the database.
 */
export function hashIp(ip: string): string {
  const salt = process.env.SUPABASE_SERVICE_ROLE_KEY ?? 'harmonized-home';
  return createHash('sha256').update(`${salt}:${ip}`).digest('hex');
}

/** Best-effort client IP from the proxy headers Vercel sets. */
export function clientIpFrom(headers: Headers): string {
  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0]!.trim();
  return headers.get('x-real-ip')?.trim() || 'unknown';
}

export type RateLimitResult = { allowed: boolean; remaining: number };

/**
 * Counts submissions from one hashed IP inside the window and records this
 * attempt.
 *
 * Fails OPEN: if the rate-limit table cannot be read we would rather accept a
 * genuine lead than lose it. Turnstile and the honeypot are the primary spam
 * defences; this is a backstop against a flood from one connection.
 */
export async function checkRateLimit(ip: string): Promise<RateLimitResult> {
  const ipHash = hashIp(ip);
  const since = new Date(
    Date.now() - RATE_LIMIT_WINDOW_MINUTES * 60 * 1000,
  ).toISOString();

  try {
    const supabase = getSupabaseAdmin();

    const { count, error } = await supabase
      .from('lead_submissions')
      .select('*', { count: 'exact', head: true })
      .eq('ip_hash', ipHash)
      .gte('created_at', since);

    if (error) throw error;

    const used = count ?? 0;
    if (used >= RATE_LIMIT_MAX) {
      return { allowed: false, remaining: 0 };
    }

    const { error: insertError } = await supabase
      .from('lead_submissions')
      .insert({ ip_hash: ipHash });

    if (insertError) throw insertError;

    return { allowed: true, remaining: RATE_LIMIT_MAX - used - 1 };
  } catch (error) {
    console.error('[rateLimit] check failed, allowing submission', error);
    return { allowed: true, remaining: RATE_LIMIT_MAX };
  }
}
