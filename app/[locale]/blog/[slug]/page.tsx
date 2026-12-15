import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { Link } from '@/i18n/navigation';
import { isLocale, type Locale } from '@/i18n/routing';
import { site } from '@/config/site';
import {
  blogPostingSchema,
  breadcrumbSchema,
  canonicalFor,
  ogImages,
  ogLocale,
} from '@/lib/seo';
import { formatPostDate, getPublishedPost, postDate } from '@/lib/posts';
import { Breadcrumb } from '@/components/Breadcrumb';
import { JsonLd } from '@/components/JsonLd';
import { PostBody } from '@/components/PostBody';

/**
 * Per request, so unpublishing a post takes it down straight away rather
 * than leaving a cached copy served to the public.
 */
export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};

  const post = await getPublishedPost(locale, slug);
  if (!post) return {};

  return {
    title: post.title,
    description: post.excerpt,
    alternates: canonicalFor(locale, `/blog/${post.slug}`),
    openGraph: {
      ...ogLocale(locale as Locale),
      images: ogImages,
      type: 'article',
      title: post.title,
      description: post.excerpt,
      url: `${site.url}/${locale}/blog/${post.slug}`,
      publishedTime: postDate(post),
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

  // Only published posts are returned, so a draft 404s rather than leaking.
  const post = await getPublishedPost(locale, slug);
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
          <time dateTime={postDate(post)}>
            {formatPostDate(postDate(post), locale)}
          </time>
        </p>

        <div className="mt-8">
          <PostBody source={post.body} />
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

      <JsonLd data={blogPostingSchema(locale, post)} />
      <JsonLd
        data={breadcrumbSchema(locale, [
          { name: t('common.home'), path: '' },
          { name: t('blog.title'), path: '/blog' },
          { name: post.title },
        ])}
      />
    </>
  );
}
