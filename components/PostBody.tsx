import type { ReactNode } from 'react';
import { compileMDX } from 'next-mdx-remote/rsc';

import { mdxComponents } from './mdxComponents';

/**
 * Renders a post body written in the admin editor.
 *
 * Three deliberate choices, because the author is not a developer:
 *
 * 1. `format: 'md'` compiles the text as plain Markdown, not MDX. A stray
 *    `<` or `{` is then literal text rather than JSX, so Cristi cannot
 *    accidentally write something that executes or fails to compile.
 * 2. `compileMDX` is awaited rather than rendering <MDXRemote> directly, so
 *    a compile failure is genuinely caught. Rendering the element inside a
 *    try/catch would not work: the error surfaces during React's render,
 *    long after the catch has returned.
 * 3. Only the await sits inside the try. A body that still manages to break
 *    the compiler renders as readable plain text rather than a 500 page —
 *    a badly formatted post should look plain, never take the blog down.
 */
export async function PostBody({ source }: { source: string }) {
  if (!source.trim()) return null;

  let content: ReactNode = null;
  let compileFailed = false;

  try {
    ({ content } = await compileMDX({
      source,
      components: mdxComponents,
      options: { mdxOptions: { format: 'md' } },
    }));
  } catch (error) {
    console.error('[PostBody] markdown failed to compile, falling back', error);
    compileFailed = true;
  }

  if (compileFailed) {
    const paragraphs = source
      .split(/\n{2,}/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean);

    return (
      <div className="space-y-4">
        {paragraphs.map((paragraph, index) => (
          <p
            key={`${index}-${paragraph.slice(0, 24)}`}
            className="prose-body whitespace-pre-line"
          >
            {paragraph}
          </p>
        ))}
      </div>
    );
  }

  return <div className="space-y-4">{content}</div>;
}
