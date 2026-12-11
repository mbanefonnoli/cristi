/**
 * Converts every PNG/JPEG under public/ to WebP, resized and quality-tuned
 * to stay under the site's per-image budget.
 *
 *   node scripts/optimize-images.mjs            # convert, keep originals
 *   node scripts/optimize-images.mjs --replace  # convert and delete originals
 *
 * This matters more than usual here: the site runs on Cloudflare Workers
 * with `images.unoptimized` set, because Workers has no Next image
 * optimizer. Whatever ends up in public/ is exactly what a visitor
 * downloads, so nothing shrinks an oversized photo after this point.
 */

import { readdir, stat, unlink, writeFile } from 'node:fs/promises';
import { join, extname } from 'node:path';
import sharp from 'sharp';

/** Hard ceiling per image, as set out in the brief. */
const MAX_BYTES = 200 * 1024;

/** Longest edge per slot. Anything bigger is wasted on a 1280px layout. */
const MAX_EDGE = { site: 1800, products: 1400 };

const QUALITY_LADDER = [82, 74, 66, 58, 50];

async function* walk(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(path);
    else yield path;
  }
}

/**
 * Encodes at the highest quality that fits the budget, shrinking the
 * longest edge only if even the lowest quality is too big.
 */
async function encodeWithinBudget(input, maxEdge) {
  for (const edge of [maxEdge, Math.round(maxEdge * 0.8), Math.round(maxEdge * 0.65)]) {
    for (const quality of QUALITY_LADDER) {
      const buf = await sharp(input)
        .rotate()
        .resize({ width: edge, height: edge, fit: 'inside', withoutEnlargement: true })
        .webp({ quality, effort: 6 })
        .toBuffer();
      if (buf.length <= MAX_BYTES) return { buf, quality, edge };
    }
  }
  // Last resort: return the smallest we managed, and let the caller warn.
  const buf = await sharp(input)
    .rotate()
    .resize({ width: Math.round(maxEdge * 0.65), fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 45, effort: 6 })
    .toBuffer();
  return { buf, quality: 45, edge: Math.round(maxEdge * 0.65), over: true };
}

const replace = process.argv.includes('--replace');
let converted = 0;
let totalBefore = 0;
let totalAfter = 0;
let warnings = 0;

for await (const path of walk('public')) {
  const ext = extname(path).toLowerCase();
  if (!['.png', '.jpg', '.jpeg'].includes(ext)) continue;

  const slot = path.includes('products') ? 'products' : 'site';
  const before = (await stat(path)).size;
  const target = path.slice(0, -ext.length) + '.webp';

  const { buf, quality, edge, over } = await encodeWithinBudget(path, MAX_EDGE[slot]);
  await writeFile(target, buf);

  const meta = await sharp(buf).metadata();
  const flag = over ? '  !! STILL OVER BUDGET' : '';
  if (over) warnings += 1;

  console.log(
    `  ${target.replace(/\\/g, '/').padEnd(42)} ` +
      `${(before / 1024).toFixed(0).padStart(5)} KB -> ${(buf.length / 1024).toFixed(0).padStart(4)} KB  ` +
      `${meta.width}x${meta.height}  q${quality}${flag}`,
  );

  if (replace) await unlink(path);

  converted += 1;
  totalBefore += before;
  totalAfter += buf.length;
}

console.log(
  `\n  ${converted} images  ${(totalBefore / 1024 / 1024).toFixed(1)} MB -> ` +
    `${(totalAfter / 1024).toFixed(0)} KB` +
    (replace ? '  (originals deleted)' : '  (originals kept)'),
);
if (warnings) console.log(`  ${warnings} image(s) could not be brought under ${MAX_BYTES / 1024} KB`);