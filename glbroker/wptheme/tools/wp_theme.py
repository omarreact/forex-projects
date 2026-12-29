#!/usr/bin/env python3
"""Turn the built site (html/site) into a WordPress block theme. For later use.

    python3 wptheme/tools/wp_theme.py            # theme folder + zip in wptheme/
    python3 wptheme/tools/wp_theme.py --no-zip

Run `npm run build` first. The theme is generated, never hand-edited, so a rebuild always matches the HTML.

Same method as the Fexiva project: every element of every page is one editable block (`greylabel/el`), header and footer are
template parts, per-page <head> data is in inc/seo.json, page scripts in inc/scripts.json, and URLs are placeholders
(@@HOME@@/, @@THEME@@) that become real URLs when the page renders. Activating the theme creates the pages at the same URLs.
"""
import json, os, posixpath, re, shutil, subprocess, sys, zipfile
from bs4 import BeautifulSoup, NavigableString, Tag

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))  # this website's folder
SRC = os.path.join(ROOT, 'wptheme', 'tools', 'theme-src')

SITE = dict(name='GreyLabelBroker', slug='greylabelbroker', domain='greylabelbroker.com', tagline='Grey label forex broker technology', ver='1.1.0')
# Photos and films are not in the theme: they are loaded from the live website (GL_MEDIA in functions.php).
MEDIA = 'https://glbroker.vercel.app'
LINKED = r'brand/(?:photos/|hero-[\w-]+\.(?:mp4|webm|webp))'

INLINE = {'a', 'strong', 'b', 'em', 'i', 'br', 'span', 'code', 'small', 'sup', 'sub', 'mark', 'u'}
VOID = {'img', 'input', 'hr', 'br', 'source'}
RAW = {'svg', 'table', 'select', 'textarea'}
SKIP = {'script', 'style', 'noscript'}
ASSET_DIRS = ('css/', 'js/', 'images/', 'fonts/', 'brand/')
# Root asset paths anywhere in an attribute or raw HTML (menu thumbnails, video sources, posters, inline style urls).
ASSET_RE = re.compile(r'(?<![\w.:/@])/((?:css|js|images|fonts|brand)/[^\s"\',)\]]+)')
def fix_paths(v): return ASSET_RE.sub(lambda m: '@@THEME@@/' + m.group(1), v) if isinstance(v, str) else v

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
    s = re.sub(r'(\b(?:href|src)=")([^"]*)(")', lambda m: m.group(1) + fix_url(m.group(2), d) + m.group(3), s)
    return fix_paths(s)

def attrs_of(el, d):
    a = {}
    for k, v in el.attrs.items():
        if k == 'class': continue
        if isinstance(v, list): v = ' '.join(v)
        if k in ('href', 'src', 'action', 'data-bg'): v = fix_url(v, d)
        elif k in ('srcset', 'imagesrcset'): v = fix_srcset(v, d)
        else: v = fix_paths(v)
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
    if name == 'gl-dyn':   # placeholder for a server-rendered theme block (latest posts on the blog page)
        return '<!-- wp:greylabel/post %s /-->' % enc({'part': el.get('data-part', '')})
    if name in SKIP: return ''
    if name in RAW:
        return '<!-- wp:greylabel/el %s /-->' % enc({'tag': name, 'kind': 'raw', 'html': fix_html(str(el), d)})
    if name in VOID:
        # lxml nests the element after a <source> inside it; those are really siblings
        after = [convert(c, d) for c in el.children if isinstance(c, Tag)]
        return '\n'.join(['<!-- wp:greylabel/el %s /-->' % enc(block(name, 'void', el, d))] + [x for x in after if x])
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

POST_BLOCK = {'p': 'paragraph', 'h2': 'heading', 'h3': 'heading', 'h4': 'heading', 'ul': 'list', 'ol': 'list', 'blockquote': 'quote'}

