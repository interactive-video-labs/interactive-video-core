import { defineConfig } from 'tsup';
import pkg from './package.json' with { type: 'json' };

const generatedAtIST = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  dateStyle: 'medium',
  timeStyle: 'long',
}).format(new Date());

export default defineConfig((options) => ({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  outExtension({ format }) {
    return {
      js: `.${format === 'esm' ? 'mjs' : 'cjs'}`,
    };
  },
  dts: true,
  watch: options.watch,
  clean: true,
  banner: {
    js: `/**
 * 
 * ${pkg.description}
 * ${pkg.name} v${pkg.version}
 * @author: ${pkg.author?.name || 'Unknown'} <${pkg.author?.email || 'Unknown'}>
 * @license ${pkg.license}
 * Generated on ${generatedAtIST}
 * 
 */
    `,
  },
}));
