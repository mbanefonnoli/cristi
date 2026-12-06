import 'server-only';

const VERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/**
 * Verifies a Turnstile token with Cloudflare.
 *
 * Fails closed: if the secret is missing or Cloudflare cannot be reached,
 * the submission is rejected rather than waved through.
 */
export async function verifyTurnstile(
  token: string,
  remoteIp?: string,
): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;
  if (!secret) {
    console.error('[turnstile] TURNSTILE_SECRET_KEY is not set');
    return false;
  }

  const body = new URLSearchParams({ secret, response: token });
  if (remoteIp) body.set('remoteip', remoteIp);

  try {
    const response = await fetch(VERIFY_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body,
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      console.error('[turnstile] verify returned HTTP', response.status);
      return false;
    }

    const result = (await response.json()) as {
      success?: boolean;
      'error-codes'?: string[];
    };

    if (!result.success) {
      // Error codes only — never log the token or any form content.
      console.warn('[turnstile] verification failed', result['error-codes']);
    }

    return result.success === true;
  } catch (error) {
    console.error('[turnstile] verify request failed', error);
    return false;
  }
}
