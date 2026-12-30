import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const distDir = path.join(rootDir, 'dist');
const ssrDir = path.join(rootDir, 'dist-ssr');
const indexPath = path.join(distDir, 'index.html');
const ssrEntryPath = path.join(ssrDir, 'entry-server.js');

const template = fs.readFileSync(indexPath, 'utf-8');
const { render } = await import(pathToFileURL(ssrEntryPath).href);
const appHtml = render();

const rootPattern = /<div id="root">[\s\S]*?<\/div>(?=\s*<\/body>)/;
if (!rootPattern.test(template)) {
  throw new Error('Could not find <div id="root">...</div> placeholder in dist/index.html');
}

const finalHtml = template.replace(
  rootPattern,
  () => `<div id="root" data-prerendered="true">${appHtml}</div>`
);

fs.writeFileSync(indexPath, finalHtml, 'utf-8');
fs.rmSync(ssrDir, { recursive: true, force: true });

console.log(`Prerendered static HTML into ${indexPath} (${appHtml.length} chars)`);
