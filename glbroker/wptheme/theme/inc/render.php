<?php
/** Addresses, icons, sections and the CSS that comes from the Site Panel. */
defined('ABSPATH') || exit;

/** The folder WordPress is in: "" for a normal site, "/shop" for example.com/shop. */
function glb_base() {
    static $base;
    return $base ??= untrailingslashit((string) wp_parse_url(home_url(), PHP_URL_PATH));
}

/** Saved address -> address on this site. Addresses are saved without the domain, so the site can move. */
function glb_url($url) {
    $url = (string) $url;
    if (preg_match('#^/(brand|images)/#', $url)) return GLB_MEDIA . $url;
    if (strncmp($url, '/assets/', 8) === 0) return GLB_URI . $url;
    return isset($url[0]) && $url[0] === '/' && ($url[1] ?? '') !== '/' ? glb_base() . $url : $url;
}

/** Address on this site -> address to save. */
function glb_local($url) {
    foreach ([GLB_URI => '', GLB_MEDIA => '', home_url() => '', site_url() => ''] as $start => $new) {
        if (strncmp($url, $start . '/', strlen($start) + 1) === 0) return $new . substr($url, strlen($start));
    }
    return $url;
}

/** All addresses in a piece of HTML, also in style="" and in the lists of films and photo sizes. */
function glb_urls($html) {
    $html = preg_replace('#(?<=["\'(,;\s])/(?=(?:brand|images)/)#', GLB_MEDIA . '/', $html);
    return preg_replace_callback('/(?<=\s)(href|src|action)="(\/[^"]*)"/', fn($m) => $m[1] . '="' . glb_url($m[2]) . '"', $html);
}

/** The address of this page, to mark it in the menu. */
function glb_here() {
    static $here;
    return $here ??= is_404() ? '' : (is_home() && !is_front_page() ? glb_base() . '/blog/' : trailingslashit((string) strtok($_SERVER['REQUEST_URI'] ?? '/', '?')));
}

/** The green band above the footer: on unless switched off for everything, the blog or this page. */
function glb_show_band() {
    if (!glb_get('band.show')) return false;
    if (is_page() || is_404()) return glb_page_meta('glb_band') !== 'no';
    return (bool) glb_get('blog.band');
}

function glb_icon($name) {
    $icon = glb_json('icons')[$name] ?? '';
    return $icon ? '<svg viewBox="0 0 24 24" aria-hidden="true">' . $icon . '</svg>' : '';
}

function glb_text($value) {
    return wp_kses(str_replace('{year}', wp_date('Y'), (string) $value), ['strong' => [], 'em' => [], 'b' => [], 'i' => [], 'br' => []]);
}

/** The same, and links written as [text](address). */
function glb_linked($value) {
    return preg_replace_callback('/\[([^\]]+)\]\(([^)\s]+)\)/', fn($m) => '<a href="' . esc_url(glb_url($m[2])) . '">' . $m[1] . '</a>', glb_text($value));
}

/** Chat buttons for one place ("bar" or "foot"): name => [label, address]. Nothing without a number or a name. */
function glb_chat_links($place) {
    $chat = glb_get('chat');
    if (!$chat[$place]) return [];
    $number = ltrim(preg_replace('/\D/', '', str_replace('(0)', '', $chat['whatsapp'])), '0');
    $name = preg_replace('/\W/', '', preg_replace('~^.*(?:t|telegram)\.me/~i', '', trim($chat['telegram']))); // "@name", "name" or the whole address
    return array_filter([
        'whatsapp' => $number ? ['WhatsApp', "https://wa.me/$number"] : null,
        'telegram' => $name ? ['Telegram', "https://t.me/$name"] : null,
    ]);
}

/** Which icon a social link gets: the chosen one, or the one that goes with its address. */
function glb_social_name($item) {
    $all = glb_json('social');
    if (isset($all[$item['icon'] ?? ''])) return $item['icon'];
    $url = strtolower($item['url']);
    $host = preg_replace('/^www\./', '', (string) parse_url($url, PHP_URL_HOST));
    foreach ($all as $name => $brand) foreach ($brand['at'] as $at) {
        if (substr($at, -1) === ':' ? strpos($url, $at) === 0 : ($host === $at || substr($host, -strlen($at) - 1) === ".$at")) return $name;
    }
    return 'link';
}

/** Social links for one place ("bar" or "foot"), each with its name, address and icon. Links without an address are left out. */
function glb_social_links($place) {
    $links = [];
    foreach ((array) glb_get('footer.social') as $item) {
        $url = trim($item['url'] ?? '');
        if (!empty($item["no_$place"]) || in_array($url, ['', 'http://', 'https://', 'mailto:', 'tel:'], true)) continue;
        $brand = glb_json('social')[glb_social_name($item)];
        $label = trim(wp_strip_all_tags($item['label'] ?? '')) ?: $brand['label'];
        $color = sprintf('background:%s%s', $brand['color'], isset($brand['ink']) ? ";color:{$brand['ink']}" : '');
        $icon = empty($item['image'])
            ? sprintf('<svg viewBox="%s" aria-hidden="true"><path d="%s"/></svg>', $brand['box'], $brand['path'])
            : sprintf('<img src="%s" alt="" width="40" height="40" decoding="async">', esc_url(glb_url($item['image'])));
        $links[] = ['label' => $label, 'url' => glb_url($url), 'icon' => $icon, 'style' => empty($item['image']) ? $color : 'background:#fff;color:#16181C', 'away' => (bool) preg_match('~^https?://~i', $url)];
    }
    return $links;
}

