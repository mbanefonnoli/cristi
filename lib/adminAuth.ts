import 'server-only';

import { headers } from 'next/headers';

/**
 * Admin authorization, checked inside the admin pages themselves.
 *
 * WHY THIS EXISTS, given proxy.ts already does Basic Auth:
 *
 * On Cloudflare Workers, `proxy.ts` (Next 16's renamed middleware) runs
 * through @opennextjs/cloudflare's *experimental* Node-middleware support.
 * If that support fails or is disabled, the proxy silently does not run —
 * and /admin would serve every lead's name, phone number and email to
 * anyone who asked.
 *
 * So the check is duplicated here, in the page render path, where it cannot
 * be skipped by a platform feature regressing. Defence in depth: the proxy
 * is the gate, this is the lock on the door behind it.
 *
 * Both layers read the same ADMIN_USER / ADMIN_PASSWORD and both fail
 * closed when those are unset.
 */

/** Constant-time compare, so a wrong password cannot be timed out. */
function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function checkBasicAuth(authorization: string | null): boolean {
  const user = process.env.ADMIN_USER;
  const password = process.env.ADMIN_PASSWORD;

  // Fail closed: with no credentials configured, nothing is authorized.
  if (!user || !password) return false;
  if (!authorization?.startsWith('Basic ')) return false;

  let decoded: string;
  try {
    decoded = atob(authorization.slice('Basic '.length));
  } catch {
    return false;
  }

  const separator = decoded.indexOf(':');
  if (separator === -1) return false;

  return (
    safeEqual(decoded.slice(0, separator), user) &&
    safeEqual(decoded.slice(separator + 1), password)
  );
}

/** For server components. */
export async function isAdminRequest(): Promise<boolean> {
  const headerList = await headers();
  return checkBasicAuth(headerList.get('authorization'));
}

/** 401 with the challenge header, for route handlers. */
export function unauthorizedResponse(): Response {
  return new Response('Authentication required', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Harmonized Home admin", charset="UTF-8"',
      'X-Robots-Tag': 'noindex, nofollow',
      'Cache-Control': 'no-store, private',
    },
  });
}
