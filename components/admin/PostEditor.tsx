import Link from 'next/link';

import { BLOG_CATEGORIES, type Post } from '@/lib/posts';

const CATEGORY_LABELS: Record<string, string> = {
  'how-it-works': 'How it works',
  maintenance: 'Maintenance and filters',
  choosing: 'Choosing a model',
};

const field =
  'mt-2 w-full rounded-control border border-line bg-surface px-3 py-2 text-base';

/**
 * The post editor.
 *
 * Deliberately a plain server-rendered form posting to a server action: it
 * works on a phone, works without JavaScript, and has nothing to lose a
 * draft to. The guidance text is written for a non-developer.
 */
export function PostEditor({
  post,
  action,
}: {
  /** Undefined when creating a new post. */
  post?: Post;
  action: (formData: FormData) => void;
}) {
  return (
    <form action={action} className="space-y-6">
      {post && <input type="hidden" name="id" value={post.id} />}

      <div>
        <label htmlFor="title" className="block font-semibold text-ink">
          Title
        </label>
        <input
          id="title"
          name="title"
          type="text"
          required
          defaultValue={post?.title ?? ''}
          className={field}
        />
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="locale" className="block font-semibold text-ink">
            Language
          </label>
          <select
            id="locale"
            name="locale"
            defaultValue={post?.locale ?? 'ro'}
            className={`${field} min-h-[44px]`}
          >
            <option value="ro">Română</option>
            <option value="en">English</option>
          </select>
          <p className="mt-2 text-sm text-muted">
            Each language is its own post. To offer both, write one in
            Romanian and one in English using the <em>same</em> web address.
          </p>
        </div>

        <div>
          <label htmlFor="category" className="block font-semibold text-ink">
            Category
          </label>
          <select
            id="category"
            name="category"
            defaultValue={post?.category ?? 'how-it-works'}
            className={`${field} min-h-[44px]`}
          >
            {BLOG_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {CATEGORY_LABELS[category]}
              </option>
            ))}
          </select>
          <p className="mt-2 text-sm text-muted">
            Sets which filter button the post appears under.
          </p>
        </div>
      </div>

      <div>
        <label htmlFor="slug" className="block font-semibold text-ink">
          Web address
        </label>
        <input
          id="slug"
          name="slug"
          type="text"
          defaultValue={post?.slug ?? ''}
          placeholder="leave empty to build it from the title"
          className={field}
        />
        <p className="mt-2 text-sm text-muted">
          Appears in the link as /blog/<strong>your-web-address</strong>.
          Romanian letters are converted automatically (ă → a, ș → s). Avoid
          changing it once a post is published — old links would stop working.
        </p>
      </div>

      <div>
        <label htmlFor="excerpt" className="block font-semibold text-ink">
          Summary
        </label>
        <textarea
          id="excerpt"
          name="excerpt"
          rows={2}
          defaultValue={post?.excerpt ?? ''}
          className={field}
        />
        <p className="mt-2 text-sm text-muted">
          One sentence. Shown on the blog cards and used by Google as the
          description under the link, so it is worth writing properly.
        </p>
      </div>

      <div>
        <label htmlFor="body" className="block font-semibold text-ink">
          The article
        </label>
        <textarea
          id="body"
          name="body"
          rows={20}
          defaultValue={post?.body ?? ''}
          className={`${field} font-mono text-sm`}
        />
        <div className="mt-2 rounded-control border border-line bg-sand p-4 text-sm text-muted">
          <p className="font-semibold text-ink">Formatting</p>
          <ul className="mt-2 space-y-1">
            <li>
              Leave a blank line between paragraphs.
            </li>
            <li>
              <code className="rounded bg-surface px-1">## Heading</code> makes
              a heading.
            </li>
            <li>
              <code className="rounded bg-surface px-1">- item</code> at the
              start of a line makes a bullet.
            </li>
            <li>
              <code className="rounded bg-surface px-1">**bold**</code> makes
              text bold.
            </li>
          </ul>
          <p className="mt-3 font-semibold text-danger">
            Do not write anything about health, illness, treatment, curing or
            preventing disease, and nothing about how much money anyone can
            make. Describe what the machine does and what it needs.
          </p>
        </div>
      </div>

      <div>
        <label htmlFor="cover" className="block font-semibold text-ink">
          Cover image (optional)
        </label>
        <input
          id="cover"
          name="cover"
          type="text"
          defaultValue={post?.cover ?? ''}
          placeholder="/blog/my-image.webp"
          className={field}
        />
      </div>

      <div className="rounded-card border border-line p-4">
        <label className="flex min-h-[44px] items-start gap-3">
          <input
            type="checkbox"
            name="published"
            defaultChecked={post?.published ?? false}
            className="mt-1 h-5 w-5 accent-primary"
          />
          <span>
            <span className="font-semibold text-ink">Publish this post</span>
            <span className="mt-1 block text-sm text-muted">
              Leave unticked to keep it as a draft. A draft is invisible to
              everyone — it is not listed, its link does not work, and search
              engines never see it.
            </span>
          </span>
        </label>
      </div>

      <div className="flex flex-wrap gap-3 border-t border-line pt-6">
        <button type="submit" className="btn-primary">
          Save
        </button>
        {post && (
          <Link
            href={`/admin/posts/${post.id}/preview`}
            className="btn-quiet"
            target="_blank"
            rel="noreferrer"
          >
            Preview
          </Link>
        )}
        <Link href="/admin/posts" className="btn-quiet">
          Cancel
        </Link>
      </div>
    </form>
  );
}