/** A fixed word of the theme, or what Site Panel > Words has in its place. The list is content/words.json. $html: for use in HTML. */
function glb_word($text, $html = false) {
    $own = trim((string) (glb_get('words')[preg_replace('/[^A-Za-z0-9]+/', '-', $text)] ?? ''));
    return $html ? esc_attr(wp_strip_all_tags($own ?: $text)) : ($own ?: $text);
}

// The scripts get only the words that were changed
add_action('wp_footer', function () {
    $own = array_filter((array) glb_get('words'), fn($text) => trim((string) $text) !== '');
    $keys = array_map(fn($text) => preg_replace('/[^A-Za-z0-9]+/', '-', $text), array_merge(...array_column(glb_json('words'), 'scripts')));
    if ($own = array_intersect_key($own, array_flip($keys))) echo '<script type="application/json" id="glb-words">' . wp_json_encode(array_map('wp_strip_all_tags', $own), JSON_HEX_TAG | JSON_UNESCAPED_UNICODE) . "</script>\n";
}, 1);

// Signed in: the header stands below the black bar of WordPress, not behind it
add_action('wp_head', function () {
    if (is_admin_bar_showing()) echo '<style>.navbar.tpl-navbar { top: var(--wp-admin--admin-bar--height, 32px) !important; } #wpadminbar { position: fixed; }</style>' . "\n";
}, 100);

/** Site Panel > Code: own codes, such as Google Analytics. Not in the preview of the panel, so that does not count as a visit. */
foreach (['wp_head' => 'head', 'wp_body_open' => 'body', 'wp_footer' => 'end'] as $place => $key) add_action($place, function () use ($key) {
    $code = trim((string) glb_get("code.$key"));
    if ($code !== '' && empty($_GET['glb_preview'])) echo "$code\n";
}, 99);

/** Classes that hide something per device: ['m'] -> " hide-m". */
function glb_hide($devices) {
    return implode('', array_map(fn($device) => " hide-$device", array_intersect(['d', 't', 'm'], (array) $devices)));
}

/** One section of a page, as saved, with working addresses and the form in place. */
function glb_section($attributes, $html) {
    $html = preg_replace_callback('/<div[^>]*\sdata-glb-form="([\w-]*)"[^>]*><\/div>/', fn($m) => glb_form($m[1]), $html);
    $html = preg_replace_callback('/<div[^>]*\sdata-glb-sitemap[^>]*><\/div>/', fn() => glb_sitemap_html(), $html);
    $html = glb_urls(trim($html));
    if (!glb_get('speed.film')) $html = str_replace(' data-src=', ' data-off=', $html);
    if (!glb_get('speed.globe')) $html = str_replace(' data-sources=', ' data-off=', $html);
    // The styles of the home page work inside a box "gh". glb_whole() makes one box of sections that follow each other
    if (preg_match('/^<section class="[^"]*\bgh-/', $html)) $html = '<div class="gh"><!--gh-->' . $html . '<!--/gh--></div>';
    return glb_only_sections() ? $html : "<!--glb-section-->$html<!--/glb-section-->";
}

/** One box around all sections of the home page. */
function glb_whole($html) {
    return str_replace(['<!--gh-->', '<!--/gh-->'], '', preg_replace('#<!--/gh--></div>\s*<div class="gh"><!--gh-->#', '', $html));
}

/* ---------- Colors, fonts and sizes from the panel ---------- */

function glb_number($value) {
    return is_numeric($value) ? (float) $value : null;
}

function glb_color($value) {
    return is_string($value) && preg_match('/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i', $value) ? $value : '';
}

function glb_font($value) {
    return trim(preg_replace('/[^\w\s,"\'-]/', '', (string) $value));
}

