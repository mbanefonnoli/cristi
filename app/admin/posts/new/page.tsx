import { AdminNav } from '@/components/admin/AdminNav';
import { PostEditor } from '@/components/admin/PostEditor';
import { createPost } from '../actions';

export const dynamic = 'force-dynamic';

export default async function NewPostPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="mx-auto w-full max-w-3xl px-5 py-10">
      <AdminNav current="posts" />
      <h1 className="font-heading text-2xl font-semibold">Write a new post</h1>
      <p className="mt-2 text-sm text-muted">
        Nothing is visible to the public until you tick “Publish this post”.
      </p>

      {error && (
        <p role="alert" className="mt-6 rounded-card border border-danger bg-danger/5 p-4 text-sm text-danger">
          {error}
        </p>
      )}

      <div className="mt-8">
        <PostEditor action={createPost} />
      </div>
    </div>
  );
}
