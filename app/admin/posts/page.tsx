import Link from 'next/link';

import { listAllPosts, type Post } from '@/lib/posts';
import { AdminNav } from '@/components/admin/AdminNav';

export const dynamic = 'force-dynamic';

const CATEGORY_LABELS: Record<string, string> = {
  'how-it-works': 'How it works',
  maintenance: 'Maintenance and filters',
  choosing: 'Choosing a model',
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeZone: 'Europe/Bucharest',
  }).format(new Date(value));
}

function PostRow({ post }: { post: Post }) {
  return (
    <li className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-heading text-lg font-semibold">
            <Link href={`/admin/posts/${post.id}`} className="hover:text-primary">
              {post.title}
            </Link>
          </h2>
          <p className="mt-1 text-sm text-muted">
            {post.locale.toUpperCase()} · {CATEGORY_LABELS[post.category] ?? post.category} ·
            /blog/{post.slug}
          </p>
          <p className="mt-1 text-xs text-muted">
            Last edited {formatDate(post.updated_at)}
          </p>
        </div>

        <span
          className={`shrink-0 rounded-control px-3 py-1 text-xs font-semibold uppercase tracking-wide ${
            post.published
              ? 'bg-primary text-primary-contrast'
              : 'border border-line bg-sand text-muted'
          }`}
        >
          {post.published ? 'Published' : 'Draft'}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <Link href={`/admin/posts/${post.id}`} className="btn-quiet">
          Edit
        </Link>
        {post.published ? (
          <a
            href={`/${post.locale}/blog/${post.slug}`}
            className="btn-quiet"
            target="_blank"
            rel="noreferrer"
          >
            View live
          </a>
        ) : (
          <Link
            href={`/admin/posts/${post.id}/preview`}
            className="btn-quiet"
            target="_blank"
            rel="noreferrer"
          >
            Preview
          </Link>
        )}
      </div>
    </li>
  );
}

export default async function AdminPostsPage({
  searchParams,
}: {
  searchParams: Promise<{ deleted?: string }>;
}) {
  const { deleted } = await searchParams;

  let posts: Post[] = [];
  let loadError: string | null = null;

  try {
    posts = await listAllPosts();
  } catch (error) {
    console.error('[admin/posts] failed to load', error);
    loadError =
      'Could not load posts. Check that the database is configured and that migration 002_posts.sql has been run.';
  }

  const drafts = posts.filter((post) => !post.published);
  const live = posts.filter((post) => post.published);

  return (
    <div className="mx-auto w-full max-w-4xl px-5 py-10">
      <AdminNav current="posts" />

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-semibold">Blog posts</h1>
          <p className="text-sm text-muted">
            {loadError
              ? '—'
              : `${live.length} published, ${drafts.length} draft${drafts.length === 1 ? '' : 's'}`}
          </p>
        </div>
        <Link href="/admin/posts/new" className="btn-primary">
          Write a new post
        </Link>
      </header>

      {deleted && (
        <p role="status" className="mt-6 rounded-control border border-line bg-sand px-4 py-3 text-sm">
          Post deleted.
        </p>
      )}

      {loadError ? (
        <p className="mt-10 rounded-card border border-danger bg-danger/5 p-5 text-sm text-danger">
          {loadError}
        </p>
      ) : posts.length === 0 ? (
        <p className="mt-10 text-muted">
          No posts yet. Use “Write a new post” to start one.
        </p>
      ) : (
        <div className="mt-8 space-y-10">
          {drafts.length > 0 && (
            <section>
              <h2 className="font-heading text-sm font-semibold uppercase tracking-wide text-muted">
                Drafts — not visible to anyone
              </h2>
              <ul className="mt-4 space-y-4">
                {drafts.map((post) => (
                  <PostRow key={post.id} post={post} />
                ))}
              </ul>
            </section>
          )}

          {live.length > 0 && (
            <section>
              <h2 className="font-heading text-sm font-semibold uppercase tracking-wide text-muted">
                Published — live on the site
              </h2>
              <ul className="mt-4 space-y-4">
                {live.map((post) => (
                  <PostRow key={post.id} post={post} />
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
