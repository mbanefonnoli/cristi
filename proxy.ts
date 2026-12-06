import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';

import { routing } from './i18n/routing';

const handleI18n = createMiddleware(routing);

/** Constant-time string compare, so a wrong password cannot be timed out. */
function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function unauthorized() {
  return new NextResponse('Authentication required', {
    status: 401,
    headers: {
      'WWW-Authenticate': 'Basic realm="Harmonized Home admin", charset="UTF-8"',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}

function guardAdmin(request: NextRequest) {
  const user = process.env.ADMIN_USER;
  const password = process.env.ADMIN_PASSWORD;

  // Fail closed: with no credentials configured, the admin is unreachable.
  if (!user || !password) return unauthorized();

  const header = request.headers.get('authorization');
  if (!header?.startsWith('Basic ')) return unauthorized();

  let decoded: string;
  try {
    decoded = atob(header.slice('Basic '.length));
  } catch {
    return unauthorized();
  }

  const separator = decoded.indexOf(':');
  if (separator === -1) return unauthorized();

  const givenUser = decoded.slice(0, separator);
  const givenPassword = decoded.slice(separator + 1);

  if (!safeEqual(givenUser, user) || !safeEqual(givenPassword, password)) {
    return unauthorized();
  }

  return NextResponse.next();
}

export default function proxy(request: NextRequest) {
  // /admin is deliberately not localized and not crawlable.
  if (request.nextUrl.pathname.startsWith('/admin')) {
    return guardAdmin(request);
  }

  return handleI18n(request);
}

export const config = {
  /**
   * Everything except Next internals, API routes and files with an
   * extension. `/admin` is matched so the Basic Auth guard runs on it.
   */
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