/** Only what differs from the design: with the start values this is empty. */
function glb_panel_css($for_editor = false) {
    $s = glb_settings();
    $root = $css = '';
    foreach ((array) $s['style']['colors'] as $name => $value) {
        if (isset(GLB_COLORS[$name]) && glb_color($value) && strcasecmp($value, GLB_COLORS[$name][1])) $root .= "--c-$name:$value;";
    }
    if ($s['style']['font_file'] && $s['style']['font_name']) {
        $css .= '@font-face{font-family:"' . preg_replace('/[^\w\s-]/', '', $s['style']['font_name']) . '";font-weight:100 900;font-display:swap;src:url(' . esc_url(glb_url($s['style']['font_file'])) . ') format("woff2")}';
    }
    if ($font = glb_font($s['style']['font'])) $root .= "--font-text:$font;";
    if ($root) $css .= ":root{{$root}}";
    if ($font = glb_font($s['style']['heading_font'])) $css .= ":root{--font-head:$font}";

    $px = fn($selector, $rule, $value) => ($n = glb_number($value)) === null ? '' : $selector . '{' . str_replace('#', $n . 'px', $rule) . '}';
    $set = fn($selector, $rule, $value) => $value ? $selector . '{' . str_replace('#', $value, $rule) . '}' : '';
    $off = fn($selector, $hidden) => $hidden ? $selector . '{display:none!important}' : '';

    foreach (GLB_DEVICES as $device => $media) {
        $y = $s['style']['devices'][$device];
        $rules = '';
        // The build makes the sizes of the design follow these three
        foreach (['body' => '--ts', 'heading' => '--hs', 'space' => '--ss'] as $what => $name) if (($n = glb_number($y[$what])) !== null && $n != 100) $rules .= ":root{{$name}:" . $n / 100 . '}';
        if (!$for_editor) $rules .= glb_frame_css($s['header']['devices'][$device], $s['footer']['devices'][$device], $device, $px, $set, $off);
        if ($rules) $css .= "@media $media{{$rules}}";
    }
    return $css . glb_get('code.css'); // own CSS comes last
}

function glb_frame_css($h, $f, $device, $px, $set, $off) {
    $places = ['left' => 'margin:0 auto 0 0', 'center' => 'margin:0 auto', 'right' => 'margin:0 0 0 auto'];
    $wide = $device === 'd';
    $names = 'body #menu .mm-trigger';
    $marks = '[data-part=logo] .bf-logo-mark img';
    return $px($marks, 'width:#!important;height:#!important', $h['icon']) . $px('[data-part=logo] .bf-logo-word img', 'height:#!important;width:auto!important', $h['text']) . $px('[data-part=logo] .bl-logo', 'height:#;width:auto', $h['height'])
        . $px('body [data-part=header]', 'padding-block:#!important', $h['pad']) . $px($names, 'font-size:#!important', $h['menu'])
        . $px($wide ? 'body #menu' : $names, $wide ? 'column-gap:#!important' : 'min-height:calc(3rem + #)', $h['gap']) . $px('body [data-part=button]', 'font-size:#!important', $h['button'])
        . $set('body [data-part=header]', 'background:#!important', glb_color($h['bg'])) . $set("$names,#menu .nav-drop-toggle", 'color:#!important', glb_color($h['color']))
        . ($h['stick'] === 'static' ? 'body [data-part=header]{position:relative!important;top:0!important}' : '')
        . ($wide && isset($places[$h['place']]) ? 'body #menu{' . $places[$h['place']] . '!important}' : '')
        . $off('[data-part=logo] :is(.bf-logo-mark,.bl-logo)', $h['hide_icon']) . $off('[data-part=logo] .bf-logo-word', $h['hide_text']) . $off('body [data-part=button]', $h['hide_button']) . $off('[data-part=bar-chat]', $h['hide_chat']) . $off('[data-part=bar-social],[data-part=menu-social]', $h['hide_social']) . $off($wide ? 'body #menu' : '[data-burger]', $h['hide_menu'])
        . $px('[data-part=foot-logo] .bf-logo-mark img', 'width:#!important;height:#!important', $f['icon']) . $px('[data-part=foot-logo] .bf-logo-word img', 'height:#!important;width:auto!important', $f['text']) . $px('[data-part=foot-logo] .bl-logo', 'height:#;width:auto', $f['height'])
        . $px('body [data-part=footer]', 'padding-top:#!important', $f['top']) . $px('body [data-part=footer]', 'padding-bottom:#!important', $f['bottom'])
        . $px('body [data-part=footer] :is(p,a,summary,span)', 'font-size:#!important', $f['size'])
        . (glb_number($f['columns']) ? 'body [data-footer-links]{display:grid;grid-template-columns:repeat(' . max(1, (int) $f['columns']) . ',minmax(0,1fr))!important}' : '')
        . $set('body [data-part=footer]', 'background:#!important', glb_color($f['bg'])) . $set('body [data-part=footer] :is(p,.ft-link,.ft-legal,summary,.ft-end span)', 'color:#!important', glb_color($f['color']))
        . ($f['align'] === 'center' ? '[data-part=footer]{text-align:center}[data-part=foot-brand]{align-items:center;margin-inline:auto}[data-part=foot-buttons],[data-part=foot-line],[data-part=footer] summary{justify-content:center}.sl-foot,.sl-foot-row{justify-content:center}' : '')
        . $off('[data-part=foot-logo]', $f['hide_logo']) . $off('[data-part=foot-blurb]', $f['hide_blurb']) . $off('[data-footer-links]', $f['hide_groups']) . $off('[data-part=foot-buttons]', $f['hide_buttons']) . $off('[data-part=foot-social]', $f['hide_social']) . $off('[data-part=foot-chat]', $f['hide_chat']) . $off('[data-part=foot-line]', $f['hide_line']) . $off('[data-part=foot-word]', $f['hide_word']);
}
