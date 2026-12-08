import Link from 'next/link';

/** Top navigation for the admin. Two sections, nothing else. */
export function AdminNav({ current }: { current: 'leads' | 'posts' }) {
  const item = (active: boolean) =>
    active
      ? 'inline-flex min-h-[44px] items-center rounded-control bg-primary px-4 text-sm font-medium text-primary-contrast'
      : 'inline-flex min-h-[44px] items-center rounded-control border border-line bg-surface px-4 text-sm font-medium text-muted';

  return (
    <nav aria-label="Admin sections" className="mb-8 flex flex-wrap gap-2">
      <Link href="/admin" className={item(current === 'leads')}>
        Leads
      </Link>
      <Link href="/admin/posts" className={item(current === 'posts')}>
        Blog posts
      </Link>
    </nav>
  );
}
