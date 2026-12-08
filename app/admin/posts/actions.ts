'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { getSupabaseAdmin } from '@/lib/supabase';
import { isBlogCategory, slugify } from '@/lib/posts';
import { locales } from '@/i18n/routing';

/**
 * Post editing actions.
 *
 * Reachable only through /admin, which proxy.ts gates with HTTP Basic Auth.
 * Plain form actions, so the editor works without JavaScript.
 */

type Parsed = {
  locale: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  body: string;
  cover: string | null;
  published: boolean;
};

function readForm(formData: FormData): Parsed | { error: string } {
  const title = String(formData.get('title') ?? '').trim();
  const locale = String(formData.get('locale') ?? '');
  const category = String(formData.get('category') ?? '');
  const rawSlug = String(formData.get('slug') ?? '').trim();

  if (!title) return { error: 'A title is required.' };
  if (!(locales as readonly string[]).includes(locale)) {
    return { error: 'Choose a language.' };
  }
  if (!isBlogCategory(category)) return { error: 'Choose a category.' };

  // An empty slug box means "work it out from the title".
  const slug = slugify(rawSlug || title);
  if (!slug) return { error: 'That title does not produce a usable web address.' };

  const cover = String(formData.get('cover') ?? '').trim();

  return {
    locale,
    slug,
    title,
    excerpt: String(formData.get('excerpt') ?? '').trim().slice(0, 500),
    category,
    body: String(formData.get('body') ?? ''),
    cover: cover || null,
    published: formData.get('published') === 'on',
  };
}

/** Turns a unique-constraint violation into something a human can act on. */
function friendlyError(error: { code?: string } | null, slug: string, locale: string) {
  if (error?.code === '23505') {
    return `A ${locale.toUpperCase()} post with the web address "${slug}" already exists. Change the title or the web address.`;
  }
  return 'Could not save the post. Please try again.';
}

export async function createPost(formData: FormData) {
  const parsed = readForm(formData);
  if ('error' in parsed) {
    redirect(`/admin/posts/new?error=${encodeURIComponent(parsed.error)}`);
  }

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from('posts')
    .insert({
      ...parsed,
      published_at: parsed.published ? new Date().toISOString() : null,
    })
    .select('id')
    .single();

  if (error || !data) {
    console.error('[admin/posts] create failed', error);
    redirect(
      `/admin/posts/new?error=${encodeURIComponent(friendlyError(error, parsed.slug, parsed.locale))}`,
    );
  }

  revalidatePath('/admin/posts');
  redirect(`/admin/posts/${data.id}?saved=1`);
}

export async function updatePost(formData: FormData) {
  const id = String(formData.get('id') ?? '');
  if (!id) throw new Error('Missing post id');

  const parsed = readForm(formData);
  if ('error' in parsed) {
    redirect(`/admin/posts/${id}?error=${encodeURIComponent(parsed.error)}`);
  }

  const supabase = getSupabaseAdmin();

  // Stamp published_at the first time it goes live, and leave it alone after.
  const { data: existing } = await supabase
    .from('posts')
    .select('published_at')
    .eq('id', id)
    .maybeSingle();

  const publishedAt = parsed.published
    ? ((existing?.published_at as string | null) ?? new Date().toISOString())
    : (existing?.published_at as string | null) ?? null;

  const { error } = await supabase
    .from('posts')
    .update({ ...parsed, published_at: publishedAt })
    .eq('id', id);

  if (error) {
    console.error('[admin/posts] update failed', error);
    redirect(
      `/admin/posts/${id}?error=${encodeURIComponent(friendlyError(error, parsed.slug, parsed.locale))}`,
    );
  }

  revalidatePath('/admin/posts');
  redirect(`/admin/posts/${id}?saved=1`);
}

export async function deletePost(formData: FormData) {
  const id = String(formData.get('id') ?? '');
  if (!id) throw new Error('Missing post id');

  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from('posts').delete().eq('id', id);

  if (error) {
    console.error('[admin/posts] delete failed', error);
    redirect(`/admin/posts/${id}?error=${encodeURIComponent('Could not delete the post.')}`);
  }

  revalidatePath('/admin/posts');
  redirect('/admin/posts?deleted=1');
}
