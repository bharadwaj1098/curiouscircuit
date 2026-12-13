import assert from 'node:assert/strict';
import { readFile, readdir, stat } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { parse } from 'ultrahtml';
import { querySelector, querySelectorAll } from 'ultrahtml/selector';
import { markdownToHtml } from 'satteri';
import { researchTypography } from '../src/lib/markdown.mjs';
import { basePath, navigation, site, sitePath } from '../src/site.ts';
import { kindStyles, postKinds } from '../src/lib/kinds.ts';

const output = resolve('dist');
const required = ['index.html', 'research/index.html', 'about/index.html', '404.html', 'rss.xml', 'sitemap-index.xml', 'sitemap-0.xml', 'robots.txt', 'favicon.svg', 'favicon.ico', 'og.svg', 'og.png'];
for (const file of required) assert((await stat(resolve(output, file))).size > 0, `${file} exists`);

async function htmlFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const groups = await Promise.all(entries.map((entry) => {
    const path = resolve(directory, entry.name);
    return entry.isDirectory() ? htmlFiles(path) : extname(path) === '.html' ? [path] : [];
  }));
  return groups.flat();
}

let linksChecked = 0;
for (const path of await htmlFiles(output)) {
  const html = await readFile(path, 'utf8');
  const tree = parse(html);
  assert.equal(querySelectorAll(tree, 'h1').length, 1, `${path}: exactly one h1`);
  assert(querySelector(tree, 'main#main'), `${path}: main landmark`);
  assert(querySelector(tree, 'a.skip-link[href="#main"]'), `${path}: skip link`);
  assert(querySelector(tree, 'meta[name="description"]'), `${path}: description`);
  assert.equal(querySelector(tree, 'meta[property="og:image"]').attributes.content, new URL(site.image, site.url).href, `${path}: social image`);
  assert.equal(querySelector(tree, 'meta[name="twitter:card"]').attributes.content, 'summary_large_image');
  const canonical = querySelector(tree, 'link[rel="canonical"]').attributes.href;
  assert(canonical.startsWith(`${site.url}/`), `${path}: canonical site URL`);
  const navLinks = querySelectorAll(tree, '.site-nav a');
  assert.deepEqual(navLinks.map((node) => node.attributes.href), navigation.map((link) => link.href), `${path}: shared main navigation`);
  const pathname = new URL(canonical).pathname;
  const homePath = sitePath('/');
  const expectedActive = navigation.filter(({ href }) => href === homePath ? pathname === homePath : pathname.startsWith(href)).map(({ href }) => href);
  assert.deepEqual(navLinks.filter((node) => node.attributes['aria-current'] === 'page').map((node) => node.attributes.href), expectedActive, `${path}: correct active navigation`);
  assert(querySelector(tree, '.site-footer nav[aria-label="Footer navigation"]'), `${path}: footer landmark`);
  assert(querySelector(tree, `.site-footer a[href="${sitePath('/rss.xml')}"]`), `${path}: footer RSS subscription`);
  assert(!querySelector(tree, '.site-footer form'), `${path}: no unconnected subscribe form`);
  assert(!html.includes('astro-island'), `${path}: no hydrated components`);
  for (const script of querySelectorAll(tree, 'script')) {
    assert.equal(script.attributes.type, 'application/ld+json', `${path}: no executable client JavaScript`);
    JSON.parse(script.children.map((node) => node.value ?? '').join(''));
  }

  const ids = querySelectorAll(tree, '[id]').map((node) => node.attributes.id);
  assert.equal(new Set(ids).size, ids.length, `${path}: unique IDs`);
  for (const element of querySelectorAll(tree, '[href], [src], [poster]')) {
    const reference = element.attributes.href ?? element.attributes.src ?? element.attributes.poster;
    if (!reference || /^(https?:|mailto:|data:|tel:)/.test(reference)) continue;
    if (reference.startsWith('#')) {
      assert(ids.includes(decodeURIComponent(reference.slice(1))), `${path}: anchor ${reference}`);
    } else if (reference.startsWith('/')) {
      const target = new URL(reference, site.url);
      assert(target.pathname.startsWith(`${basePath}/`), `${path}: link stays under the site base path (${reference})`);
      const localPath = decodeURIComponent(target.pathname.slice(basePath.length));
      const targetPath = resolve(output, `.${localPath}`, localPath.endsWith('/') ? 'index.html' : '');
      assert(targetPath.startsWith(output + '/'), 'Local links stay inside output');
      assert((await stat(targetPath)).isFile(), `${path}: asset or route ${reference}`);
      if (target.hash) {
        const targetTree = parse(await readFile(targetPath, 'utf8'));
        assert(querySelectorAll(targetTree, '[id]').some((node) => node.attributes.id === decodeURIComponent(target.hash.slice(1))), `${path}: target anchor ${reference}`);
      }
    }
    linksChecked++;
  }
}

