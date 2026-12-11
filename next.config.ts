import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./i18n/request.ts');

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    formats: ['image/webp'],
    /**
     * Cloudflare Workers has no built-in Next image optimizer. Images are
     * served as-is from the assets bucket instead of being resized and
     * converted on the fly.
     *
     * The practical consequence: whatever is committed to /public is what a
     * visitor downloads. That is fine for the current placeholder artwork
     * (7-9 KB each), but when real product photography lands it must be
     * exported as WebP and kept under 200 KB per file, because nothing will
     * shrink it for you.
     *
     * To get optimization back, set up Cloudflare Images and point
     * `images.loader` at it, then remove this flag.
     */
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: '/admin/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
