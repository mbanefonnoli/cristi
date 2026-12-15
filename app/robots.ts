import type { MetadataRoute } from 'next';

import { site } from '@/config/site';

/**
 * robots.txt
 *
 * AI crawlers are allowed deliberately, not by omission. This site exists
 * so that someone searching for a water machine in Constanța finds a named
 * person they can call, and answer engines are increasingly how that search
 * happens. The content is factual, claim-free and carefully bounded — there
 * is nothing here that is safe for Google and unsafe for an assistant.
 *
 * They get exactly what Google gets: everything except /admin, which holds
 * leads' names, phone numbers and email addresses, and /api.
 *
 * If Cristi ever wants to opt out of AI training specifically, name the
 * crawlers here with `disallow: '/'` rather than removing the allow — the
 * distinction between answering questions and training on content is one
 * he should make knowingly.
 */
export default function robots(): MetadataRoute.Robots {
  const privatePaths = ['/admin', '/admin/', '/api/'];

  /** Crawlers that read pages to answer questions, and the training ones. */
  const aiAgents = [
    'GPTBot',
    'OAI-SearchBot',
    'ChatGPT-User',
    'ClaudeBot',
    'Claude-User',
    'Claude-SearchBot',
    'PerplexityBot',
    'Perplexity-User',
    'Google-Extended',
    'Applebot-Extended',
    'CCBot',
    'Bytespider',
    'meta-externalagent',
  ];

  return {
    rules: [
      { userAgent: '*', allow: '/', disallow: privatePaths },
      ...aiAgents.map((userAgent) => ({
        userAgent,
        allow: '/',
        disallow: privatePaths,
      })),
    ],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}
