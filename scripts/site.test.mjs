import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const origin = 'https://aionema.chat';
const pages = { 'zh-CN': '/', en: '/en/' };
const read = file => readFileSync(`dist/${file}`, 'utf8');
const sitemap = read('sitemap-0.xml');

for (const [lang, path] of Object.entries(pages)) {
  const html = read(path.slice(1) + 'index.html');
  const url = origin + path;

  test(`${lang} has its own searchable content and connected translations`, () => {
    assert.ok(html.includes(`<html lang="${lang}"`));
    assert.equal(html.match(/<h1\b/g)?.length, 1);
    const heading = html.match(/<h1\b[^>]*>(.*?)<\/h1>/s)[1].replace(/<[^>]+>|\s/g, '');
    assert.equal(heading, lang === 'zh-CN' ? '恒宇Aionema' : 'Aionema');
    assert.ok(html.includes(`rel="canonical" href="${url}"`));
    assert.ok(html.includes(`property="og:url" content="${url}"`));
    assert.ok(sitemap.includes(`<loc>${url}</loc>`));
    for (const [locale, route] of Object.entries(pages)) {
      assert.ok(html.includes(`hreflang="${locale}" href="${origin + route}"`));
      assert.ok(sitemap.includes(`hreflang="${locale}"`));
    }
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/s)[1])['@graph'];
    const page = graph.find(node => node['@type'] === 'WebPage');
    assert.equal(page.url, url);
    assert.equal(page.inLanguage, lang);
    assert.equal(page.mainEntity['@id'], graph.find(node => node['@type'] === 'SoftwareApplication')['@id']);
    assert.ok(existsSync('dist' + new URL(page.image).pathname), page.image);
  });

  test(`${lang} links to the matching docs homepage and guides`, () => {
    const docs = 'https://docs.aionema.chat' + path;
    const nav = html.match(/<nav\b[^>]*id="navigation"[^>]*>(.*?)<\/nav>/s)[1];
    assert.ok(nav.includes(`href="${docs}"`));
    assert.ok(html.includes(`"softwareHelp":"${docs}"`));
    for (const topic of ['deploy/', 'platforms/', 'plugins/', 'ethos/#live-personality', 'memory/']) {
      assert.ok(html.includes(`href="${docs}${topic}"`), topic);
    }
    assert.doesNotMatch(html, /github\.com\/Aionema\/Aionema\/blob\/main\/docs\//);
  });

  test(`${lang} presents the long-term memory story and its four moments`, () => {
    assert.ok(html.includes('href="#memory"'));
    const section = html.match(/<section\b[^>]*id="memory"[^>]*>(.*?)<\/section>/s)[1];
    assert.match(section, /MemoryRanker/);
    assert.match(section, /MaiBot.+A_Memorix/);
    assert.match(section, /aster-memory\.webp/);
    const tabs = [...section.matchAll(/aria-controls="(memory-[^"]+)"/g)];
    assert.equal(tabs.length, 4);
    for (const [, panel] of tabs) assert.ok(section.includes(`id="${panel}"`));
    assert.match(section, /aria-controls="memory-recall"[^>]*aria-selected="true"/);
  });

  test(`${lang} has working local targets and directs alpha downloads to GitHub`, () => {
    assert.ok(html.includes('Alpha'));
    assert.equal(html.match(/href="https:\/\/github.com\/Aionema\/Aionema\/releases"/g)?.length, 2);
    assert.doesNotMatch(html, /\/releases\/download\/|\.zip\b|\.tar\.gz\b/);
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
    assert.equal(new Set(ids).size, ids.length);
    for (const [, value] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (value.startsWith('#')) assert.ok(ids.includes(value.slice(1)), value);
      if (value.startsWith('/')) assert.ok(existsSync('dist' + value), value);
    }
  });
}

test('robots and sitemap publish only the two canonical homepages', () => {
  assert.ok(read('robots.txt').includes('Sitemap: ' + origin + '/sitemap-index.xml'));
  assert.ok(read('sitemap-index.xml').includes(origin + '/sitemap-0.xml'));
  assert.equal(sitemap.match(/<loc>/g)?.length, 2);
  assert.match(read('404.html'), /name="robots" content="noindex"/);
});