def post_blocks(ec, d):
    """The sample article as core blocks, so it opens in the normal post editor."""
    out = []
    for c in ec.find_all(True, recursive=False):
        h = fix_html(str(c), d)
        cls = [x for x in c.get('class', []) if not x.startswith('wp-block-')]
        if c.name == 'p':
            a = {'className': ' '.join(cls)} if cls else {}
            out.append('<!-- wp:paragraph %s-->\n%s\n<!-- /wp:paragraph -->' % (enc(a) + ' ' if a else '', h))
        elif c.name in ('h2', 'h3', 'h4'):
            a = {}
            if c.name != 'h2': a['level'] = int(c.name[1])
            out.append('<!-- wp:heading %s-->\n%s\n<!-- /wp:heading -->' % (enc(a) + ' ' if a else '', h))
        elif c.name in ('ul', 'ol'):
            items = ''.join('<!-- wp:list-item -->\n<li>%s</li>\n<!-- /wp:list-item -->' % fix_html(li.decode_contents(), d) for li in c.find_all('li', recursive=False))
            a = {'ordered': True} if c.name == 'ol' else {}
            out.append('<!-- wp:list %s-->\n<%s class="wp-block-list">%s</%s>\n<!-- /wp:list -->' % (enc(a) + ' ' if a else '', c.name, items, c.name))
        elif c.name == 'blockquote':
            inner = ''.join('<!-- wp:paragraph -->\n%s\n<!-- /wp:paragraph -->' % fix_html(str(x), d) for x in c.find_all('p', recursive=False))
            cite = c.find('cite')
            out.append('<!-- wp:quote -->\n<blockquote class="wp-block-quote">%s%s</blockquote>\n<!-- /wp:quote -->' % (inner, fix_html(str(cite), d) if cite else ''))
        elif c.name == 'figure' and 'wp-block-image' in c.get('class', []):
            img = c.find('img'); cap = c.find('figcaption')
            src = fix_url(img['src'], d)
            out.append('<!-- wp:image -->\n<figure class="wp-block-image"><img src="%s" alt="%s"/>%s</figure>\n<!-- /wp:image -->' % (
                src, img.get('alt', '').replace('"', '&quot;'), ('<figcaption class="wp-element-caption">%s</figcaption>' % cap.decode_contents()) if cap else ''))
        elif c.name == 'figure' and 'wp-block-table' in c.get('class', []):
            t = c.find('table')
            for x in t.find_all(string=lambda v: isinstance(v, NavigableString) and not v.strip()): x.extract()
            cap = c.find('figcaption')
            out.append('<!-- wp:table -->\n<figure class="wp-block-table">%s%s</figure>\n<!-- /wp:table -->' % (fix_html(str(t), d),
                       ('<figcaption class="wp-element-caption">%s</figcaption>' % cap.decode_contents()) if cap else ''))
        elif c.name == 'div' and 'wp-block-group' in c.get('class', []):
            inner = '\n\n'.join(post_blocks(c, d))
            out.append('<!-- wp:group %s-->\n<div class="wp-block-group %s">%s</div>\n<!-- /wp:group -->' % (enc({'className': ' '.join(cls)}) + ' ' if cls else '', ' '.join(cls), inner))
        elif c.name == 'div' and 'wp-block-buttons' in c.get('class', []):
            btns = []
            for b in c.find_all('div', class_='wp-block-button'):
                a = b.find('a'); bcls = [x for x in b.get('class', []) if x != 'wp-block-button']
                ba = {'className': ' '.join(bcls)} if bcls else {}
                btns.append('<!-- wp:button %s-->\n<div class="wp-block-button%s"><a class="wp-block-button__link wp-element-button" href="%s">%s</a></div>\n<!-- /wp:button -->' % (
                    enc(ba) + ' ' if ba else '', (' ' + ' '.join(bcls)) if bcls else '', fix_url(a['href'], d), a.decode_contents()))
            out.append('<!-- wp:buttons -->\n<div class="wp-block-buttons">%s</div>\n<!-- /wp:buttons -->' % ''.join(btns))
        else:
            out.append('<!-- wp:html -->\n%s\n<!-- /wp:html -->' % h)
    return out

