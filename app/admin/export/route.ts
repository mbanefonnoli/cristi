import { isLeadStatus, listLeads } from '@/lib/leads';
import { checkBasicAuth, unauthorizedResponse } from '@/lib/adminAuth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const COLUMNS = [
  'id',
  'created_at',
  'locale',
  'full_name',
  'phone',
  'email',
  'products',
  'demo_for',
  'contact_pref',
  'preferred_times',
  'message',
  'wants_monthly_info',
  'consent_given',
  'consent_text_version',
  'source_page',
  'utm',
  'status',
  'notes',
] as const;

/**
 * Escapes one CSV field.
 *
 * The leading apostrophe on =, +, - and @ stops a spreadsheet treating a
 * value someone typed into the form as a formula.
 */
function csvField(value: unknown): string {
  if (value === null || value === undefined) return '';

  let text: string;
  if (Array.isArray(value)) text = value.join('; ');
  else if (typeof value === 'object') text = JSON.stringify(value);
  else text = String(value);

  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;

  return `"${text.replace(/"/g, '""')}"`;
}

/**
 * CSV export of the lead list.
 *
 * Behind the same HTTP Basic Auth as the rest of /admin (see proxy.ts) and
 * never cached — it contains personal data.
 */
export async function GET(request: Request) {
  // Second lock, independent of proxy.ts — see lib/adminAuth.ts. This route
  // streams every lead's personal data, so it re-checks rather than trusting
  // that the proxy ran.
  if (!checkBasicAuth(request.headers.get('authorization'))) {
    return unauthorizedResponse();
  }

  const statusParam = new URL(request.url).searchParams.get('status');
  const status = isLeadStatus(statusParam) ? statusParam : undefined;

  let leads;
  try {
    leads = await listLeads(status);
  } catch (error) {
    console.error('[admin/export] failed to load leads', error);
    return new Response('Could not load leads.', { status: 500 });
  }

  const rows = [
    COLUMNS.join(','),
    ...leads.map((lead) =>
      COLUMNS.map((column) => csvField(lead[column])).join(','),
    ),
  ];

  const date = new Date().toISOString().slice(0, 10);
  const fileName = status
    ? `harmonized-home-leads-${status}-${date}.csv`
    : `harmonized-home-leads-${date}.csv`;

  return new Response(`﻿${rows.join('\r\n')}\r\n`, {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="${fileName}"`,
      'cache-control': 'no-store, private',
      'x-robots-tag': 'noindex, nofollow',
    },
  });
}
