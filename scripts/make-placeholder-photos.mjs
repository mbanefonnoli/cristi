/**
 * Generates dummy placeholder photos.
 *
 *   node scripts/make-placeholder-photos.mjs
 *
 * These are DEMO ARTWORK, not product photography. They are deliberately
 * abstract — soft background, a geometric device silhouette, and a striped
 * corner band — so that nobody can mistake one for a real photograph of an
 * Enagic machine. Delete them and drop in real WebP photos before launch.
 *
 * Written as raw PNG using only node:zlib, so the repo gains no image
 * dependency. next/image converts them to WebP when it serves them.
 */

import { deflateSync, crc32 as zlibCrc32 } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';

// ---------------------------------------------------------------- PNG writer

const crcTable = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();

function crc32(buf) {
  if (typeof zlibCrc32 === 'function') return zlibCrc32(buf) >>> 0;
  let c = 0xffffffff;
  for (const byte of buf) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const typeAndData = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(typeAndData));
  return Buffer.concat([len, typeAndData, crc]);
}

function encodePng(width, height, rgb) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // colour type: truecolour RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  // Each scanline is prefixed with filter byte 0 (None).
  const raw = Buffer.alloc(height * (width * 3 + 1));
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (width * 3 + 1);
    raw[rowStart] = 0;
    rgb.copy(raw, rowStart + 1, y * width * 3, (y + 1) * width * 3);
  }

  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

// ------------------------------------------------------------- tiny renderer

function createCanvas(width, height, [r, g, b]) {
  const buf = Buffer.alloc(width * height * 3);
  for (let i = 0; i < width * height; i += 1) {
    buf[i * 3] = r;
    buf[i * 3 + 1] = g;
    buf[i * 3 + 2] = b;
  }
  return buf;
}

function setPixel(buf, width, x, y, [r, g, b], alpha = 1) {
  const i = (y * width + x) * 3;
  buf[i] = Math.round(buf[i] * (1 - alpha) + r * alpha);
  buf[i + 1] = Math.round(buf[i + 1] * (1 - alpha) + g * alpha);
  buf[i + 2] = Math.round(buf[i + 2] * (1 - alpha) + b * alpha);
}

/** Rounded rectangle with a 1px-ish soft edge. */
function roundedRect(buf, width, height, x0, y0, x1, y1, radius, colour) {
  for (let y = Math.max(0, y0); y < Math.min(height, y1); y += 1) {
    for (let x = Math.max(0, x0); x < Math.min(width, x1); x += 1) {
      let inside = true;
      const corners = [
        [x0 + radius, y0 + radius, x < x0 + radius && y < y0 + radius],
        [x1 - radius, y0 + radius, x > x1 - radius && y < y0 + radius],
        [x0 + radius, y1 - radius, x < x0 + radius && y > y1 - radius],
        [x1 - radius, y1 - radius, x > x1 - radius && y > y1 - radius],
      ];
      for (const [cx, cy, applies] of corners) {
        if (!applies) continue;
        const d = Math.hypot(x - cx, y - cy);
        if (d > radius) inside = false;
      }
      if (inside) setPixel(buf, width, x, y, colour);
    }
  }
}

/** Diagonal hatching, used to signal "this is a placeholder". */
function hatch(buf, width, height, x0, y0, x1, y1, colour, spacing = 14) {
  for (let y = Math.max(0, y0); y < Math.min(height, y1); y += 1) {
    for (let x = Math.max(0, x0); x < Math.min(width, x1); x += 1) {
      if ((x + y) % spacing < 3) setPixel(buf, width, x, y, colour, 0.5);
    }
  }
}

// ------------------------------------------------------------------ palette

const SAND = [245, 243, 239];
const LINE = [217, 214, 208];
const INK = [31, 31, 31];

/** One tint per product so the five are visually distinguishable. */
const TINTS = {
  k8: [47, 93, 80],
  sd501: [60, 86, 104],
  'sd501-platinum': [86, 86, 98],
  'anespa-dx': [93, 80, 64],
  emguarde: [64, 64, 70],
  hero: [47, 93, 80],
  offices: [60, 86, 104],
  portrait: [93, 80, 64],
};

