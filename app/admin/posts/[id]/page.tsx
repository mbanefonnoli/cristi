import { notFound } from 'next/navigation';

import { getPostById } from '@/lib/posts';
import { AdminNav } from '@/components/admin/AdminNav';
import { AdminLoadError } from '@/components/admin/AdminLoadError';
import { PostEditor } from '@/components/admin/PostEditor';
import { deletePost, updatePost } from '../actions';

export const dynamic = 'force-dynamic';

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const { id } = await params;
  const { saved, error } = await searchParams;

  /*
   * A database failure here used to escape as an uncaught throw, which Next
   * renders as a black "This page couldn't load" screen saying nothing.
   * A missing post is a 404; an unreachable database is a configuration
   * problem, and the page should say which.
   */
  let post;
  try {
    post = await getPostById(id);
  } catch (error) {
    console.error('[admin/posts/:id] failed to load post', error);
    return <AdminLoadError what="this post" current="posts" />;
  }
  if (!post) notFound();

  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-10">
      <AdminNav current="posts" />

      <h1 className="font-heading text-2xl font-semibold">Edit post</h1>
      <p className="mt-2 text-sm text-muted">
        {post.published
          ? 'This post is live. Changes appear on the site as soon as you save.'
          : 'This is a draft. Nobody can see it until you tick “Publish this post”.'}
      </p>

      {saved && (
        <p role="status" className="mt-6 rounded-control border border-line bg-sand px-4 py-3 text-sm">
          Saved.
        </p>
      )}
      {error && (
        <p role="alert" className="mt-6 rounded-card border border-danger bg-danger/5 p-4 text-sm text-danger">
          {error}
        </p>
      )}

      <div className="mt-8">
        <PostEditor post={post} action={updatePost} />
      </div>

      <form
        action={deletePost}
        className="mt-12 rounded-card border border-danger/40 bg-danger/5 p-5"
      >
        <input type="hidden" name="id" value={post.id} />
        <h2 className="font-heading text-base font-semibold text-danger">
          Delete this post
        </h2>
        <p className="mt-1 text-sm text-muted">
          Permanent. If you only want to take it off the site, untick
          “Publish this post” above and save instead.
        </p>
        <button type="submit" className="btn-quiet mt-4 border-danger text-danger">
          Delete permanently
        </button>
      </form>
    </div>
  );
}