def post_kit(soup, OUT):
    """Pieces of the sample post page that the PHP post templates reuse (icons, call-to-action box, fallbacks),
    plus the sample article itself, created as a real post on activation. Returns the page's script list."""
    d = 'blog/sample-post'
    m = soup.find('main')
    svg = lambda el: fix_html(str(el.find('svg')), d) if el is not None and el.find('svg') else ''
    shares = {}
    for a in m.select('.ps-side .ps-shares > *'):
        lab = (a.get('aria-label') or '').lower()
        key = 'copy' if a.name == 'button' else lab.replace('share on ', '').strip()
        shares[key] = svg(a)
    auth = m.select_one('.ps-author')
    hdr = m.select_one('.ps-header')
    bg = re.search(r"url\('?([^')]+)'?\)", hdr.get('style', ''))
    cards = [fix_url(i['src'], d) for i in m.select('.ps-card img')]
    kit = {
        'icons': {'more': svg(m.select_one('.ps-rel-head .ps-more')), 'prev': svg(m.select_one('.ps-nav-a.is-prev')), 'next': svg(m.select_one('.ps-nav-a.is-next')),
                  'author_more': svg(auth.select_one('.ps-more')), 'share': shares},
        'cta': fix_html(str(m.select_one('.ps-cta')), d),
        'author_bio': auth.find('p').get_text(' ', strip=True),
        'author_more': {'href': fix_url(auth.select_one('.ps-more')['href'], d), 'text': auth.select_one('.ps-more').get_text(' ', strip=True)},
        'header_bg': fix_url(bg.group(1), d) if bg else '',
        'cards': cards,
        'blog': fix_url('/blog/', d),
        'strings': {'keep': m.select_one('.ps-rel-head h2').get_text(strip=True), 'all': m.select_one('.ps-rel-head .ps-more').get_text(' ', strip=True),
                    'toc': m.select_one('.ps-toc .ps-box-t').get_text(strip=True), 'share': m.select_one('.ps-share-box .ps-box-t').get_text(strip=True),
                    'share_row': m.select_one('.ps-share-row > span').get_text(strip=True), 'written': auth.find('small').get_text(strip=True),
                    'form_note': m.select_one('.ps-form-note').get_text(strip=True)},
    }
    json.dump(kit, open(os.path.join(OUT, 'inc', 'post-kit.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    ec = m.select_one('.entry-content')
    fig = m.select_one('.ps-featured')
    meta = {
        'title': m.find('h1').get_text(' ', strip=True), 'slug': 'sample-post',
        'excerpt': m.select_one('.tpl-h1-note').get_text(' ', strip=True),
        'category': m.select_one('.ps-header .ps-cat').get_text(strip=True),
        'tags': [t.get_text(strip=True) for t in m.select('.ps-tags .ps-tag')],
        'byline': m.select_one('.ps-by b').get_text(strip=True),
        'featured': {'file': fix_url(fig.find('img')['src'], d).replace('@@THEME@@/', ''), 'alt': fig.find('img').get('alt', ''),
                     'caption': fig.find('figcaption').get_text(' ', strip=True) if fig.find('figcaption') else ''},
    }
    json.dump(meta, open(os.path.join(OUT, 'content', 'sample-post.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    open(os.path.join(OUT, 'content', 'sample-post.html'), 'w', encoding='utf-8').write('\n\n'.join(post_blocks(ec, d)))
    return [fix_url(x['src']).replace('@@THEME@@', '') for x in soup.body.find_all('script', src=True)]

def main():
    cfg = SITE; key = cfg['domain']; zipit = '--no-zip' not in sys.argv
    site_dir = ROOT; BUILD = os.path.join(site_dir, 'html', 'site')
    if not os.path.isdir(BUILD): sys.exit('build first: npm run build')
    OUT = os.path.join(site_dir, 'wptheme', 'build', cfg['slug'])
    if os.path.exists(OUT): shutil.rmtree(OUT)
    os.makedirs(os.path.join(OUT, 'content', 'pages'))
    for item in ('style.css', 'theme.json', 'functions.php', 'blocks', 'inc', 'templates'):
        s = os.path.join(SRC, item); dd = os.path.join(OUT, item)
        (shutil.copytree if os.path.isdir(s) else shutil.copy)(s, dd)
    os.makedirs(os.path.join(OUT, 'parts'), exist_ok=True)
    post_src = os.path.join(BUILD, 'blog', 'sample-post', 'index.html')
    has_posts = os.path.exists(post_src)
    shutil.copy(os.path.join(OUT, 'templates', 'index.html'), os.path.join(OUT, 'templates', 'page.html'))
    if has_posts:
        # real blog templates: single post, archives, search, posts index (the design of the sample post page)
        # what the sample post page has around <main> besides header and footer (menu scrim, call-to-action banner)
        pw = [c for c in load(post_src).find('div', class_='page-wrapper').children if isinstance(c, Tag)][1:-1]
        mi = next(i for i, c in enumerate(pw) if c.name == 'main')
        before = '\n'.join(x for x in (convert(c, 'blog/sample-post') for c in pw[:mi]) if x)
        after = '\n'.join(x for x in (convert(c, 'blog/sample-post') for c in pw[mi + 1:]) if x)
        for n in ('single', 'archive', 'search', 'index'):
            t = open(os.path.join(SRC, 'post-templates', n + '.html'), encoding='utf-8').read()
            t = t.replace('<!-- gl:post-before -->', before).replace('<!-- gl:post-after -->', after)
            open(os.path.join(OUT, 'templates', n + '.html'), 'w', encoding='utf-8').write(t)
        shutil.copytree(os.path.join(SRC, 'post-blocks'), os.path.join(OUT, 'blocks', 'post'))
        shutil.copy(os.path.join(SRC, 'post-inc', 'posts.php'), os.path.join(OUT, 'inc', 'posts.php'))
        shutil.copy(os.path.join(SRC, 'post-inc', 'posts.css'), os.path.join(OUT, 'inc', 'posts.css'))
    else:
        for n in ('single', 'archive', 'search', 'home'):
            shutil.copy(os.path.join(OUT, 'templates', 'index.html'), os.path.join(OUT, 'templates', n + '.html'))
    for dname in ('css', 'js', 'images', 'fonts', 'brand'):
        if os.path.isdir(os.path.join(BUILD, dname)): shutil.copytree(os.path.join(BUILD, dname), os.path.join(OUT, dname))
    for fn in ('favicon.ico',):
        if os.path.exists(os.path.join(BUILD, fn)): shutil.copy(os.path.join(BUILD, fn), os.path.join(OUT, fn))
    # stylesheets: root paths become paths relative to the stylesheet, so they work inside the theme folder
    for r, _, fs in os.walk(OUT):
        for fn in fs:
            if fn.endswith('.css') and (os.sep + 'css' in r or os.sep + 'brand' in r):
                p = os.path.join(r, fn); t = open(p, encoding='utf-8').read()
                up = os.path.relpath(OUT, r).replace(os.sep, '/')
                folder = os.path.relpath(r, OUT).replace(os.sep, '/')
                def link(m):   # a photo in a stylesheet: the full address
                    u = m.group(2); path = u.lstrip('/') if u.startswith('/') else posixpath.normpath(posixpath.join(folder, u))
                    return 'url(%s%s/%s' % (m.group(1), MEDIA, path) if re.match(LINKED, path) else m.group(0)
                t2 = re.sub(r'''url\((['"]?)([^'")]+)''', link, t)
                t2 = re.sub(r'url\((["\']?)/((?:css|js|images|fonts|brand)/)', lambda m: 'url(' + m.group(1) + up + '/' + m.group(2), t2)
                if t2 != t: open(p, 'w', encoding='utf-8').write(t2)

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
            if rel in ('stylesheet', 'icon', 'apple-touch-icon', 'preload') or 'icon' in rel:
                out.append(fix_html(str(l), ''))
        return out
    # shared <head> links come from an inner page; the front page adds its own extras (home stylesheet, hero preloads)
    inner_path = next(p for p in paths if p != '/')
    hl = head_links(load(os.path.join(BUILD, inner_path.strip('/'), 'index.html')))
    home_extra = [x for x in head_links(home) if x not in hl]
    inner_soup = load(os.path.join(BUILD, inner_path.strip('/'), 'index.html'))
    head_inline = [str(x) for x in inner_soup.head.find_all(['script', 'style']) if not x.get('src') and x.get('type') != 'application/ld+json']
    open(os.path.join(OUT, 'inc', 'head.html'), 'w', encoding='utf-8').write('\n'.join(hl + head_inline))
    # <html> data attributes (Webflow interactions read data-wf-page / data-wf-site) and <body> classes, per page
    page_attrs = {'site': home.html.get('data-wf-site', ''), 'body': ' '.join(inner_soup.body.get('class', [])), 'pages': {}}
    open(os.path.join(OUT, 'inc', 'head-front.html'), 'w', encoding='utf-8').write('\n'.join(home_extra))
    # inline site script (menu, FAQ) is identical on every page
    body_scripts = [s for s in home.body.find_all('script') if not s.get('src')]
    open(os.path.join(OUT, 'inc', 'site-script.html'), 'w', encoding='utf-8').write('\n'.join(str(s) for s in body_scripts))

    seo, plist, scripts, nblocks, diff_heads = {}, [], {}, 0, 0
    if has_posts:
        scripts['__post__'] = post_kit(load(post_src), OUT)
    for i, path in enumerate(paths):
        d = path.strip('/')
        f = os.path.join(BUILD, d, 'index.html') if d else os.path.join(BUILD, 'index.html')
        soup = load(f)
        if head_links(soup) != (hl + home_extra if path == '/' else hl) and set(head_links(soup)) != set(hl + (home_extra if path == '/' else [])): diff_heads += 1
        w = soup.find('div', class_='page-wrapper')
        if has_posts and path == '/blog/':
            # latest posts go right after the blog page's intro section
            secs = [x for x in w.find('main').find_all('section') if not x.find_parent('section')]
            if secs:
                at = secs[1] if len(secs) > 1 else secs[0]
                at.insert_after(soup.new_tag('gl-dyn', attrs={'data-part': 'latest'}))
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
        page_attrs['pages'][path] = soup.html.get('data-wf-page', '')
        seo[path] = dict(title=h.title.string, description=mk('meta[name=description]', 'content'), keywords='', robots='index,follow', ld=[])
        scripts[path] = [fix_url(s['src']).replace('@@THEME@@', '') for s in soup.body.find_all('script', src=True)]
    # a child page whose parent is missing would get a different URL: report it
    orphans = [p['path'] for p in plist if '/' in p['path'].strip('/') and not p['parent']]
    json.dump(plist, open(os.path.join(OUT, 'content', 'pages.json'), 'w'), indent=1)
    json.dump(seo, open(os.path.join(OUT, 'inc', 'seo.json'), 'w'), ensure_ascii=False, indent=1)
    if has_posts: page_attrs['pages']['__post__'] = load(post_src).html.get('data-wf-page', '')
    json.dump(page_attrs, open(os.path.join(OUT, 'inc', 'page-attrs.json'), 'w'), indent=1)
    json.dump(scripts, open(os.path.join(OUT, 'inc', 'scripts.json'), 'w'), indent=1)

    # placeholders in the copied theme source
    subs = {'__MEDIA__': MEDIA, '__VERSION__': cfg.get('ver', '1.0.0'), '__NAME__': cfg['name'], '__SLUG__': cfg['slug'], '__DOMAIN__': cfg['domain'], '__TAGLINE__': cfg['tagline'],
            '__NPAGES__': str(len(plist)), '__ORIGIN__': 'https://www.' + cfg['domain']}
    for r, _, fs in os.walk(OUT):
        for fn in fs:
            if fn.endswith(('.php', '.css', '.json', '.js', '.txt')) and not fn.startswith('pages') and r.find(os.sep + 'content') < 0 and r.find(os.sep + 'css') < 0 and r.find(os.sep + 'js') < 0:
                p = os.path.join(r, fn); t = open(p, encoding='utf-8').read(); t2 = t
                for k, v in subs.items(): t2 = t2.replace(k, v)
                if t2 != t: open(p, 'w', encoding='utf-8').write(t2)
    open(os.path.join(OUT, 'readme.txt'), 'w', encoding='utf-8').write((
        '=== %(name)s ===\nContributors: pincodeit\nRequires at least: 6.4\nTested up to: 6.7\nRequires PHP: 7.4\nStable tag: %(ver)s\nLicense: GPLv2 or later\n\n'
        'Block theme for %(domain)s. %(n)d pages, every element an editable block.\n\n== Installation ==\n1. Appearance > Themes > Add New > Upload Theme, choose the zip, Install Now, Activate.\n'
        '2. On activation the theme creates the pages at the same URLs as the HTML version, sets Home as the front page and switches permalinks to Post name.\n'
        '3. Appearance > Theme Setup shows the status of every page and can create missing ones or restore the originals.\n'
        '4. WP-CLI: `wp theme activate %(slug)s` then `wp greylabel setup` (add --replace to overwrite existing pages).\n\n'
        + ('== Blog ==\n* Posts use the design of the HTML sample post: header with the featured image, contents, share buttons, author box, previous/next, related posts and comments.\n'
           '* Posts live at /blog/post-name/. Categories and tags at /blog/category/name/ and /blog/tag/name/. The Blog page lists the latest posts.\n'
           '* Theme Setup creates one sample post (Guides). Custom fields gl_byline and gl_bio override the author name and bio on a post.\n\n' if has_posts else '') +
        '== Notes ==\n* Forms are not connected to a mail service; replace the form block with your form plugin.\n* The Webflow template licence must cover this use before the site goes live.\n') % dict(name=cfg['name'], domain=cfg['domain'], n=len(plist), slug=cfg['slug'], ver=cfg.get('ver', '1.0.0')))
    print('%s: theme %s | pages %d | blocks %d | head differences %d | orphans %s' % (key, OUT, len(plist), nblocks, diff_heads, orphans or 'none'))
    # linked media goes out, except the photo that becomes the featured image of the sample article
    keep = json.load(open(os.path.join(OUT, 'content', 'sample-post.json')))['featured']['file'] if has_posts else ''
    for r, _, fs in os.walk(os.path.join(OUT, 'brand')):
        for fn in fs:
            rel = os.path.relpath(os.path.join(r, fn), OUT).replace(os.sep, '/')
            if re.match(LINKED, rel) and rel != keep: os.remove(os.path.join(r, fn))
    subprocess.run(['node', os.path.join(ROOT, 'wptheme', 'tools', 'slim.mjs'), OUT], check=True)
    if zipit:
        zdir = os.path.join(site_dir, 'wptheme'); os.makedirs(zdir, exist_ok=True)
        zp = os.path.join(zdir, cfg['slug'] + '-wordpress-theme.zip')
        if os.path.exists(zp): os.remove(zp)
        with zipfile.ZipFile(zp, 'w', zipfile.ZIP_DEFLATED) as z:
            for r, _, fs in os.walk(OUT):
                for fn in fs:
                    full = os.path.join(r, fn); z.write(full, os.path.join(cfg['slug'], os.path.relpath(full, OUT)))
        print('zip:', zp, round(os.path.getsize(zp) / 1e6, 1), 'MB')

if __name__ == '__main__':
    main()
