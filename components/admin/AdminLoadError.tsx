import { AdminNav } from './AdminNav';

/**
 * Shown when an admin page cannot reach the database.
 *
 * The alternative is an uncaught throw, which Next renders as a black
 * "This page couldn't load" screen with no indication of what is wrong or
 * what to do. That is a bad outcome for a page only Cristi sees: the most
 * likely cause is a configuration mistake, and the screen should say so.
 *
 * Deliberately names the two environment variables, because the error is
 * almost always one of them being absent, wrong, or stale in a server that
 * was started before they were set.
 */
export function AdminLoadError({
  what,
  current,
}: {
  /** What failed to load, e.g. "this post". */
  what: string;
  current: 'leads' | 'posts';
}) {
  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-10">
      <AdminNav current={current} />

      <div className="rounded-card border border-danger bg-danger/5 p-6">
        <h1 className="font-heading text-xl font-semibold text-danger">
          Could not load {what}
        </h1>
        <p className="prose-body mt-3 text-sm">
          The database did not respond. The usual causes, in order of
          likelihood:
        </p>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted">
          <li>
            <code>SUPABASE_URL</code> or <code>SUPABASE_SERVICE_ROLE_KEY</code>{' '}
            is missing or wrong. Run <code>pnpm check:db</code> to find out
            which.
          </li>
          <li>
            The values were changed after this server started. Environment
            variables are read once at boot — stop the server and start it
            again.
          </li>
          <li>
            The Supabase project is paused. A free project pauses after seven
            days with no activity; opening it in the dashboard wakes it.
          </li>
        </ul>
      </div>
    </div>
  );
}