const postRoute = '/research/parameter-golf/';
const postOutput = resolve(output, `.${postRoute}`, 'index.html');
const articleSource = await readFile('src/content/posts/parameter-golf.mdx', 'utf8').catch((error) => {
  if (error.code !== 'ENOENT') throw error;
  return '';
});
const [, frontmatter] = articleSource.split(/^---[ \t]*$/m);
const published = /^draft:[ \t]+false[ \t]*(?:#.*)?$/m.test(frontmatter ?? '');
if (published) {
  const post = parse(await readFile(postOutput, 'utf8'));
  assert(querySelectorAll(post, '.katex-display').length >= 3, 'Existing equations render with KaTeX');
  assert(querySelectorAll(post, 'math').length >= 3, 'MathML is available to assistive technology');
  assert.equal(querySelectorAll(post, '.katex-error').length, 0, 'No math render errors');
  assert(querySelector(post, 'pre.astro-code span[style]'), 'Code is syntax highlighted');
  assert(querySelector(post, 'nav[aria-label="Table of contents"] a'), 'Long posts have a table of contents');
  assert(querySelector(post, '.research-figure figcaption'), 'MDX slot Figure renders a caption');
  const walkthroughPlayers = querySelectorAll(post, '#figure-1 video[controls]');
  assert.equal(walkthroughPlayers.length, 1, 'Architecture figure has one native video player');
  const [walkthrough] = walkthroughPlayers;
  assert(querySelector(walkthrough, 'source[type="video/mp4"]'), 'Architecture video has an MP4 source');
  assert(walkthrough.attributes.poster, 'Architecture video has a poster');
  assert(querySelector(post, '.table-scroll[tabindex="0"] table'), 'Tables can scroll with keyboard focus');
  assert(querySelector(post, '.article-meta .kind-pill[data-kind="note"]'), 'Article uses the shared kind pill');
  assert(querySelector(parse(await readFile(resolve(output, 'research/index.html'), 'utf8')), '.post-list .kind-pill[data-kind="note"]'), 'Writing index uses the shared kind pill');
} else {
  await assert.rejects(stat(postOutput), { code: 'ENOENT' });
  await assert.rejects(stat(resolve(output, 'figures/parameter-golf')), { code: 'ENOENT' });
}

const home = parse(await readFile(resolve(output, 'index.html'), 'utf8'));
const about = parse(await readFile(resolve(output, 'about/index.html'), 'utf8'));
for (const [path, page] of [['index.html', home], ['about/index.html', about]]) {
  assert(querySelector(page, '.about-copy'), `${path}: about copy`);
  assert(querySelector(page, `a.writing-link[href="${sitePath('/research/')}"]`), `${path}: link to writing`);
}
assert(querySelector(home, `.about-links a[href="${sitePath('/about/')}"]`), 'Homepage links to the full bio');
const contactLinks = querySelectorAll(about, '.contact-links a')
  .map(({ attributes }) => attributes.href.replaceAll('&amp;', '&'));
assert.deepEqual(contactLinks, [`mailto:${site.email}`, site.linkedin, site.googleScholar]);

const feed = await readFile(resolve(output, 'rss.xml'), 'utf8');
const sitemap = await readFile(resolve(output, 'sitemap-0.xml'), 'utf8');
assert(feed.includes(`<link>${site.url}/</link>`), 'RSS channel links to the homepage');
assert(sitemap.includes(`<loc>${site.url}/about/</loc>`), 'Sitemap links to the deployed About page');
assert.equal(feed.includes(`${site.url}${postRoute}`), published, 'RSS includes the article only when published');
assert.equal(sitemap.includes(`${site.url}${postRoute}`), published, 'Sitemap includes the article only when published');
for (const route of ['agenda', 'charter']) {
  await assert.rejects(stat(resolve(output, route, 'index.html')), { code: 'ENOENT' });
  assert(!sitemap.includes(`${site.url}/${route}/`), `Sitemap excludes the removed ${route}`);
}
assert(!sitemap.includes('404'), '404 excluded from sitemap');

// WCAG AA for the actual text tokens and every centralized kind palette.
function luminance(hex) {
  const rgb = hex.slice(1).match(/../g).map((channel) => parseInt(channel, 16) / 255)
    .map((channel) => channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4);
  return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722;
}
function contrast(foreground, background) {
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (values[0] + .05) / (values[1] + .05);
}
const css = await readFile(resolve('src/styles/global.css'), 'utf8');
const lightTokens = css.match(/:root\s*\{([^}]+)\}/)[1];
assert(!/prefers-color-scheme:\s*dark/.test(css), 'Site is light-only');
const tokens = Object.fromEntries([...lightTokens.matchAll(/--([\w-]+):\s*(#[\da-f]{6})/g)].map(([, name, value]) => [name, value]));
for (const foreground of ['ink', 'muted', 'soft-ink', 'accent']) {
  const ratio = contrast(tokens[foreground], tokens.paper);
  assert(ratio >= 4.5, `${foreground} on paper is ${ratio.toFixed(2)}:1 (AA ≥ 4.5:1)`);
}
for (const foreground of ['ink', 'muted', 'accent']) {
  const ratio = contrast(tokens[foreground], tokens.panel);
  assert(ratio >= 4.5, `${foreground} on panel is ${ratio.toFixed(2)}:1 (AA ≥ 4.5:1)`);
}
assert.deepEqual(Object.keys(kindStyles).sort(), [...postKinds].sort(), 'Every schema kind has one style entry');
for (const kind of postKinds) {
  const { color, background } = kindStyles[kind];
  const ratio = contrast(color, background);
  assert(ratio >= 4.5, `${kind} pill is ${ratio.toFixed(2)}:1 (AA ≥ 4.5:1)`);
}
const socialImage = await readFile(resolve(output, 'og.png'));
assert(socialImage.subarray(1, 4).equals(Buffer.from('PNG')), 'Social image is a PNG');
assert.equal(socialImage.readUInt32BE(16), 1200, 'Social image width');
assert.equal(socialImage.readUInt32BE(20), 630, 'Social image height');

// Exercise authoring features absent from the first post without publishing a fake entry.
const sample = 'Inline $x^2$ and a reference.[^test]\n\n$$\ny = x + 1\n$$\n\n[^test]: An authoring check.';
const { html } = await markdownToHtml(sample, { features: { math: true, gfm: true }, hastPlugins: [researchTypography] });
assert(html.includes('class="katex"') && html.includes('katex-display'), 'Inline and display math work');
assert(html.includes('data-footnote-ref') && html.includes('data-footnote-backref'), 'Footnotes have forward and return links');
console.log(`Build checks passed: required outputs, ${linksChecked} internal references, shared navigation and kind pills, AA palette contrast, social image, metadata, no client JavaScript, TOC, math, code, Figure, tables, RSS, and footnotes.`);
