"""Check the generated portfolio at its actual deployment path. Python 3, no dependencies."""
import json
import re
import sys
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit, unquote

root = Path('dist')
base = sys.argv[1].rstrip('/') + '/'
maps = '{http://www.sitemaps.org/schemas/sitemap/0.9}'
images = '{http://www.google.com/schemas/sitemap-image/1.1}'


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.tags, self.meta, self.ids, self.links, self.alts = {}, {}, set(), [], {}
        self.schema = None
        self.json = False
        self.feed(path.read_text(encoding='utf-8'))

    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        self.tags.setdefault(tag, []).append(d)
        if 'id' in d or 'data-name' in d:
            self.ids.add(d.get('id', d.get('data-name')))
        if tag == 'meta':
            self.meta[d.get('property', d.get('name'))] = d.get('content')
        if tag == 'link' and d['rel'] == 'alternate':
            self.alts[d['hreflang']] = d['href']
        if tag == 'link' and d['rel'] == 'canonical':
            self.canonical = d['href']
        for k in ('href', 'src'):
            if d.get(k):
                self.links.append(d[k])
        if tag == 'img':
            assert 'alt' in d and int(d['width']) > 0 and int(d['height']) > 0, d
        if 'data-pswp-width' in d:
            assert d['data-alt'] and d['data-caption'] and int(d['data-pswp-height']) > 0, d
        self.json = d.get('type') == 'application/ld+json'

    def handle_data(self, text):
        if self.json:
            self.schema = json.loads(text)['@graph'][-1]
            self.json = False


def local(url):
    assert url.startswith(base), url
    path = root / unquote(urlsplit(url[len(base):]).path)
    if path.is_dir():
        path = path / 'index.html'
    assert path.is_file(), (url, path)
    return path


pages = {}
for path in root.rglob('index.html'):
    if path.parent in [root / 'admin', root / 'en']:
        continue
    url = base + path.relative_to(root).as_posix()[:-len('index.html')]
    page = pages[url] = Page(path)
    lang = page.tags['html'][0]['lang']
    assert lang in ['en', 'bg'] and page.alts[lang] == page.canonical == url, url
    assert set(page.alts) == {'en', 'bg', 'x-default'} and page.alts['en'] == page.alts['x-default'], url
    assert len(page.tags['h1']) == len(page.tags['title']) == 1, url
    assert page.meta['og:url'] == page.schema['url'] == url and page.schema['inLanguage'] == lang, url
    assert page.meta['description'] == page.meta['og:description'] and page.meta['description'], url
    assert page.meta['og:image:alt'] and page.meta['og:image'] == page.meta['twitter:image'], url
    local(page.meta['og:image'])
    if '/paintings/' in url:
        assert page.schema['mainEntity']['@type'] == 'VisualArtwork', url
    if '/exhibitions/' in url and not url.endswith('/exhibitions/'):
        assert page.schema['mainEntity']['@type'] in ['ExhibitionEvent', 'CreativeWorkSeries'], url
    if page.schema['@type'] != 'CollectionPage':
        assert page.schema['breadcrumb']['itemListElement'][-1]['item'] == url, url

links = 0
for url, page in pages.items():
    for alt in page.alts.values():
        assert pages[alt].alts == page.alts, url
    for href in page.links:
        target = urljoin(url, href)
        if urlsplit(target).netloc != urlsplit(base).netloc or target.startswith('mailto:'):
            continue
        links += 1
        doc, _, anchor = target.partition('#')
        local(doc)
        if anchor:
            assert unquote(anchor) in pages[doc].ids, target

sitemaps = [s.text for s in ET.parse(root / 'sitemap.xml').iter(maps+'loc')]
assert set(sitemaps) == {base+'en/sitemap.xml', base+'bg/sitemap.xml'}
seen, count = set(), 0
for sitemap in sitemaps:
    for row in ET.parse(local(sitemap)).getroot():
        url = row.findtext(maps+'loc')
        assert url in pages and url not in seen, url
        seen.add(url)
        if '/paintings/' in url:
            image = row.findtext(images+'image/'+images+'loc')
            assert image == pages[url].schema['mainEntity']['image']['contentUrl'], url
            local(image)
            count += 1
assert set(pages) == seen, set(pages) ^ seen
assert base+'sitemap.xml' in (root / 'robots.txt').read_text()
for path in ('404.html', 'bg/404.html', 'admin/index.html'):
    assert 'noindex' in Page(root / path).meta['robots']
for font in re.findall(r'url\((fonts/.*?)\)', (root / 'style.css').read_text()):
    local(base+font)
print(f'Passed {len(pages)} pages, {links} links and assets, {count} image records, both sitemaps and error pages.')
