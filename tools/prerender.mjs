// Generate first-paint HTML from the same React component the browser hydrates.
import { readFile, writeFile, mkdtemp, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { build } from 'vite';

const temp = await mkdtemp(resolve('node_modules/.portfolio-render-'));
try {
  await build({ build: { ssr: 'src/App.jsx', outDir: temp }, logLevel: 'warn' });
  const { default: App } = await import(pathToFileURL(resolve(temp, 'App.js')));
  const html = renderToString(createElement(App));
  const hints = html.match(/^(?:<link\b[^>]*\/>)+/)?.[0] ?? '';
  const page = await readFile('dist/index.html', 'utf8');
  await writeFile('dist/index.html', page.replace('</head>', hints+'</head>')
    .replace('<div id="root"></div>', '<div id="root">'+html.slice(hints.length)+'</div>')
    .replace(/<noscript>[\s\S]*?<\/noscript>/, ''));
} finally {
  await rm(temp, { recursive: true, force: true });
}
