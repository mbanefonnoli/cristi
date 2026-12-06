import { NextResponse } from 'next/server';

import { CONSENT_TEXT_VERSION } from '@/config/site';
import { fieldErrors, leadRequestSchema } from '@/lib/leadSchema';
import { checkRateLimit, clientIpFrom } from '@/lib/rateLimit';
import {
  sendCustomerConfirmationEmail,
  sendLeadAlertEmail,
  sendLeadAlertSms,
} from '@/lib/notify';
import { getSupabaseAdmin } from '@/lib/supabase';
import { verifyTurnstile } from '@/lib/turnstile';

export const runtime = 'nodejs';
/** Never cached: every request writes. */
export const dynamic = 'force-dynamic';

/**
 * Lead intake.
 *
 * Order matters: cheap spam checks first, then validation, then the database
 * insert, and only then notifications. Once the row is saved the response is
 * a success regardless of what email or SMS do, because a lost notification
 * is recoverable from /admin and a lost lead is not.
 *
 * Form contents are never logged.
 */
export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'bad_request' }, { status: 400 });
  }

  // 1a. Honeypot. A real browser never shows this field, so any value is a bot.
  //     Answer 200 so the bot has nothing to learn and does not retry.
  if (
    typeof payload === 'object' &&
    payload !== null &&
    'companyWebsite' in payload &&
    typeof (payload as { companyWebsite: unknown }).companyWebsite === 'string' &&
    (payload as { companyWebsite: string }).companyWebsite.trim() !== ''
  ) {
    return NextResponse.json({ ok: true });
  }

  // 1b. Validate shape before spending a Turnstile call on it.
  const parsed = leadRequestSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: 'validation', fields: fieldErrors(parsed.error) },
      { status: 422 },
    );
  }

  const { turnstileToken, companyWebsite: _honeypot, ...lead } = parsed.data;
  const ip = clientIpFrom(request.headers);

  // 1c. Turnstile, verified server-side.
  const turnstileOk = await verifyTurnstile(turnstileToken, ip);
  if (!turnstileOk) {
    return NextResponse.json(
      { ok: false, error: 'turnstile', fields: { turnstileToken: 'turnstileFailed' } },
      { status: 403 },
    );
  }

  // 1d. Per-IP rate limit, counted against a salted hash of the IP.
  const rate = await checkRateLimit(ip);
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: 'rate_limited', fields: { form: 'rateLimited' } },
      { status: 429 },
    );
  }

  // 3. Insert the lead. This is the step that must not fail silently.
  let leadId: string;
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('leads')
      .insert({
        locale: lead.locale,
        full_name: lead.fullName,
        phone: lead.phone,
        email: lead.email,
        products: lead.products,
        demo_for: lead.demoFor,
        contact_pref: lead.contactPref,
        preferred_times: lead.preferredTimes || null,
        message: lead.message || null,
        wants_monthly_info: lead.wantsMonthlyInfo,
        consent_given: lead.consentGiven,
        consent_text_version: CONSENT_TEXT_VERSION,
        source_page: lead.sourcePage || null,
        utm: lead.utm,
      })
      .select('id')
      .single();

    if (error || !data) throw error ?? new Error('insert returned no row');
    leadId = data.id as string;
  } catch (error) {
    // Log the failure, not the lead contents.
    console.error('[lead] insert failed', error);
    return NextResponse.json({ ok: false, error: 'storage' }, { status: 500 });
  }

  // 4-6. Notifications. Failures are logged and swallowed inside each helper.
  await Promise.allSettled([
    sendLeadAlertEmail(lead, leadId),
    sendLeadAlertSms(lead),
    sendCustomerConfirmationEmail(lead),
  ]);

  // 7. The lead is saved, so the customer sees success either way.
  return NextResponse.json({ ok: true });
}
