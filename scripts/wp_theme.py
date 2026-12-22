#!/usr/bin/env python3
"""Generate a WordPress block theme from a built site (sites/<site>/build).

    python3 scripts/wp_theme.py <site-slug>            # theme folder + zip in sites/<site>/wordpress-theme/ and downloads/
    python3 scripts/wp_theme.py <site-slug> --no-zip

Run `npm run build:<site>` first. The theme is generated, never hand-edited, so a rebuild always matches the HTML.

Same method as the Fexiva project: every element of every page is one editable block (`greylabel/el`), header and footer are
template parts, per-page <head> data is in inc/seo.json, page scripts in inc/scripts.json, and URLs are placeholders
(@@HOME@@/, @@THEME@@) that become real URLs when the page renders. Activating the theme creates the pages at the same URLs.
"""
import json, os, posixpath, re, shutil, sys, zipfile
from bs4 import BeautifulSoup, NavigableString, Tag

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'scripts', 'wp-theme-src')

SITES = {
    'greylabelbroker-com':       dict(name='GreyLabelBroker',          slug='greylabelbroker',       domain='greylabelbroker.com',       tagline='Grey label forex broker technology'),
    'greylabelforex-org':        dict(name='GreyLabelForexOrg',        slug='greylabelforexorg',     domain='greylabelforex.org',        tagline='Grey label forex technology provider'),
    'forexbrokertech-net':       dict(name='ForexBrokerTech',          slug='forexbrokertech',       domain='forexbrokertech.net',       tagline='Forex brokerage technology'),
    'forexbrokertechnology-com': dict(name='ForexBrokerTechnology',    slug='forexbrokertechnology', domain='forexbrokertechnology.com', tagline='Forex broker technology and company formation'),
}

INLINE = {'a', 'strong', 'b', 'em', 'i', 'br', 'span', 'code', 'small', 'sup', 'sub', 'mark', 'u'}
VOID = {'img', 'input', 'hr', 'br', 'source'}
RAW = {'svg', 'table', 'select', 'textarea'}
SKIP = {'script', 'style', 'noscript'}
ASSET_DIRS = ('css/', 'js/', 'images/', 'fonts/')

def enc(attrs):
    s = json.dumps(attrs, ensure_ascii=False, separators=(',', ':'))
    return (s.replace('--', '\\u002d\\u002d').replace('<', '\\u003c').replace('>', '\\u003e')
             .replace('&', '\\u0026').replace('\\"', '\\u0022'))

def fix_url(u, page_dir=''):
    """Build URLs are root-relative (/about/, /images/x.webp)."""
    if not u or re.match(r'^(https?:|mailto:|tel:|#|data:|javascript:|//)', u):
        return u
    base, _, frag = u.partition('#')
    if not base.startswith('/'):
        base = '/' + posixpath.normpath(posixpath.join(page_dir, base)).lstrip('/')
    rel = base.lstrip('/')
    if rel.startswith(ASSET_DIRS):
        out = '@@THEME@@/' + rel
    else:
        last = rel.rsplit('/', 1)[-1]
        if '.' in last and not rel.endswith('index.html'):
            out = '@@THEME@@/' + rel     # other files (pdf, zip ...) ship inside the theme
        else:
            d = rel[:-len('index.html')] if rel.endswith('index.html') else rel
            d = d.strip('/')
            out = '@@HOME@@/' + (d + '/' if d else '')
    return out + ('#' + frag if frag else '')

def fix_srcset(v, d):
    out = []
    for part in v.split(','):
        bits = part.strip().split()
        if bits:
            bits[0] = fix_url(bits[0], d); out.append(' '.join(bits))
    return ', '.join(out)

def fix_html(s, d):
    s = re.sub(r'(\b(?:srcset|imagesrcset)=")([^"]*)(")', lambda m: m.group(1) + fix_srcset(m.group(2), d) + m.group(3), s)
    s = re.sub(r'(\bdata-bg=")([^"]*)(")', lambda m: m.group(1) + fix_url(m.group(2), d) + m.group(3), s)
    return re.sub(r'(\b(?:href|src)=")([^"]*)(")', lambda m: m.group(1) + fix_url(m.group(2), d) + m.group(3), s)

def attrs_of(el, d):
    a = {}
    for k, v in el.attrs.items():
        if k == 'class': continue
        if isinstance(v, list): v = ' '.join(v)
        if k in ('href', 'src', 'action', 'data-bg'): v = fix_url(v, d)
        elif k in ('srcset', 'imagesrcset'): v = fix_srcset(v, d)
        a[k] = v
    return a

def block(tag, kind, el, d, **extra):
    a = {'tag': tag}
    if kind != 'box': a['kind'] = kind
    cls = ' '.join(el.get('class', [])) if el is not None else ''
    if cls: a['cls'] = cls
    at = attrs_of(el, d) if el is not None else {}
    if at and kind != 'raw': a['attrs'] = at
    a.update(extra)
    return a

def _inline_ok(tag):
    return all(not (isinstance(c, Tag) and c.name not in INLINE) for c in tag.descendants)

