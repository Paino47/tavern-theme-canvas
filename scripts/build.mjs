import { cpSync, copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const output = resolve(root, 'dist');
rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
let html = readFileSync(resolve(root, 'index.html'), 'utf8');
const officialTop = readFileSync(resolve(root, 'vendor/sillytavern/top-settings-holder.html'), 'utf8');
const officialShell = readFileSync(resolve(root, 'vendor/sillytavern/sheld-shell.html'), 'utf8');
const messageFixture = readFileSync(resolve(root, 'vendor/sillytavern/chat-fixture.html'), 'utf8');
if (!html.includes('<!-- TAVERN_OFFICIAL_TOP_SETTINGS -->') || !html.includes('<!-- TAVERN_OFFICIAL_SHELD -->')) throw new Error('Missing official SillyTavern preview slots');
html = html.replace('<!-- TAVERN_OFFICIAL_TOP_SETTINGS -->', officialTop).replace('<!-- TAVERN_OFFICIAL_SHELD -->', officialShell.replace('<div id="chat">', '<div id="chat">' + messageFixture));
writeFileSync(resolve(output, 'index.html'), html);
copyFileSync(resolve(root, 'styles.css'), resolve(output, 'styles.css'));
cpSync(resolve(root, 'scripts'), resolve(output, 'scripts'), { recursive: true, filter: (source) => !source.endsWith('check-build.mjs') && !source.endsWith('build.mjs') });
console.log('Build complete: preview uses vendored official SillyTavern DOM snapshot and official chat shell.');
