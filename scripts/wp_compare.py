#!/usr/bin/env python3
"""Compare every page of a running WordPress (theme active, setup run) against the built HTML site.
    python3 scripts/wp_compare.py <site-slug> [http://127.0.0.1:8080]
"""
import collections, json, os, re, sys, urllib.request
from bs4 import BeautifulSoup
key = sys.argv[1]; BASE = sys.argv[2] if len(sys.argv) > 2 else 'http://127.0.0.1:8080'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE_FOLDERS = json.load(open(os.path.join(ROOT, 'site-folders.json'), encoding='utf-8'))
BUILD = os.path.join(ROOT, SITE_FOLDERS[key], 'html', 'site')
urls = re.findall(r'<loc>https?://[^/]+(/[^<]*)</loc>', open(os.path.join(BUILD, 'sitemap.xml')).read())
norm = lambda s: re.sub(r'\s+', ' ', s).strip()
def wrapper(soup): return soup.find('div', class_='page-wrapper')
def sig(root):
    return sorted((t.name, ' '.join(t.get('class', [])), tuple(sorted(k for k in t.attrs if not (t.name == 'main' and k == 'id') and k not in ('class', 'href', 'src', 'srcset', 'data-bg', 'decoding', 'loading', 'fetchpriority')))) for t in root.find_all(True) if not any(c.startswith('wp-block-') or c == 'entry-content' for c in t.get('class', [])))
def links(root, wp):
    out = []
    for a in root.select('a[href]'):
        h = a['href']
        if wp: h = h.replace(BASE, '')
        out.append(h)
    return out
def imgs(root, wp):
    out = []
    for i in root.select('img[src]'):
        s = i['src']; s = re.sub(r'^.*/wp-content/themes/[^/]+', '', s) if wp else s
        out.append(s)
    return out
bad = 0
for path in urls:
    d = path.strip('/')
    st = BeautifulSoup(open(os.path.join(BUILD, d, 'index.html') if d else os.path.join(BUILD, 'index.html'), encoding='utf-8').read(), 'lxml')
    try: wp = BeautifulSoup(urllib.request.urlopen(BASE + path, timeout=60).read().decode('utf-8'), 'lxml')
    except Exception as e: print('FAIL', path, e); bad += 1; continue
    iss = []
    a, b = wrapper(st), wrapper(wp)
    if not b: iss.append('no .page-wrapper')
    else:
        if norm(a.get_text(' ')) != norm(b.get_text(' ')): iss.append('text differs')
        sa, sb = sig(a), sig(b)
        if sa != sb:
            ca, cb = collections.Counter(sa), collections.Counter(sb)
            iss.append('elements %d vs %d, only static %s, only wp %s' % (len(sa), len(sb), list((ca - cb).items())[:2], list((cb - ca).items())[:2]))
        if links(a, False) != links(b, True): iss.append('link targets differ')
        if imgs(a, False) != imgs(b, True): iss.append('image paths differ')
    if (st.title.string or '') != (wp.title.string or ''): iss.append('title')
    m1 = st.find('meta', attrs={'name': 'description'}); m2 = wp.find('meta', attrs={'name': 'description'})
    if (m1 and m1['content']) != (m2 and m2['content']): iss.append('meta description')
    if len(wp.select('link[rel=canonical]')) != 1: iss.append('canonical count %d' % len(wp.select('link[rel=canonical]')))
    sc = lambda s: [x['src'].split('/')[-1] for x in s.find_all('script', src=True)]
    if sc(st) != sc(wp): iss.append('script list differs')
    if iss: bad += 1; print('DIFF', path, iss)
print(key, '| pages compared:', len(urls), '| pages with differences:', bad)