def convert(el, d):
    name = el.name
    if name in SKIP: return ''
    if name in RAW:
        return '<!-- wp:greylabel/el %s /-->' % enc({'tag': name, 'kind': 'raw', 'html': fix_html(str(el), d)})
    if name in VOID:
        return '<!-- wp:greylabel/el %s /-->' % enc(block(name, 'void', el, d))
    kids = [c for c in el.children if not (isinstance(c, NavigableString) and not c.strip()) and type(c).__name__ != 'Comment']
    if not kids and name not in ('a', 'button', 'li', 'p', 'td', 'th') and not el.get_text(strip=True):
        return '<!-- wp:greylabel/el %s /-->' % enc({'tag': name, 'kind': 'raw', 'html': fix_html(str(el), d)})
    inline_only = all(isinstance(c, NavigableString) or (isinstance(c, Tag) and c.name in INLINE and _inline_ok(c)) for c in kids)
    if inline_only:
        return '<!-- wp:greylabel/el %s /-->' % enc(block(name, 'text', el, d, content=fix_html(el.decode_contents(), d).strip()))
    inner = []
    for c in kids:
        if isinstance(c, NavigableString):
            t = str(c).strip()
            if t: inner.append('<!-- wp:greylabel/el %s /-->' % enc({'tag': 'span', 'kind': 'raw', 'html': t}))
        else:
            r = convert(c, d)
            if r: inner.append(r)
    return '<!-- wp:greylabel/el %s -->\n%s\n<!-- /wp:greylabel/el -->' % (enc(block(name, 'box', el, d)), '\n'.join(inner))

def load(p): return BeautifulSoup(open(p, encoding='utf-8').read(), 'lxml')

def page_title(soup):
    h1 = soup.find('h1')
    t = h1.get_text(' ', strip=True) if h1 else ''
    return t or (soup.title.string or '').split('|')[0].strip()

