'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import { site, telHref } from '@/config/site';
import { products } from '@/content/products';
import {
  CONTACT_PREF,
  DEMO_FOR,
  fieldErrors,
  isValidationKey,
  leadSchema,
  type ContactPref,
  type DemoFor,
} from '@/lib/leadSchema';
import { TurnstileWidget } from './TurnstileWidget';

type Errors = Record<string, string>;

const FIELD_ORDER = [
  'fullName',
  'phone',
  'email',
  'demoFor',
  'contactPref',
  'message',
  'consentGiven',
  'turnstileToken',
  'form',
] as const;

export type DemoFormPreselection = {
  /** Product slug from `?product=`, already validated on the server. */
  product: string | null;
  /** `?demo_for=`, already validated on the server. */
  demoFor: DemoFor | null;
  /** True when `?monthly=1`. */
  monthly: boolean;
  /** utm_* parameters, forwarded with the lead. */
  utm: Record<string, string>;
};

/**
 * Preselection arrives as props rather than from `useSearchParams`, so the
 * form is present in the server-rendered HTML instead of behind a Suspense
 * fallback. On a lead-capture page the form has to be there on first paint.
 */
export function DemoForm({
  turnstileSiteKey,
  preselection,
}: {
  turnstileSiteKey: string;
  preselection: DemoFormPreselection;
}) {
  const t = useTranslations('demo');
  const tc = useTranslations('common');
  const locale = useLocale();

  const {
    product: preselectedProduct,
    demoFor: preselectedDemoFor,
    monthly: preselectedMonthly,
    utm,
  } = preselection;

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('+40');
  const [email, setEmail] = useState('');
  const [selectedProducts, setSelectedProducts] = useState<string[]>(() =>
    preselectedProduct && products.some((p) => p.slug === preselectedProduct)
      ? [preselectedProduct]
      : [],
  );
  const [demoFor, setDemoFor] = useState<DemoFor | ''>(
    preselectedDemoFor ?? '',
  );
  const [contactPref, setContactPref] = useState<ContactPref | ''>('');
  const [preferredTimes, setPreferredTimes] = useState('');
  const [message, setMessage] = useState('');
  const [wantsMonthlyInfo, setWantsMonthlyInfo] = useState(preselectedMonthly);
  // Consent is never pre-ticked.
  const [consentGiven, setConsentGiven] = useState(false);
  const [honeypot, setHoneypot] = useState('');

  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileReset, setTurnstileReset] = useState(0);

  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>(
    'idle',
  );

  const summaryRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);

  const onToken = useCallback((token: string | null) => {
    setTurnstileToken(token);
  }, []);

  /**
   * Translates a validation message key.
   *
   * Only keys this app defines are translated; anything else (a raw Zod
   * message, or a key from a newer server build) falls back to a generic
   * sentence rather than showing the visitor English internals.
   */
  const vt = useCallback(
    (key: string) => (isValidationKey(key) ? t(`validation.${key}`) : t('validation.generic')),
    [t],
  );

  // Move focus to whichever block just appeared, so the outcome is announced.
  useEffect(() => {
    if (status === 'success') successRef.current?.focus();
  }, [status]);

  useEffect(() => {
    if (Object.keys(errors).length > 0) summaryRef.current?.focus();
  }, [errors]);

  const orderedErrors = useMemo(
    () =>
      FIELD_ORDER.filter((field) => errors[field]).map((field) => ({
        field,
        key: errors[field]!,
      })),
    [errors],
  );

  function toggleProduct(slug: string) {
    setSelectedProducts((current) =>
      current.includes(slug)
        ? current.filter((item) => item !== slug)
        : [...current, slug],
    );
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors({});

    const candidate = {
      locale,
      fullName,
      phone,
      email,
      products: selectedProducts,
      demoFor,
      contactPref,
      preferredTimes,
      message,
      wantsMonthlyInfo,
      consentGiven,
      sourcePage: typeof window !== 'undefined' ? window.location.pathname : '',
      utm,
    };

    // Same schema the server runs, so the browser catches the same problems.
    const parsed = leadSchema.safeParse(candidate);
    if (!parsed.success) {
      setErrors(fieldErrors(parsed.error));
      return;
    }

    if (!turnstileToken) {
      setErrors({ turnstileToken: 'turnstileRequired' });
      return;
    }

    setStatus('submitting');

    try {
      const response = await fetch('/api/lead', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          ...parsed.data,
          turnstileToken,
          companyWebsite: honeypot,
        }),
      });

      const result = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        fields?: Errors;
      };

      if (response.ok && result.ok) {
        setStatus('success');
        return;
      }

      setStatus('error');
      setTurnstileReset((value) => value + 1);
      if (result.fields) setErrors(result.fields);
    } catch {
      setStatus('error');
      setTurnstileReset((value) => value + 1);
    }
  }

  // ----------------------------------------------------------- Thank-you state
  if (status === 'success') {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="card bg-sand p-6 sm:p-10"
      >
        <h2 className="font-heading text-2xl">{t('successTitle')}</h2>
        <p className="prose-body mt-3">{t('successBody')}</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a href={telHref} className="btn-primary">
            {tc('call')} {site.phoneDisplay}
          </a>
          <Link href="/" className="btn-quiet">
            {tc('home')}
          </Link>
        </div>
      </div>
    );
  }

  const describedBy = (field: string, ...extra: string[]) =>
    [...extra, errors[field] ? `${field}-error` : null]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-8">
      {/* Error summary: focused on failure so it is announced immediately. */}
      {orderedErrors.length > 0 && (
        <div
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          className="rounded-card border border-danger bg-danger/5 p-5"
        >
          <h2 className="font-heading text-base font-semibold text-danger">
            {t('errorsHeading')}
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-danger">
            {orderedErrors.map(({ field, key }) => (
              <li key={field}>
                <a href={`#${field}`} className="underline">
                  {vt(key)}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {status === 'error' && orderedErrors.length === 0 && (
        <div role="alert" className="rounded-card border border-danger bg-danger/5 p-5">
          <h2 className="font-heading text-base font-semibold text-danger">
            {t('errorTitle')}
          </h2>
          <p className="mt-1 text-sm text-danger">
            {t('errorBody', { phone: site.phoneDisplay })}
          </p>
        </div>
      )}

      {/* ------------------------------------------------------------- Name */}
      <div>
        <label htmlFor="fullName" className="block font-medium text-ink">
          {t('fullName')} <span aria-hidden className="text-danger">*</span>
          <span className="sr-only"> ({t('required')})</span>
        </label>
        <input
          id="fullName"
          name="fullName"
          type="text"
          autoComplete="name"
          required
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          aria-invalid={errors.fullName ? 'true' : undefined}
          aria-describedby={describedBy('fullName')}
          className="mt-2 min-h-[44px] w-full rounded-control border border-line bg-surface px-3 py-2 text-base"
        />
        {errors.fullName && (
          <p id="fullName-error" className="mt-2 text-sm text-danger">
            {vt(errors.fullName)}
          </p>
        )}
      </div>

      {/* ------------------------------------------------------------ Phone */}
      <div>
        <label htmlFor="phone" className="block font-medium text-ink">
          {t('phone')} <span aria-hidden className="text-danger">*</span>
          <span className="sr-only"> ({t('required')})</span>
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          aria-invalid={errors.phone ? 'true' : undefined}
          aria-describedby={describedBy('phone', 'phone-hint')}
          className="mt-2 min-h-[44px] w-full rounded-control border border-line bg-surface px-3 py-2 text-base"
        />
        <p id="phone-hint" className="mt-2 text-sm text-muted">
          {t('phoneHint')}
        </p>
        {errors.phone && (
          <p id="phone-error" className="mt-2 text-sm text-danger">
            {vt(errors.phone)}
          </p>
        )}
      </div>

      {/* ------------------------------------------------------------ Email */}
      <div>
        <label htmlFor="email" className="block font-medium text-ink">
          {t('email')} <span aria-hidden className="text-danger">*</span>
          <span className="sr-only"> ({t('required')})</span>
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={errors.email ? 'true' : undefined}
          aria-describedby={describedBy('email')}
          className="mt-2 min-h-[44px] w-full rounded-control border border-line bg-surface px-3 py-2 text-base"
        />
        {errors.email && (
          <p id="email-error" className="mt-2 text-sm text-danger">
            {vt(errors.email)}
          </p>
        )}
      </div>

      {/* --------------------------------------------------------- Products */}
      <fieldset>
        <legend className="block font-medium text-ink">{t('products')}</legend>
        <p className="mt-1 text-sm text-muted">{t('productsHint')}</p>
        <div className="mt-3 space-y-2">
          {products.map((product) => (
            <label
              key={product.slug}
              className="flex min-h-[44px] items-center gap-3"
            >
              <input
                type="checkbox"
                name="products"
                value={product.slug}
                checked={selectedProducts.includes(product.slug)}
                onChange={() => toggleProduct(product.slug)}
                className="h-5 w-5 accent-primary"
              />
              <span className="text-base text-ink">{product.name}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* --------------------------------------------------------- Demo for */}
      <fieldset id="demoFor" aria-describedby={describedBy('demoFor')}>
        <legend className="block font-medium text-ink">
          {t('demoFor')} <span aria-hidden className="text-danger">*</span>
          <span className="sr-only"> ({t('required')})</span>
        </legend>
        <div className="mt-3 space-y-2">
          {DEMO_FOR.map((value) => (
            <label key={value} className="flex min-h-[44px] items-center gap-3">
              <input
                type="radio"
                name="demoFor"
                value={value}
                checked={demoFor === value}
                onChange={() => setDemoFor(value)}
                className="h-5 w-5 accent-primary"
              />
              <span className="text-base text-ink">
                {value === 'home'
                  ? t('demoForHome')
                  : value === 'office'
                    ? t('demoForOffice')
                    : t('demoForOnline')}
                {value === 'online' && (
                  <span className="block text-sm text-muted">
                    {t('demoForOnlineHint')}
                  </span>
                )}
              </span>
            </label>
          ))}
        </div>
        {errors.demoFor && (
          <p id="demoFor-error" className="mt-2 text-sm text-danger">
            {vt(errors.demoFor)}
          </p>
        )}
      </fieldset>

      {/* --------------------------------------------------- Contact method */}
      <fieldset id="contactPref" aria-describedby={describedBy('contactPref')}>
        <legend className="block font-medium text-ink">
          {t('contactPref')} <span aria-hidden className="text-danger">*</span>
          <span className="sr-only"> ({t('required')})</span>
        </legend>
        <div className="mt-3 space-y-2">
          {CONTACT_PREF.map((value) => (
            <label key={value} className="flex min-h-[44px] items-center gap-3">
              <input
                type="radio"
                name="contactPref"
                value={value}
                checked={contactPref === value}
                onChange={() => setContactPref(value)}
                className="h-5 w-5 accent-primary"
              />
              <span className="text-base text-ink">
                {value === 'phone'
                  ? t('contactPrefPhone')
                  : value === 'sms'
                    ? t('contactPrefSms')
                    : value === 'whatsapp'
                      ? t('contactPrefWhatsapp')
                      : t('contactPrefEmail')}
              </span>
            </label>
          ))}
        </div>
        {errors.contactPref && (
          <p id="contactPref-error" className="mt-2 text-sm text-danger">
            {vt(errors.contactPref)}
          </p>
        )}
      </fieldset>

      {/* -------------------------------------------------- Preferred times */}
      <div>
        <label htmlFor="preferredTimes" className="block font-medium text-ink">
          {t('preferredTimes')}
        </label>
        <input
          id="preferredTimes"
          name="preferredTimes"
          type="text"
          value={preferredTimes}
          onChange={(event) => setPreferredTimes(event.target.value)}
          placeholder={t('preferredTimesPlaceholder')}
          className="mt-2 min-h-[44px] w-full rounded-control border border-line bg-surface px-3 py-2 text-base"
        />
      </div>

      {/* ---------------------------------------------------------- Message */}
      <div>
        <label htmlFor="message" className="block font-medium text-ink">
          {t('message')}{' '}
          <span className="font-normal text-muted">({t('messageOptional')})</span>
        </label>
        <textarea
          id="message"
          name="message"
          rows={4}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          aria-invalid={errors.message ? 'true' : undefined}
          aria-describedby={describedBy('message')}
          className="mt-2 w-full rounded-control border border-line bg-surface px-3 py-2 text-base"
        />
        {errors.message && (
          <p id="message-error" className="mt-2 text-sm text-danger">
            {vt(errors.message)}
          </p>
        )}
      </div>

      {/* -------------------------------------------------- Monthly interest */}
      <label className="flex min-h-[44px] items-start gap-3">
        <input
          type="checkbox"
          name="wantsMonthlyInfo"
          checked={wantsMonthlyInfo}
          onChange={(event) => setWantsMonthlyInfo(event.target.checked)}
          className="mt-1 h-5 w-5 accent-primary"
        />
        <span className="text-base text-ink">{t('wantsMonthly')}</span>
      </label>

      {/* ---------------------------------------------------------- Consent */}
      <div>
        <label className="flex min-h-[44px] items-start gap-3">
          <input
            id="consentGiven"
            type="checkbox"
            name="consentGiven"
            required
            checked={consentGiven}
            onChange={(event) => setConsentGiven(event.target.checked)}
            aria-invalid={errors.consentGiven ? 'true' : undefined}
            aria-describedby={describedBy('consentGiven')}
            className="mt-1 h-5 w-5 accent-primary"
          />
          <span className="text-base text-ink">
            {t('consent')} <span aria-hidden className="text-danger">*</span>
            <span className="sr-only"> ({t('required')})</span>
          </span>
        </label>
        <p className="mt-2 pl-8 text-sm">
          <Link href="/privacy" className="text-primary underline">
            {t('consentLink')}
          </Link>
        </p>
        {errors.consentGiven && (
          <p id="consentGiven-error" className="mt-2 pl-8 text-sm text-danger">
            {vt(errors.consentGiven)}
          </p>
        )}
      </div>

      {/*
        Honeypot. Hidden from sight and from assistive technology, and
        excluded from tab order — only an automated filler will populate it.
      */}
      <div aria-hidden className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="companyWebsite">Company website</label>
        <input
          id="companyWebsite"
          name="companyWebsite"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(event) => setHoneypot(event.target.value)}
        />
      </div>

      {/* -------------------------------------------------------- Turnstile */}
      <div id="turnstileToken">
        <TurnstileWidget
          siteKey={turnstileSiteKey}
          locale={locale}
          onToken={onToken}
          resetSignal={turnstileReset}
        />
        {errors.turnstileToken && (
          <p id="turnstileToken-error" className="mt-2 text-sm text-danger">
            {vt(errors.turnstileToken)}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={status === 'submitting'}
        className="btn-primary w-full disabled:opacity-70 sm:w-auto"
      >
        {status === 'submitting' ? t('submitting') : t('submit')}
      </button>
    </form>
  );
}
