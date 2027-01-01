<?php
/** Addresses, icons, sections and the CSS that comes from the Site Panel. */
defined('ABSPATH') || exit;

/** The folder WordPress is in: "" for a normal site, "/shop" for example.com/shop. */
function fbt_base() {
    static $base;
    return $base ??= untrailingslashit((string) wp_parse_url(home_url(), PHP_URL_PATH));
}

/** Saved address -> address on this site. Addresses are saved without the domain, so the site can move. */
function fbt_url($url) {
    $url = (string) $url;
    if ($url === '/assets/brand/symbol.svg') $url = '/assets/brand/symbol.webp'; // pages made by version 2.0
    if (preg_match('#^/assets/(photos|video)/#', $url)) return FBT_MEDIA . $url;
    if (strncmp($url, '/assets/', 8) === 0) return FBT_URI . $url;
    return isset($url[0]) && $url[0] === '/' && ($url[1] ?? '') !== '/' ? fbt_base() . $url : $url;
}

/** Address on this site -> address to save. */
function fbt_local($url) {
    foreach ([FBT_URI => '', FBT_MEDIA => '', home_url() => '', site_url() => ''] as $start => $new) {
        if (strncmp($url, $start . '/', strlen($start) + 1) === 0) return $new . substr($url, strlen($start));
    }
    return $url;
}

/** All addresses in a piece of HTML. */
function fbt_urls($html) {
    return preg_replace_callback('/(?<=\s)(href|src|srcset|action)="(\/[^"]*)"/', function ($m) {
        return $m[1] . '="' . ($m[1] === 'srcset' ? implode(', ', array_map('fbt_url', preg_split('/,\s+/', $m[2]))) : fbt_url($m[2])) . '"';
    }, $html);
}

/** The green band above the footer: on unless switched off for everything, the blog or this page. */
function fbt_show_band() {
    if (!fbt_get('band.show')) return false;
    if (is_page() || is_404()) return fbt_page_meta('fbt_band') !== 'no';
    return (bool) fbt_get('blog.band');
}

function fbt_icon($name, $class = '') {
    return '<svg class="icon' . ($class ? " $class" : '') . '" aria-hidden="true"><use href="' . esc_url(FBT_URI . '/assets/icons.svg?v=' . FBT_VERSION . '#' . sanitize_key($name)) . '" /></svg>';
}

function fbt_text($value) {
    return wp_kses(str_replace('{year}', wp_date('Y'), (string) $value), ['strong' => [], 'em' => [], 'b' => [], 'i' => [], 'br' => []]);
}

/** Chat buttons for one place ("bar" or "foot"): name => [label, address]. Nothing without a number or a name. */
function fbt_chat_links($place) {
    $chat = fbt_get('chat');
    if (!$chat[$place]) return [];
    $number = ltrim(preg_replace('/\D/', '', str_replace('(0)', '', $chat['whatsapp'])), '0');
    $name = preg_replace('/\W/', '', preg_replace('~^.*(?:t|telegram)\.me/~i', '', trim($chat['telegram']))); // "@name", "name" or the whole address
    return array_filter([
        'whatsapp' => $number ? ['WhatsApp', "https://wa.me/$number"] : null,
        'telegram' => $name ? ['Telegram', "https://t.me/$name"] : null,
    ]);
}

/** Which icon a social link gets: the chosen one, or the one that goes with its address. */
function fbt_social_name($item) {
    $all = fbt_json('social');
    if (isset($all[$item['icon'] ?? ''])) return $item['icon'];
    $url = strtolower($item['url']);
    $host = preg_replace('/^www\./', '', (string) parse_url($url, PHP_URL_HOST));
    foreach ($all as $name => $brand) foreach ($brand['at'] as $at) {
        if (substr($at, -1) === ':' ? strpos($url, $at) === 0 : ($host === $at || substr($host, -strlen($at) - 1) === ".$at")) return $name;
    }
    return 'link';
}

/** Social links for one place ("bar" or "foot"), each with its name, address and icon. Links without an address are left out. */
function fbt_social_links($place) {
    $links = [];
    foreach ((array) fbt_get('footer.social') as $item) {
        $url = trim($item['url'] ?? '');
        if (!empty($item["no_$place"]) || in_array($url, ['', 'http://', 'https://', 'mailto:', 'tel:'], true)) continue;
        $brand = fbt_json('social')[fbt_social_name($item)];
        $label = trim(wp_strip_all_tags($item['label'] ?? '')) ?: $brand['label'];
        $color = sprintf('background:%s%s', $brand['color'], isset($brand['ink']) ? ";color:{$brand['ink']}" : '');
        $icon = empty($item['image'])
            ? sprintf('<svg viewBox="%s" aria-hidden="true"><path d="%s"/></svg>', $brand['box'], $brand['path'])
            : sprintf('<img src="%s" alt="" width="40" height="40" decoding="async">', esc_url(fbt_url($item['image'])));
        $links[] = ['label' => $label, 'url' => fbt_url($url), 'icon' => $icon, 'style' => empty($item['image']) ? $color : 'background:#fff;color:#16181C', 'away' => (bool) preg_match('~^https?://~i', $url)];
    }
    return $links;
}

