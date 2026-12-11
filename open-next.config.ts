import { defineCloudflareConfig } from '@opennextjs/cloudflare';

/**
 * OpenNext adapter config for Cloudflare Workers.
 *
 * Deliberately minimal. No incremental cache is configured, because every
 * page that matters here is either fully static (home, products, legal) or
 * explicitly `force-dynamic` (the demo form, the blog, all of /admin, the
 * lead API). Adding a KV or R2 cache would buy nothing and would risk
 * caching a page that holds personal data.
 *
 * If ISR is ever introduced, wire an incremental cache here — not before.
 */
export default defineCloudflareConfig();
