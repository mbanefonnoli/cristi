/**
 * Shown when an admin page is reached without valid credentials.
 *
 * In normal operation proxy.ts returns a 401 before this renders. This is
 * the fallback for the case where the proxy did not run — see lib/adminAuth.
 * It deliberately contains no lead data and no hint about what is behind it.
 */
export function AdminLocked() {
  return (
    <div className="mx-auto w-full max-w-lg px-5 py-20 text-center">
      <h1 className="font-heading text-2xl font-semibold">Not authorized</h1>
      <p className="prose-body mt-3">
        This page requires a sign-in. If you reached it by mistake, there is
        nothing here for you.
      </p>
    </div>
  );
}
