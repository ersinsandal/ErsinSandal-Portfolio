import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { prerenderPaths, getPageMetadata } from '../dist-ssr/entry-server.js';

const decode = text => text.replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const sitemap = await readFile('dist/sitemap.xml', 'utf8');
const fallback = await readFile('dist/spa.html', 'utf8');
assert(fallback.includes('data-status="404"') && fallback.includes('noindex, follow') && fallback.includes('Sayfa Bulunamadı'), 'Missing real 404 page');
assert.equal(new Set(prerenderPaths).size, prerenderPaths.length, 'Duplicate routes');
assert(!sitemap.includes('/projeler/lucklick<'), 'Alias must not be in sitemap');
for (const route of [...prerenderPaths, '/projeler/lucklick']) {
  const html = await readFile(route === '/' ? 'dist/index.html' : `dist${route}.html`, 'utf8');
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, `${route}: one primary heading`);
  assert(html.includes('<main') && html.includes('<p'), `${route}: full body HTML`);
  assert(!/opacity:0;transform:/.test(html), `${route}: content must not start transparent`);
  const meta = getPageMetadata(route);
  const schema = JSON.parse(html.match(/<script id="site-structured-data" type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  assert.equal(schema['@graph'].find(item => item['@type'] === 'Person').name, 'Ersin Sandal');
  assert.equal(schema['@graph'].find(item => item['@type'] === 'WebSite').url, 'https://ersinsandal.com/');
  assert.equal(schema['@graph'].find(item => ['WebPage', 'ProfilePage'].includes(item['@type'])).url, meta.canonical);
  assert(html.includes(`property="og:url" content="${meta.canonical}"`));
  const imageUrl = html.match(/property="og:image" content="([^"]+)"/)[1];
  await access(`dist${new URL(imageUrl).pathname}`);
  assert.equal(decode(html.match(/<title>(.*?)<\/title>/s)[1]), meta.title, `${route}: title`);
  assert.equal(decode(html.match(/<meta name="description" content="([^"]*)"/)[1]), meta.description, `${route}: description`);
  assert(html.includes(`href="${meta.canonical}"`), `${route}: canonical`);
  for (const match of html.matchAll(/(?:src|href)="(\/static\/[^"?#]+)"/g)) await access(`dist${match[1]}`);
  if (route !== '/projeler/lucklick') assert(sitemap.includes(`<loc>${meta.canonical}</loc>`), `${route}: sitemap`);
}
const experience = decode(await readFile('dist/deneyim.html', 'utf8'));
for (const text of ['Bilgi İşlem Müdürü', 'Alanya Alaaddin Keykubat Üniversitesi', 'ALKÜ E-Sports']) assert(experience.includes(text), `Missing experience tab: ${text}`);
const media = decode(await readFile('dist/medya.html', 'utf8'));
for (const text of ['Medyada Ersin Sandal', 'Öne Çıkan Başarılar', 'Lisans & Sertifikalar', 'Academic Writing']) assert(media.includes(text), `Missing media tab: ${text}`);
for (const [path, text] of [['/deneyim/egitim', 'Alanya Alaaddin Keykubat Üniversitesi'], ['/deneyim/liderlik', 'ALKÜ E-Sports'], ['/medya/basarilar', '36.000+'], ['/medya/sertifikalar', 'Academic Writing']]) {
  const html = decode(await readFile(`dist${path}.html`, 'utf8'));
  const active = html.split('data-static-panels=')[0];
  assert(active.includes(text), `${path}: active content must appear outside hidden panels`);
  assert((path.startsWith('/deneyim/') ? experience : media).includes(`href="${path}"`), `${path}: missing crawlable tab link`);
}
const projects = decode(await readFile('dist/projeler.html', 'utf8'));
assert(projects.includes('Vizyonun Ortak Merkezi') && projects.includes('Topluluk & Organizasyon Yönetimi'), 'Accordion content missing');
const expectedOrder = ['slifersoft', 'navisecret', 'cepheland', 'ate', 'storysepeti', 'sliferjump'];
const links = [...projects.matchAll(/href="\/projeler\/([^"]+)"/g)].map(match => match[1]);
assert.deepEqual(links.slice(0, 6), expectedOrder, 'Project ordering changed');
for (const route of prerenderPaths.filter(path => path.startsWith('/projeler/'))) assert(links.includes(route.split('/').pop()), `Unlinked project: ${route}`);
console.log(`Verified ${prerenderPaths.length} pages, legacy alias, assets, metadata, sitemap, all tabs and project ordering.`);
