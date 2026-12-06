import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { MDXRemote } from 'next-mdx-remote/rsc';

import { Link } from '@/i18n/navigation';
import { isLocale, locales, type Locale } from '@/i18n/routing';
import { site } from '@/config/site';
import { canonicalFor } from '@/lib/seo';
import { formatPostDate, getPost, getPosts } from '@/lib/blog';
import { Breadcrumb } from '@/components/Breadcrumb';
import { mdxComponents } from '@/components/mdxComponents';

export function generateStaticParams() {
  return locales.flatMap((locale) =>
    getPosts(locale).map((post) => ({ locale, slug: post.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};

  const post = getPost(locale, slug);
  if (!post) return {};

  return {
    title: post.title,
    description: post.excerpt,
    alternates: canonicalFor(locale, `/blog/${post.slug}`),
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.excerpt,
      url: `${site.url}/${locale}/blog/${post.slug}`,
      publishedTime: post.date,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale = rawLocale as Locale;
  setRequestLocale(locale);

  // getPost excludes drafts, so a `draft: true` post 404s rather than leaking.
  const post = getPost(locale, slug);
  if (!post) notFound();

  const t = await getTranslations({ locale });

  return (
    <>
      <Breadcrumb
        items={[
          { href: '/', label: t('common.home') },
          { href: '/blog', label: t('blog.title') },
          { label: post.title },
        ]}
      />

      <article className="container-page max-w-3xl py-8 sm:py-12">
        <p className="text-sm text-muted">
          {t(`blog.categories.${post.category}`)}
        </p>
        <h1 className="mt-2 font-heading text-3xl sm:text-4xl">{post.title}</h1>
        <p className="mt-3 text-sm text-muted">
          <time dateTime={post.date}>{formatPostDate(post.date, locale)}</time>
        </p>

        <div className="mt-8 space-y-4">
          <MDXRemote source={post.content} components={mdxComponents} />
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-line pt-8 sm:flex-row">
          <Link href="/demo" className="btn-primary">
            {t('common.bookDemo')}
          </Link>
          <Link href="/blog" className="btn-quiet">
            {t('blog.backToIndex')}
          </Link>
        </div>
      </article>
    </>
  );
}
