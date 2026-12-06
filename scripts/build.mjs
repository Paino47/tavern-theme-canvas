import { cpSync, copyFileSync, mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const output = resolve(root, 'dist');
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
copyFileSync(resolve(root, 'index.html'), resolve(output, 'index.html'));
copyFileSync(resolve(root, 'styles.css'), resolve(output, 'styles.css'));
copyFileSync(resolve(root, 'preview.html'), resolve(output, 'preview.html'));
cpSync(resolve(root, 'scripts'), resolve(output, 'scripts'), { recursive: true, filter: (source) => !source.endsWith('check-build.mjs') && !source.endsWith('build.mjs') });
console.log('Build complete: static site written to dist/.');