/** A fixed word of the theme, or what Site Panel > Words has in its place. The list is content/words.json. $html: for use in HTML. */
function fbt_word($text, $html = false) {
    $own = trim((string) (fbt_get('words')[preg_replace('/[^A-Za-z0-9]+/', '-', $text)] ?? ''));
    return $html ? esc_attr(wp_strip_all_tags($own ?: $text)) : ($own ?: $text);
}

// The scripts get only the words that were changed
add_action('wp_footer', function () {
    $own = array_filter((array) fbt_get('words'), fn($text) => trim((string) $text) !== '');
    $keys = array_map(fn($text) => preg_replace('/[^A-Za-z0-9]+/', '-', $text), array_merge(...array_column(fbt_json('words'), 'scripts')));
    if ($own = array_intersect_key($own, array_flip($keys))) echo '<script type="application/json" id="fbt-words">' . wp_json_encode(array_map('wp_strip_all_tags', $own), JSON_HEX_TAG | JSON_UNESCAPED_UNICODE) . "</script>\n";
}, 1);

// Signed in: the header stands below the black bar of WordPress, not behind it
add_action('wp_head', function () {
    if (is_admin_bar_showing()) echo '<style>[data-part="header"] { top: var(--wp-admin--admin-bar--height, 32px) !important; } #wpadminbar { position: fixed; }</style>' . "\n";
}, 100);

/** Site Panel > Code: own codes, such as Google Analytics. Not in the preview of the panel, so that does not count as a visit. */
foreach (['wp_head' => 'head', 'wp_body_open' => 'body', 'wp_footer' => 'end'] as $place => $key) add_action($place, function () use ($key) {
    $code = trim((string) fbt_get("code.$key"));
    if ($code !== '' && empty($_GET['fbt_preview'])) echo "$code\n";
}, 99);

/** Classes that hide something per device: ['m'] -> " hide-m". */
function fbt_hide($devices) {
    return implode('', array_map(fn($device) => " hide-$device", array_intersect(['d', 't', 'm'], (array) $devices)));
}

/** One section of a page, as saved, with working addresses and the form in place. */
function fbt_section($attributes, $html) {
    $html = preg_replace_callback('/<div[^>]*\sdata-fbt-form="([\w-]*)"[^>]*><\/div>/', fn($m) => fbt_form($m[1]), $html);
    $html = preg_replace_callback('/<div[^>]*\sdata-fbt-sitemap[^>]*><\/div>/', fn() => fbt_sitemap_html(), $html);
    $html = fbt_urls(trim($html));
    $html = str_replace('/assets/icons.svg#', '/assets/icons.svg?v=' . FBT_VERSION . '#', $html);
    return fbt_only_sections() ? $html : "<!--fbt-section-->$html<!--/fbt-section-->";
}

/* ---------- Colors, fonts and sizes from the panel ---------- */

function fbt_number($value) {
    return is_numeric($value) ? (float) $value : null;
}

function fbt_color($value) {
    return is_string($value) && preg_match('/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i', $value) ? $value : '';
}

function fbt_font($value) {
    return trim(preg_replace('/[^\w\s,"\'-]/', '', (string) $value));
}

/** Only what differs from the design: with the start values this is empty. */
function fbt_panel_css($for_editor = false) {
    $s = fbt_settings();
    $root = $css = '';
    foreach ((array) $s['style']['colors'] as $name => $value) {
        if (isset(FBT_COLORS[$name]) && fbt_color($value) && strcasecmp($value, FBT_COLORS[$name][1])) $root .= "--color-$name:$value;";
    }
    if ($s['style']['font_file'] && $s['style']['font_name']) {
        $css .= '@font-face{font-family:"' . preg_replace('/[^\w\s-]/', '', $s['style']['font_name']) . '";font-weight:100 900;font-display:swap;src:url(' . esc_url(fbt_url($s['style']['font_file'])) . ') format("woff2")}';
    }
    if ($font = fbt_font($s['style']['font'])) $root .= "--font-sans:$font;--default-font-family:$font;";
    if ($root) $css .= ":root{{$root}}";
    if ($font) $css .= "body{font-family:$font}";
    if ($font = fbt_font($s['style']['heading_font'])) $css .= "h1,h2,h3,h4{font-family:$font}";

    $px = fn($selector, $rule, $value) => ($n = fbt_number($value)) === null ? '' : $selector . '{' . str_replace('#', $n . 'px', $rule) . '}';
    $set = fn($selector, $rule, $value) => $value ? $selector . '{' . str_replace('#', $value, $rule) . '}' : '';
    $off = fn($selector, $hidden) => $hidden ? $selector . '{display:none!important}' : '';

    foreach (FBT_DEVICES as $device => $media) {
        $y = $s['style']['devices'][$device];
        $rules = '';
        if (($n = fbt_number($y['body'])) !== null) $rules .= ':root{--text-base:' . $n / 16 . 'rem;--text-body:' . $n / 16 . 'rem}';
        if ($n = fbt_number($y['heading'])) {
            if ($n != 100) $rules .= ':root{' . implode('', array_map(fn($key, $size) => "--text-$key:calc($size * " . $n / 100 . ');', array_keys(FBT_HEADINGS), FBT_HEADINGS)) . '}';
        }
        if (($n = fbt_number($y['space'])) !== null && $n != 100) $rules .= ':root{--spacing-section:calc(clamp(3.5rem,6.2vw,6rem) * ' . $n / 100 . ');--spacing-section-large:calc(clamp(4rem,7.5vw,7rem) * ' . $n / 100 . ')}';
        if (!$for_editor) $rules .= fbt_frame_css($s['header']['devices'][$device], $s['footer']['devices'][$device], $device, $px, $set, $off);
        if ($rules) $css .= "@media $media{{$rules}}";
    }
    return $css . fbt_get('code.css'); // own CSS comes last
}

