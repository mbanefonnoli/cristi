import Link from 'next/link';
import { notFound } from 'next/navigation';

import { formatPostDate, getPostById, postDate } from '@/lib/posts';
import { PostBody } from '@/components/PostBody';
import { AdminLoadError } from '@/components/admin/AdminLoadError';

export const dynamic = 'force-dynamic';

const CATEGORY_LABELS: Record<string, Record<string, string>> = {
  en: {
    'how-it-works': 'How it works',
    maintenance: 'Maintenance and filters',
    choosing: 'Choosing a model',
  },
  ro: {
    'how-it-works': 'Cum funcționează',
    maintenance: 'Întreținere și filtre',
    choosing: 'Cum alegi un model',
  },
};

/**
 * Draft preview.
 *
 * Lives under /admin so it inherits the Basic Auth guard — a draft must not
 * be viewable by anyone who happens to guess a URL. It renders the body with
 * the same component the public page uses, so what Cristi sees here is what
 * readers will get.
 */
export default async function PostPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let post;
  try {
    post = await getPostById(id);
  } catch (error) {
    console.error('[admin/posts/:id/preview] failed to load post', error);
    return <AdminLoadError what="this preview" current="posts" />;
  }
  if (!post) notFound();

  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-10">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-surface p-4">
        <p className="text-sm">
          <strong className="font-semibold">Preview</strong>
          <span className="text-muted">
            {' '}
            — {post.published ? 'this post is live' : 'draft, not visible to the public'}
          </span>
        </p>
        <Link href={`/admin/posts/${post.id}`} className="btn-quiet">
          Back to editing
        </Link>
      </div>

      <article className="rounded-card border border-line bg-surface p-6 sm:p-10">
        <p className="text-sm text-muted">
          {CATEGORY_LABELS[post.locale]?.[post.category] ?? post.category}
        </p>
        <h1 className="mt-2 font-heading text-3xl">{post.title}</h1>
        <p className="mt-3 text-sm text-muted">
          <time dateTime={postDate(post)}>
            {formatPostDate(postDate(post), post.locale)}
          </time>
        </p>

        {post.excerpt && (
          <p className="mt-6 border-l-4 border-line pl-4 text-base italic text-muted">
            {post.excerpt}
          </p>
        )}

        <div className="mt-8">
          <PostBody source={post.body} />
        </div>
      </article>
    </div>
  );
}
