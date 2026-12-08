import Link from 'next/link';

import { LEAD_STATUSES, isLeadStatus, listLeads, type LeadRow } from '@/lib/leads';
import { AdminNav } from '@/components/admin/AdminNav';
import { updateLeadNotes, updateLeadStatus } from './actions';

export const dynamic = 'force-dynamic';

const STATUS_LABELS: Record<string, string> = {
  new: 'New',
  contacted: 'Contacted',
  demo_booked: 'Demo booked',
  won: 'Won',
  lost: 'Lost',
};

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Europe/Bucharest',
  }).format(new Date(value));
}

function waNumber(phone: string) {
  return phone.replace(/[^0-9]/g, '');
}

function LeadCard({ lead }: { lead: LeadRow }) {
  return (
    <article className="card p-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-semibold">{lead.full_name}</h2>
          <p className="text-sm text-muted">
            {formatDateTime(lead.created_at)} · {lead.locale.toUpperCase()}
          </p>
        </div>
        <span className="rounded-control border border-line bg-sand px-3 py-1 text-xs font-semibold uppercase tracking-wide">
          {STATUS_LABELS[lead.status] ?? lead.status}
        </span>
      </header>

      <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
        <div>
          <dt className="font-semibold text-muted">Phone</dt>
          <dd>
            <a href={`tel:${lead.phone}`} className="text-primary underline">
              {lead.phone}
            </a>{' '}
            ·{' '}
            <a
              href={`https://wa.me/${waNumber(lead.phone)}`}
              className="text-primary underline"
            >
              WhatsApp
            </a>
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-muted">Email</dt>
          <dd>
            <a href={`mailto:${lead.email}`} className="break-all text-primary underline">
              {lead.email}
            </a>
          </dd>
        </div>
        <div>
          <dt className="font-semibold text-muted">Products</dt>
          <dd>{lead.products?.length ? lead.products.join(', ') : '—'}</dd>
        </div>
        <div>
          <dt className="font-semibold text-muted">Demo for</dt>
          <dd>{lead.demo_for ?? '—'}</dd>
        </div>
        <div>
          <dt className="font-semibold text-muted">Preferred contact</dt>
          <dd>{lead.contact_pref ?? '—'}</dd>
        </div>
        <div>
          <dt className="font-semibold text-muted">Preferred times</dt>
          <dd>{lead.preferred_times ?? '—'}</dd>
        </div>
        <div>
          <dt className="font-semibold text-muted">Wants monthly info</dt>
          <dd>{lead.wants_monthly_info ? 'Yes' : 'No'}</dd>
        </div>
        <div>
          <dt className="font-semibold text-muted">Source</dt>
          <dd className="break-all">
            {lead.source_page ?? '—'}
            {lead.utm && Object.keys(lead.utm).length > 0
              ? ` · ${JSON.stringify(lead.utm)}`
              : ''}
          </dd>
        </div>
        {lead.message && (
          <div className="sm:col-span-2">
            <dt className="font-semibold text-muted">Message</dt>
            <dd className="whitespace-pre-line">{lead.message}</dd>
          </div>
        )}
      </dl>

      <div className="mt-5 grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
        <form action={updateLeadStatus} className="flex items-end gap-2">
          <input type="hidden" name="id" value={lead.id} />
          <div className="flex-1">
            <label
              htmlFor={`status-${lead.id}`}
              className="block text-sm font-semibold text-muted"
            >
              Status
            </label>
            <select
              id={`status-${lead.id}`}
              name="status"
              defaultValue={lead.status}
              className="mt-1 min-h-[44px] w-full rounded-control border border-line bg-surface px-3"
            >
              {LEAD_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </div>
          <button type="submit" className="btn-primary">
            Save
          </button>
        </form>

        <form action={updateLeadNotes}>
          <input type="hidden" name="id" value={lead.id} />
          <label
            htmlFor={`notes-${lead.id}`}
            className="block text-sm font-semibold text-muted"
          >
            Notes
          </label>
          <textarea
            id={`notes-${lead.id}`}
            name="notes"
            rows={3}
            defaultValue={lead.notes ?? ''}
            className="mt-1 w-full rounded-control border border-line bg-surface px-3 py-2 text-sm"
          />
          <button type="submit" className="btn-quiet mt-2">
            Save notes
          </button>
        </form>
      </div>
    </article>
  );
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const activeStatus = isLeadStatus(status) ? status : undefined;

  let leads: LeadRow[] = [];
  let loadError: string | null = null;

  try {
    leads = await listLeads(activeStatus);
  } catch (error) {
    console.error('[admin] failed to load leads', error);
    loadError =
      'Could not load leads. Check SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.';
  }

  const exportHref = activeStatus
    ? `/admin/export?status=${activeStatus}`
    : '/admin/export';

  return (
    <div className="mx-auto w-full max-w-4xl px-5 py-10">
      <AdminNav current="leads" />

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold">Leads</h1>
          <p className="text-sm text-muted">
            {loadError ? '—' : `${leads.length} shown, newest first`}
          </p>
        </div>
        <a href={exportHref} className="btn-quiet">
          Export CSV
        </a>
      </header>

      <nav aria-label="Filter by status" className="mt-6">
        <ul className="flex flex-wrap gap-2">
          <li>
            <Link
              href="/admin"
              aria-current={!activeStatus ? 'page' : undefined}
              className={
                !activeStatus
                  ? 'inline-flex min-h-[44px] items-center rounded-control bg-primary px-4 text-sm font-medium text-primary-contrast'
                  : 'inline-flex min-h-[44px] items-center rounded-control border border-line bg-surface px-4 text-sm font-medium text-muted'
              }
            >
              All
            </Link>
          </li>
          {LEAD_STATUSES.map((candidate) => (
            <li key={candidate}>
              <Link
                href={`/admin?status=${candidate}`}
                aria-current={activeStatus === candidate ? 'page' : undefined}
                className={
                  activeStatus === candidate
                    ? 'inline-flex min-h-[44px] items-center rounded-control bg-primary px-4 text-sm font-medium text-primary-contrast'
                    : 'inline-flex min-h-[44px] items-center rounded-control border border-line bg-surface px-4 text-sm font-medium text-muted'
                }
              >
                {STATUS_LABELS[candidate]}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {loadError ? (
        <p className="mt-10 rounded-card border border-danger bg-danger/5 p-5 text-sm text-danger">
          {loadError}
        </p>
      ) : leads.length === 0 ? (
        <p className="mt-10 text-muted">No leads yet.</p>
      ) : (
        <div className="mt-8 space-y-6">
          {leads.map((lead) => (
            <LeadCard key={lead.id} lead={lead} />
          ))}
        </div>
      )}
    </div>
  );
}
