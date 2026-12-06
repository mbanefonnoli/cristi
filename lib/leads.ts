import 'server-only';

import { getSupabaseAdmin } from './supabase';

export const LEAD_STATUSES = [
  'new',
  'contacted',
  'demo_booked',
  'won',
  'lost',
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export type LeadRow = {
  id: string;
  created_at: string;
  locale: string;
  full_name: string;
  phone: string;
  email: string;
  products: string[] | null;
  demo_for: string | null;
  contact_pref: string | null;
  preferred_times: string | null;
  message: string | null;
  wants_monthly_info: boolean;
  consent_given: boolean;
  consent_text_version: string;
  source_page: string | null;
  utm: Record<string, string> | null;
  status: LeadStatus;
  notes: string | null;
};

export function isLeadStatus(value: unknown): value is LeadStatus {
  return (
    typeof value === 'string' && (LEAD_STATUSES as readonly string[]).includes(value)
  );
}

/** Leads newest first, optionally filtered by status. */
export async function listLeads(status?: LeadStatus): Promise<LeadRow[]> {
  const supabase = getSupabaseAdmin();

  let query = supabase
    .from('leads')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(1000);

  if (status) query = query.eq('status', status);

  const { data, error } = await query;
  if (error) throw error;

  return (data ?? []) as LeadRow[];
}

export async function countByStatus(): Promise<Record<string, number>> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.from('leads').select('status');
  if (error) throw error;

  const counts: Record<string, number> = {};
  for (const row of (data ?? []) as { status: string }[]) {
    counts[row.status] = (counts[row.status] ?? 0) + 1;
  }
  return counts;
}