function fbt_frame_css($h, $f, $device, $px, $set, $off) {
    $places = ['left' => 'margin-right:auto', 'center' => 'margin-inline:auto', 'right' => 'margin-left:auto'];
    $wide = $device === 'd';
    return $px('[data-part=logo] [data-symbol]', 'width:#;height:#', $h['icon']) . $px('[data-part=logo]', 'font-size:#', $h['text']) . $px('[data-part=logo] img:not([data-symbol])', 'height:#;width:auto', $h['height'])
        . $px('[data-menu]', 'padding-block:#', $h['pad']) . $px('#menu [data-group]>a', 'font-size:#', $h['menu'])
        . $px($wide ? '#menu' : '#menu [data-group]>a', $wide ? 'gap:#' : 'min-height:calc(1.5em + #)', $h['gap']) . $px('[data-part=button]', 'font-size:#', $h['button'])
        . $set('[data-part=header]', 'background:#', fbt_color($h['bg'])) . $set('[data-part=logo],[data-part=logo] span,#menu [data-group]>:is(a,button),[data-menu]>button', 'color:#', fbt_color($h['color']))
        . ($h['stick'] === 'fixed' ? '[data-part=header]{position:fixed;box-shadow:0 1px 0 #E3E7EE,0 6px 18px #0E1A3A0F}' : ($h['stick'] === 'static' ? '[data-part=header]{position:absolute}' : ''))
        . ($wide && isset($places[$h['place']]) ? '#menu{' . $places[$h['place']] . '}' : '')
        . $off('[data-part=logo] img', $h['hide_icon']) . $off('[data-part=logo]>span', $h['hide_text']) . $off('[data-part=button]', $h['hide_button']) . $off('[data-part=bar-chat]', $h['hide_chat']) . $off('[data-part=bar-social],[data-part=menu-social]', $h['hide_social']) . $off($wide ? '#menu' : '[data-menu]>button', $h['hide_menu'])
        . $px('[data-part=foot-logo] [data-symbol]', 'width:#;height:#', $f['icon']) . $px('[data-part=foot-logo]', 'font-size:#', $f['text']) . $px('[data-part=foot-logo] img:not([data-symbol])', 'height:#;width:auto', $f['height'])
        . $px('[data-part=footer]', 'padding-top:#', $f['top']) . $px('[data-part=footer]', 'padding-bottom:#', $f['bottom'])
        . $px('[data-part=footer],[data-part=footer] summary', 'font-size:#', $f['size'])
        . (fbt_number($f['columns']) ? '[data-footer-links]{grid-template-columns:repeat(' . (int) $f['columns'] . ',minmax(0,1fr))}' : '')
        . $set('[data-part=footer]', 'background:#', fbt_color($f['bg'])) . $set('[data-part=footer],[data-part=footer] :is(a,summary)', 'color:#', fbt_color($f['color']))
        . ($f['align'] === 'center' ? '[data-part=footer]{text-align:center}[data-part=footer] :is(summary,[data-part=foot-line]){justify-content:center}[data-part=foot-brand]{margin-inline:auto}[data-part=footer] li a{padding-left:0}.sl-foot,.sl-foot-row{justify-content:center}' : '')
        . $off('[data-part=foot-logo]', $f['hide_logo']) . $off('[data-part=foot-blurb]', $f['hide_blurb']) . $off('[data-footer-links]', $f['hide_groups']) . $off('[data-part=foot-social]', $f['hide_social']) . $off('[data-part=foot-chat]', $f['hide_chat']) . $off('[data-part=foot-line]', $f['hide_line']);
}
