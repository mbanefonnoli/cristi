'use client';

import Script from 'next/script';
import { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    turnstile?: {
      render: (
        element: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
          language?: string;
          theme?: 'light' | 'dark' | 'auto';
        },
      ) => string;
      reset: (widgetId?: string) => void;
    };
  }
}

/**
 * Cloudflare Turnstile.
 *
 * Turnstile does not set cookies in managed mode, which is why the site needs
 * no consent banner — see the cookies page. The site key is public by design;
 * it is read from the server and passed in as a prop so the env var name
 * stays `TURNSTILE_SITE_KEY`.
 */
export function TurnstileWidget({
  siteKey,
  locale,
  onToken,
  resetSignal,
}: {
  siteKey: string;
  locale: string;
  onToken: (token: string | null) => void;
  /** Change this value to force the widget to issue a fresh token. */
  resetSignal: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [scriptReady, setScriptReady] = useState(false);

  useEffect(() => {
    if (!scriptReady || !containerRef.current || !window.turnstile) return;
    if (widgetIdRef.current !== null) return;

    widgetIdRef.current = window.turnstile.render(containerRef.current, {
      sitekey: siteKey,
      language: locale,
      theme: 'light',
      callback: (token) => onToken(token),
      'expired-callback': () => onToken(null),
      'error-callback': () => onToken(null),
    });
  }, [scriptReady, siteKey, locale, onToken]);

  useEffect(() => {
    if (resetSignal === 0) return;
    if (window.turnstile && widgetIdRef.current !== null) {
      window.turnstile.reset(widgetIdRef.current);
      onToken(null);
    }
  }, [resetSignal, onToken]);

  if (!siteKey) {
    // Keeps local development usable before the keys exist.
    return (
      <p className="text-sm text-danger">
        Turnstile is not configured (TURNSTILE_SITE_KEY is missing).
      </p>
    );
  }

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="lazyOnload"
        onReady={() => setScriptReady(true)}
      />
      <div ref={containerRef} />
    </>
  );
}
