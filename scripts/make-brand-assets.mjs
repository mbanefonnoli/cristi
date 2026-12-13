/**
 * Generates the favicon, apple touch icon and Open Graph image.
 *
 *   node scripts/make-brand-assets.mjs
 *
 * All three are written as STATIC files into app/, where Next picks them up
 * by filename convention. Deliberately not generated at request time with
 * next/og: that needs a runtime renderer, and this site runs on Cloudflare
 * Workers where that is one more thing to go wrong for an image that never
 * changes.
 *
 * The mark is the same droplet-and-house as components/Logo.tsx. If that
 * changes, change it here too and re-run.
 */

import { writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const PRIMARY = '#2f5d50';
const INK = '#1f1f1f';
const MUTED = '#45413b';
const SAND = '#f5f3ef';
const LINE = '#d9d6d0';

/** The logo path data, shared by every asset. */
const mark = (stroke, width = 2.4) => `
  <path d="M20 3.5c0 0 11.5 11.2 11.5 19.1C31.5 29.4 26.3 34.5 20 34.5S8.5 29.4 8.5 22.6C8.5 14.7 20 3.5 20 3.5Z"
        fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round"/>
  <path d="M14.2 22.8 20 17.6l5.8 5.2"
        fill="none" stroke="${stroke}" stroke-width="${width - 0.2}" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M16.1 23.4v6.1h7.8v-6.1"
        fill="none" stroke="${stroke}" stroke-width="${width - 0.2}" stroke-linecap="round" stroke-linejoin="round"/>
`;

// ------------------------------------------------------------- favicon.svg
// Scalable, a few hundred bytes, and sharp at every size a browser asks for.
const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">
  <rect width="40" height="40" rx="8" fill="${PRIMARY}"/>
  <g transform="translate(20 20) scale(0.78) translate(-20 -20)">
    ${mark('#ffffff', 2.8)}
  </g>
</svg>`;

// ----------------------------------------------------------- apple-icon.png
// iOS ignores transparency and adds its own corners, so paint the full square.
const appleIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 40 40">
  <rect width="40" height="40" fill="${PRIMARY}"/>
  <g transform="translate(20 20) scale(0.74) translate(-20 -20)">
    ${mark('#ffffff', 2.8)}
  </g>
</svg>`;

// ------------------------------------------------------ opengraph-image.png
// What someone sees when Cristi sends the link on WhatsApp. Kept to the mark,
// the name and one plain line — no claims, nothing that needs translating.
const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${SAND}"/>
  <rect x="0" y="0" width="1200" height="10" fill="${PRIMARY}"/>

  <g transform="translate(96 150) scale(3.4)">
    ${mark(PRIMARY, 2.4)}
  </g>

  <text x="96" y="340" font-family="Verdana, DejaVu Sans, sans-serif"
        font-size="62" font-weight="700" fill="${INK}">Harmonized Home</text>

  <text x="96" y="404" font-family="Verdana, DejaVu Sans, sans-serif"
        font-size="29" fill="${MUTED}">Kangen water machines in Constan&#539;a</text>

  <line x1="96" y1="458" x2="1104" y2="458" stroke="${LINE}" stroke-width="2"/>

  <text x="96" y="512" font-family="Verdana, DejaVu Sans, sans-serif"
        font-size="26" fill="${MUTED}">Free demo at your home or workplace</text>

  <text x="96" y="556" font-family="Verdana, DejaVu Sans, sans-serif"
        font-size="26" fill="${PRIMARY}" font-weight="700">harmonizedhome.com</text>
</svg>`;

await writeFile('app/icon.svg', favicon);
console.log(`  app/icon.svg            ${favicon.length} bytes`);

for (const [file, svg, w, h] of [
  ['app/apple-icon.png', appleIcon, 180, 180],
  ['app/opengraph-image.png', og, 1200, 630],
]) {
  const buf = await sharp(Buffer.from(svg)).resize(w, h).png({ compressionLevel: 9 }).toBuffer();
  await writeFile(file, buf);
  console.log(`  ${file.padEnd(23)} ${(buf.length / 1024).toFixed(0)} KB  ${w}x${h}`);
}

// Twitter reuses the OG image; Next maps twitter-image.png automatically.
const twitter = await sharp(Buffer.from(og)).resize(1200, 630).png({ compressionLevel: 9 }).toBuffer();
await writeFile('app/twitter-image.png', twitter);
console.log(`  app/twitter-image.png   ${(twitter.length / 1024).toFixed(0)} KB  1200x630`);
