import { build } from 'vite';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

// Build the same components for Node only during publishing. Hosting remains static.
await build({
  publicDir: false,
  build: { ssr: 'src/entry-server.jsx', outDir: 'dist-ssr', emptyOutDir: true },
});
const { render, prerenderPaths, getPageMetadata, getSocialMetadata, getStructuredData, siteUrl } = await import(pathToFileURL(resolve('dist-ssr/entry-server.js')));
const template = await readFile('dist/index.html', 'utf8');
const revision = process.env.GITHUB_SHA || execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const escape = value => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

for (const route of [...prerenderPaths, '/projeler/lucklick', '/404']) {
  const meta = getPageMetadata(route);
  const social = Object.entries(getSocialMetadata(route)).map(([key, value]) => `<meta ${key.startsWith('og:') ? 'property' : 'name'}="${key}" content="${escape(value)}" />`).join('\n');
  const schema = JSON.stringify(getStructuredData(route)).replace(/</g, '\\u003c');
  const body = render(route);
  if (!body.includes('<main') || !body.includes('<h1')) throw new Error(`Missing page content: ${route}`);
  const html = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escape(meta.title)}</title>`)
    .replace(/<meta name="description"[^>]*\/>/, `<meta name="description" content="${escape(meta.description)}" />`)
    .replace('</head>', `    <link rel="canonical" href="${escape(meta.canonical)}" />\n    <meta name="robots" content="${meta.robots}" />\n  </head>`)
    .replace('<div id="root"></div>', () => `<div id="root"${route === '/404' ? ' data-status="404"' : ''}>${body}</div>`);
  const seoHtml = html.replace('</head>', () => `${social}\n<meta name="build-revision" content="${escape(revision)}" />\n<script id="site-structured-data" type="application/ld+json">${schema}</script>\n</head>`);
  const file = route === '/' ? 'dist/index.html' : `dist${route}.html`;
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, seoHtml);
  if (route === '/404') await writeFile('dist/spa.html', seoHtml);
}
await writeFile('dist/build-info.json', JSON.stringify({ revision, pages: prerenderPaths }, null, 2));

await writeFile('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${prerenderPaths.map(path => `  <url><loc>${siteUrl}${path}</loc></url>`).join('\n')}\n</urlset>\n`);
await writeFile('dist/robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`);
console.log(`Prerendered ${prerenderPaths.length} canonical pages and the legacy project alias.`);