/**
 * Draws an abstract "device on a surface" composition. Not a likeness of any
 * real product — just enough shape to show how a photo will sit in the layout.
 */
function drawPlaceholder(width, height, tint, variant) {
  const buf = createCanvas(width, height, SAND);

  // Horizon / surface line.
  const horizon = Math.round(height * 0.74);
  roundedRect(buf, width, height, 0, horizon, width, horizon + 2, 0, LINE);

  const cx = Math.round(width / 2);

  if (variant === 'portrait') {
    // A head-and-shoulders block, for the About portrait slot.
    const r = Math.round(width * 0.16);
    roundedRect(buf, width, height, cx - r, Math.round(height * 0.22) - r, cx + r, Math.round(height * 0.22) + r, r, tint);
    roundedRect(buf, width, height, cx - Math.round(width * 0.27), Math.round(height * 0.46), cx + Math.round(width * 0.27), horizon, Math.round(width * 0.1), tint);
  } else if (variant === 'wide') {
    // Three units side by side, for the offices slot.
    const w = Math.round(width * 0.14);
    const h = Math.round(height * 0.36);
    for (let i = -1; i <= 1; i += 1) {
      const x = cx + i * Math.round(width * 0.22);
      roundedRect(buf, width, height, x - w / 2, horizon - h, x + w / 2, horizon, 14, tint);
    }
  } else {
    // A single unit, for product and hero slots.
    const w = Math.round(width * 0.34);
    const h = Math.round(height * 0.52);
    roundedRect(buf, width, height, cx - w / 2, horizon - h, cx + w / 2, horizon, 18, tint);
    // Panel inset.
    roundedRect(
      buf, width, height,
      cx - w / 4, horizon - h + Math.round(h * 0.12),
      cx + w / 4, horizon - h + Math.round(h * 0.38),
      10, SAND,
    );
  }

  // Placeholder marker: hatched band across the bottom-left corner.
  hatch(buf, width, height, 0, height - Math.round(height * 0.1), Math.round(width * 0.3), height, INK);

  // Border.
  roundedRect(buf, width, height, 0, 0, width, 2, 0, LINE);
  roundedRect(buf, width, height, 0, height - 2, width, height, 0, LINE);
  roundedRect(buf, width, height, 0, 0, 2, height, 0, LINE);
  roundedRect(buf, width, height, width - 2, 0, width, height, 0, LINE);

  return buf;
}

function write(path, width, height, tint, variant) {
  mkdirSync(dirname(path), { recursive: true });
  const buf = drawPlaceholder(width, height, tint, variant);
  const png = encodePng(width, height, buf);
  writeFileSync(path, png);
  return png.length;
}

// --------------------------------------------------------------------- main

const slugs = ['k8', 'sd501', 'sd501-platinum', 'anespa-dx', 'emguarde'];
let total = 0;
let count = 0;

for (const slug of slugs) {
  for (let n = 1; n <= 3; n += 1) {
    // Vary the composition slightly across the three shots.
    const variant = n === 2 ? 'wide' : 'single';
    const size = write(
      join('public', 'products', slug, `0${n}.png`),
      1200, 900, TINTS[slug], variant,
    );
    total += size;
    count += 1;
    console.log(`  ${slug}/0${n}.png  ${(size / 1024).toFixed(0)} KB`);
  }
}

for (const [name, dims, variant] of [
  ['hero', [1400, 1050], 'single'],
  ['offices', [1400, 875], 'wide'],
  ['portrait', [900, 1200], 'portrait'],
]) {
  const size = write(join('public', 'site', `${name}.png`), dims[0], dims[1], TINTS[name], variant);
  total += size;
  count += 1;
  console.log(`  site/${name}.png  ${(size / 1024).toFixed(0)} KB`);
}

console.log(`\n  ${count} files, ${(total / 1024).toFixed(0)} KB total`);
