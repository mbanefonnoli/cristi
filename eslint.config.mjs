import next from 'eslint-config-next';

/**
 * Flat ESLint config.
 *
 * eslint-config-next brings the Next.js rules plus jsx-a11y, which is what
 * keeps the accessibility commitments in this repo from quietly regressing.
 */
const config = [
  {
    ignores: ['.next/**', 'node_modules/**', 'next-env.d.ts', 'public/**'],
  },
  ...next,
];

export default config;
