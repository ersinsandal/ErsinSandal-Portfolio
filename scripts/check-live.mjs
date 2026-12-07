import assert from 'node:assert/strict';
import { prerenderPaths, getPageMetadata, siteUrl } from '../dist-ssr/entry-server.js';

const escape = value => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

async function request(path, options = {}) {
  const response = await fetch(new URL(path, siteUrl), {
    redirect: 'manual', signal: AbortSignal.timeout(20000), ...options,
    headers: { 'Cache-Control': 'no-cache', ...options.headers },
  });
  return { response, html: await response.text() };
}

const { response: infoResponse, html: infoText } = await request('/build-info.json');
assert.equal(infoResponse.status, 200, 'Build manifest unavailable');
const { revision, pages } = JSON.parse(infoText);
assert.match(revision, /^[a-f0-9]{40}$/);
if (process.env.GITHUB_SHA) assert.equal(revision, process.env.GITHUB_SHA, 'Wrong commit deployed');
assert.deepEqual(pages, prerenderPaths, 'Live route list differs from build');
for (let start = 0; start < pages.length; start += 4) {
  await Promise.all(pages.slice(start, start + 4).map(async path => {
    const { response, html } = await request(path);
    assert.equal(response.status, 200, path);
    assert(html.includes(`name="build-revision" content="${revision}"`), `${path}: mixed deployment`);
    const meta = getPageMetadata(path);
    assert(html.includes(`<title>${escape(meta.title)}</title>`), `${path}: title`);
    assert(html.includes(`name="description" content="${escape(meta.description)}"`), `${path}: description`);
    assert(html.includes(`rel="canonical" href="${meta.canonical}"`), `${path}: canonical`);
    assert(html.includes('<main') && html.includes('<h1'), `${path}: missing body`);
    assert(!/opacity:0;transform:/.test(html), `${path}: invisible content`);
    assert(!html.includes('content="noindex'), `${path}: unexpectedly noindex`);
  }));
}
for (const path of ['/', '/projeler/cepheland', '/medya/sertifikalar']) {
  // A GitHub runner cannot impersonate verified Googlebot: hosts may validate
  // crawler IPs. Real crawler access must be checked through Search Console.
  const { response } = await request(`https://www.ersinsandal.com${path}`);
  assert.equal(response.status, 301, `${path}: www not redirected`);
  assert.equal(response.headers.get('location'), `${siteUrl}${path}`);
}
for (const [path, target] of [['/index.html', '/'], ['/projeler/', '/projeler'], ['/projeler/lucklick', '/projeler/luckylick']]) {
  const { response } = await request(path);
  assert.equal(response.status, 301, `${path}: missing canonical redirect`);
  assert.equal(new URL(response.headers.get('location'), siteUrl).pathname, target);
}
const missing = await request('/__verification_missing_page');
assert.equal(missing.response.status, 404, 'Missing URLs must return HTTP 404');
assert(missing.html.includes('Sayfa Bulunamadı') && missing.html.includes('noindex, follow'));
const robots = await request('/robots.txt');
assert.equal(robots.response.status, 200);
assert(robots.html.includes(`Sitemap: ${siteUrl}/sitemap.xml`));
const sitemap = await request('/sitemap.xml');
assert.equal(sitemap.response.status, 200);
assert.equal((sitemap.html.match(/<loc>/g) || []).length, pages.length);
console.log(`Verified live commit ${revision}: ${pages.length} pages, readable HTML, metadata, redirects, 404, robots and sitemap. Real Googlebot access is not tested by this deployment check.`);