def main():
    if len(sys.argv) < 2 or sys.argv[1] not in SITES:
        sys.exit('usage: wp_theme.py <%s> [--no-zip]' % '|'.join(SITES))
    key = sys.argv[1]; cfg = SITES[key]; zipit = '--no-zip' not in sys.argv
    site_dir = os.path.join(ROOT, 'sites', key); BUILD = os.path.join(site_dir, 'build')
    if not os.path.isdir(BUILD): sys.exit('build first: npm run build:' + key)
    OUT = os.path.join(site_dir, 'wordpress-theme', cfg['slug'])
    if os.path.exists(OUT): shutil.rmtree(OUT)
    os.makedirs(os.path.join(OUT, 'content', 'pages'))
    for item in ('style.css', 'theme.json', 'functions.php', 'blocks', 'inc', 'templates'):
        s = os.path.join(SRC, item); dd = os.path.join(OUT, item)
        (shutil.copytree if os.path.isdir(s) else shutil.copy)(s, dd)
    os.makedirs(os.path.join(OUT, 'parts'), exist_ok=True)
    for n in ('page', 'single', 'archive', 'search', 'home'):
        shutil.copy(os.path.join(OUT, 'templates', 'index.html'), os.path.join(OUT, 'templates', n + '.html'))
    for dname in ('css', 'js', 'images', 'fonts'):
        if os.path.isdir(os.path.join(BUILD, dname)): shutil.copytree(os.path.join(BUILD, dname), os.path.join(OUT, dname))

    # page list from the sitemap, in sitemap order
    urls = re.findall(r'<loc>https?://[^/]+(/[^<]*)</loc>', open(os.path.join(BUILD, 'sitemap.xml')).read())
    paths = [u if u.endswith('/') else u + '/' for u in urls]
    pset = set(paths)

    home = load(os.path.join(BUILD, 'index.html'))
    wrapper = home.find('div', class_='page-wrapper')
    kids = [c for c in wrapper.children if isinstance(c, Tag)]
    # every layout puts the shared header first and the shared footer last in .page-wrapper
    header, footer = kids[0], kids[-1]
    assert len(kids) >= 3 and (header.get('role') == 'banner' or header.find(attrs={'role': 'banner'}) is not None), 'expected the header first in .page-wrapper'
    open(os.path.join(OUT, 'parts', 'header.html'), 'w', encoding='utf-8').write(convert(header, ''))
    open(os.path.join(OUT, 'parts', 'footer.html'), 'w', encoding='utf-8').write(convert(footer, ''))

    # <head>: stylesheets and icons, once (checked identical on every page)
    def head_links(soup):
        out = []
        for l in soup.head.find_all('link'):
            rel = ' '.join(l.get('rel', []))
            if rel in ('stylesheet', 'icon', 'apple-touch-icon') or 'icon' in rel:
                out.append(fix_html(str(l), ''))
        return out
    hl = head_links(home)
    open(os.path.join(OUT, 'inc', 'head.html'), 'w', encoding='utf-8').write('\n'.join(x.replace('@@THEME@@', '@@THEME@@') for x in hl))
    # inline site script (menu, FAQ) is identical on every page
    body_scripts = [s for s in home.body.find_all('script') if not s.get('src')]
    open(os.path.join(OUT, 'inc', 'site-script.html'), 'w', encoding='utf-8').write('\n'.join(str(s) for s in body_scripts))

    seo, plist, scripts, nblocks, diff_heads = {}, [], {}, 0, 0
    for i, path in enumerate(paths):
        d = path.strip('/')
        f = os.path.join(BUILD, d, 'index.html') if d else os.path.join(BUILD, 'index.html')
        soup = load(f)
        if head_links(soup) != hl: diff_heads += 1
        w = soup.find('div', class_='page-wrapper')
        content = [c for c in w.children if isinstance(c, Tag)][1:-1]
        body = '\n\n'.join(x for x in (convert(c, d) for c in content) if x)
        nblocks += body.count('<!-- wp:greylabel/el')
        fn = '%02d-%s.html' % (i + 1, d.replace('/', '-') or 'home')
        open(os.path.join(OUT, 'content', 'pages', fn), 'w', encoding='utf-8').write(body)
        parent = ('/' + '/'.join(d.split('/')[:-1]) + '/') if '/' in d else ''
        if parent and parent not in pset: parent = ''
        plist.append(dict(num=i + 1, path=path, title=page_title(soup), slug=(d.split('/')[-1] if d else 'home'), parent=parent, file=fn, order=i + 1))
        h = soup.head
        mk = lambda sel, a: (h.select_one(sel).get(a, '') if h.select_one(sel) else '')
        seo[path] = dict(title=h.title.string, description=mk('meta[name=description]', 'content'), keywords='', robots='index,follow', ld=[])
        scripts[path] = [fix_url(s['src']).replace('@@THEME@@', '') for s in soup.body.find_all('script', src=True)]
    # a child page whose parent is missing would get a different URL: report it
    orphans = [p['path'] for p in plist if '/' in p['path'].strip('/') and not p['parent']]
    json.dump(plist, open(os.path.join(OUT, 'content', 'pages.json'), 'w'), indent=1)
    json.dump(seo, open(os.path.join(OUT, 'inc', 'seo.json'), 'w'), ensure_ascii=False, indent=1)
    json.dump(scripts, open(os.path.join(OUT, 'inc', 'scripts.json'), 'w'), indent=1)

    # placeholders in the copied theme source
    subs = {'__NAME__': cfg['name'], '__SLUG__': cfg['slug'], '__DOMAIN__': cfg['domain'], '__TAGLINE__': cfg['tagline'],
            '__NPAGES__': str(len(plist)), '__ORIGIN__': 'https://www.' + cfg['domain']}
    for r, _, fs in os.walk(OUT):
        for fn in fs:
            if fn.endswith(('.php', '.css', '.json', '.js', '.txt')) and not fn.startswith('pages') and r.find(os.sep + 'content') < 0 and r.find(os.sep + 'css') < 0 and r.find(os.sep + 'js') < 0:
                p = os.path.join(r, fn); t = open(p, encoding='utf-8').read(); t2 = t
                for k, v in subs.items(): t2 = t2.replace(k, v)
                if t2 != t: open(p, 'w', encoding='utf-8').write(t2)
    open(os.path.join(OUT, 'readme.txt'), 'w', encoding='utf-8').write(
        '=== %(name)s ===\nContributors: pincodeit\nRequires at least: 6.4\nTested up to: 6.7\nRequires PHP: 7.4\nStable tag: 1.0.0\nLicense: GPLv2 or later\n\n'
        'Block theme for %(domain)s. %(n)d pages, every element an editable block.\n\n== Installation ==\n1. Appearance > Themes > Add New > Upload Theme, choose the zip, Install Now, Activate.\n'
        '2. On activation the theme creates the pages at the same URLs as the HTML version, sets Home as the front page and switches permalinks to Post name.\n'
        '3. Appearance > Theme Setup shows the status of every page and can create missing ones or restore the originals.\n'
        '4. WP-CLI: `wp theme activate %(slug)s` then `wp greylabel setup` (add --replace to overwrite existing pages).\n\n'
        '== Notes ==\n* Forms are not connected to a mail service; replace the form block with your form plugin.\n* The Webflow template licence must cover this use before the site goes live.\n' % dict(name=cfg['name'], domain=cfg['domain'], n=len(plist), slug=cfg['slug']))
    print('%s: theme %s | pages %d | blocks %d | head differences %d | orphans %s' % (key, OUT, len(plist), nblocks, diff_heads, orphans or 'none'))
    if zipit:
        zdir = os.path.join(ROOT, 'downloads'); os.makedirs(zdir, exist_ok=True)
        zp = os.path.join(zdir, cfg['slug'] + '-wordpress-theme.zip')
        if os.path.exists(zp): os.remove(zp)
        with zipfile.ZipFile(zp, 'w', zipfile.ZIP_DEFLATED) as z:
            for r, _, fs in os.walk(OUT):
                for fn in fs:
                    full = os.path.join(r, fn); z.write(full, os.path.join(cfg['slug'], os.path.relpath(full, OUT)))
        print('zip:', zp, round(os.path.getsize(zp) / 1e6, 1), 'MB')

if __name__ == '__main__':
    main()
