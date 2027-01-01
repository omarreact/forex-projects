<?php
/** Addresses, icons, sections and the CSS that comes from the Site Panel. */
defined('ABSPATH') || exit;

/** The folder WordPress is in: "" for a normal site, "/shop" for example.com/shop. */
function fxb_base() {
    static $base;
    return $base ??= untrailingslashit((string) wp_parse_url(home_url(), PHP_URL_PATH));
}

/** Saved address -> address on this site. Addresses are saved without the domain, so the site can move. */
function fxb_url($url) {
    $url = (string) $url;
    if (preg_match('#^/assets/(photos|video)/#', $url)) return FXB_MEDIA . $url;
    if (strncmp($url, '/assets/', 8) === 0) return FXB_URI . $url;
    return isset($url[0]) && $url[0] === '/' && ($url[1] ?? '') !== '/' ? fxb_base() . $url : $url;
}

/** Address on this site -> address to save. */
function fxb_local($url) {
    foreach ([FXB_URI => '', FXB_MEDIA => '', home_url() => '', site_url() => ''] as $start => $new) {
        if (strncmp($url, $start . '/', strlen($start) + 1) === 0) return $new . substr($url, strlen($start));
    }
    return $url;
}

/** All addresses in a piece of HTML. */
function fxb_urls($html) {
    return preg_replace_callback('/(?<=\s)(href|src|srcset|data-src|action)="(\/[^"]*)"/', function ($m) {
        return $m[1] . '="' . ($m[1] === 'srcset' ? implode(', ', array_map('fxb_url', preg_split('/,\s+/', $m[2]))) : fxb_url($m[2])) . '"';
    }, $html);
}

/** The closing band: under articles and lists. Pages, also the blog page, have their own as a section. */
function fxb_show_band() {
    return fxb_get('band.show') && !is_page() && !is_404() && !(is_home() && !is_paged() && trim((string) get_post_field('post_content', (int) get_option('page_for_posts'))) && fxb_get('blog.sections'));
}

function fxb_icon($name, $class = '') {
    if (!preg_match('/size-|menu-icon/', $class)) $class = trim("size-[1.4em] $class");
    return '<svg class="icon' . ($class ? " $class" : '') . '" aria-hidden="true"><use href="' . esc_url(FXB_URI . '/assets/icons.svg?v=' . FXB_VERSION . '#' . sanitize_key($name)) . '" /></svg>';
}

function fxb_text($value) {
    return wp_kses(str_replace('{year}', wp_date('Y'), (string) $value), ['strong' => [], 'em' => [], 'b' => [], 'i' => [], 'br' => []]);
}

/** The same, and links written as [text](address). */
function fxb_linked($value) {
    return preg_replace_callback('/\[([^\]]+)\]\(([^)\s]+)\)/', fn($m) => '<a href="' . esc_url(fxb_url($m[2])) . '" class="text-cyan underline">' . $m[1] . '</a>', fxb_text($value));
}

/** Chat buttons for one place ("bar" or "foot"): name => [label, address]. Nothing without a number or a name. */
function fxb_chat_links($place) {
    $chat = fxb_get('chat');
    if (!$chat[$place]) return [];
    $number = ltrim(preg_replace('/\D/', '', str_replace('(0)', '', $chat['whatsapp'])), '0');
    $name = preg_replace('/\W/', '', preg_replace('~^.*(?:t|telegram)\.me/~i', '', trim($chat['telegram']))); // "@name", "name" or the whole address
    return array_filter([
        'whatsapp' => $number ? ['WhatsApp', "https://wa.me/$number"] : null,
        'telegram' => $name ? ['Telegram', "https://t.me/$name"] : null,
    ]);
}

/** Which icon a social link gets: the chosen one, or the one that goes with its address. */
function fxb_social_name($item) {
    $all = fxb_json('social');
    if (isset($all[$item['icon'] ?? ''])) return $item['icon'];
    $url = strtolower($item['url']);
    $host = preg_replace('/^www\./', '', (string) parse_url($url, PHP_URL_HOST));
    foreach ($all as $name => $brand) foreach ($brand['at'] as $at) {
        if (substr($at, -1) === ':' ? strpos($url, $at) === 0 : ($host === $at || substr($host, -strlen($at) - 1) === ".$at")) return $name;
    }
    return 'link';
}

/** Social links for one place ("bar" or "foot"), each with its name, address and icon. Links without an address are left out. */
function fxb_social_links($place) {
    $links = [];
    foreach ((array) fxb_get('footer.social') as $item) {
        $url = trim($item['url'] ?? '');
        if (!empty($item["no_$place"]) || in_array($url, ['', 'http://', 'https://', 'mailto:', 'tel:'], true)) continue;
        $brand = fxb_json('social')[fxb_social_name($item)];
        $label = trim(wp_strip_all_tags($item['label'] ?? '')) ?: $brand['label'];
        $color = sprintf('background:%s%s', $brand['color'], isset($brand['ink']) ? ";color:{$brand['ink']}" : '');
        $icon = empty($item['image'])
            ? sprintf('<svg viewBox="%s" aria-hidden="true"><path d="%s"/></svg>', $brand['box'], $brand['path'])
            : sprintf('<img src="%s" alt="" width="40" height="40" decoding="async">', esc_url(fxb_url($item['image'])));
        $links[] = ['label' => $label, 'url' => fxb_url($url), 'icon' => $icon, 'style' => empty($item['image']) ? $color : 'background:#fff;color:#16181C', 'away' => (bool) preg_match('~^https?://~i', $url)];
    }
    return $links;
}

/** A fixed word of the theme, or what Site Panel > Words has in its place. The list is content/words.json. $html: for use in HTML. */
function fxb_word($text, $html = false) {
    $own = trim((string) (fxb_get('words')[preg_replace('/[^A-Za-z0-9]+/', '-', $text)] ?? ''));
    return $html ? esc_attr(wp_strip_all_tags($own ?: $text)) : ($own ?: $text);
}

// The scripts get only the words that were changed
add_action('wp_footer', function () {
    $own = array_filter((array) fxb_get('words'), fn($text) => trim((string) $text) !== '');
    $keys = array_map(fn($text) => preg_replace('/[^A-Za-z0-9]+/', '-', $text), array_merge(...array_column(fxb_json('words'), 'scripts')));
    if ($own = array_intersect_key($own, array_flip($keys))) echo '<script type="application/json" id="fxb-words">' . wp_json_encode(array_map('wp_strip_all_tags', $own), JSON_HEX_TAG | JSON_UNESCAPED_UNICODE) . "</script>\n";
}, 1);

// Signed in: the header stands below the black bar of WordPress, not behind it
add_action('wp_head', function () {
    if (is_admin_bar_showing()) echo '<style>[data-part="header"] { top: calc(var(--wp-admin--admin-bar--height, 32px) - 10px) !important; } #wpadminbar { position: fixed; }</style>' . "\n";
}, 100);

/** Site Panel > Code: own codes, such as Google Analytics. Not in the preview of the panel, so that does not count as a visit. */
foreach (['wp_head' => 'head', 'wp_body_open' => 'body', 'wp_footer' => 'end'] as $place => $key) add_action($place, function () use ($key) {
    $code = trim((string) fxb_get("code.$key"));
    if ($code !== '' && empty($_GET['fxb_preview'])) echo "$code\n";
}, 99);

/** Classes that hide something per device: ['m'] -> " hide-m". */
function fxb_hide($devices) {
    return implode('', array_map(fn($device) => " hide-$device", array_intersect(['d', 't', 'm'], (array) $devices)));
}

/** One section of a page, as saved, with working addresses and the form in place. */
function fxb_section($attributes, $html) {
    $html = preg_replace_callback('/<div[^>]*\sdata-fxb-form="([\w-]*)"[^>]*><\/div>/', fn($m) => fxb_form($m[1]), $html);
    $html = preg_replace_callback('/<div[^>]*\sdata-fxb-sitemap[^>]*><\/div>/', fn() => fxb_sitemap_html(), $html);
    $html = fxb_urls(trim($html));
    if (!fxb_get('speed.slider')) $html = preg_replace('/ data-slides(?=[ >])/', ' data-slides data-hold', $html);
    $html = str_replace('/assets/icons.svg#', '/assets/icons.svg?v=' . FXB_VERSION . '#', $html);
    return fxb_only_sections() ? $html : "<!--fxb-section-->$html<!--/fxb-section-->";
}

/* ---------- Colors, fonts and sizes from the panel ---------- */

function fxb_number($value) {
    return is_numeric($value) ? (float) $value : null;
}

function fxb_color($value) {
    return is_string($value) && preg_match('/^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i', $value) ? $value : '';
}

function fxb_font($value) {
    return trim(preg_replace('/[^\w\s,"\'-]/', '', (string) $value));
}

/** Only what differs from the design: with the start values this is empty. */
function fxb_panel_css($for_editor = false) {
    $s = fxb_settings();
    $root = $css = '';
    foreach ((array) $s['style']['colors'] as $name => $value) {
        if (isset(FXB_COLORS[$name]) && fxb_color($value) && strcasecmp($value, FXB_COLORS[$name][1])) $root .= "--color-$name:$value;";
    }
    if ($s['style']['font_file'] && $s['style']['font_name']) {
        $css .= '@font-face{font-family:"' . preg_replace('/[^\w\s-]/', '', $s['style']['font_name']) . '";font-weight:100 900;font-display:swap;src:url(' . esc_url(fxb_url($s['style']['font_file'])) . ') format("woff2")}';
    }
    if ($font = fxb_font($s['style']['font'])) $root .= "--font-sans:$font;--default-font-family:$font;";
    if ($root) $css .= ":root{{$root}}";
    if ($font) $css .= "body{font-family:$font}";
    if ($font = fxb_font($s['style']['heading_font'])) $css .= ":root{--font-heading:$font}";

    $px = fn($selector, $rule, $value) => ($n = fxb_number($value)) === null ? '' : $selector . '{' . str_replace('#', $n . 'px', $rule) . '}';
    $set = fn($selector, $rule, $value) => $value ? $selector . '{' . str_replace('#', $value, $rule) . '}' : '';
    $off = fn($selector, $hidden) => $hidden ? $selector . '{display:none!important}' : '';

    foreach (FXB_DEVICES as $device => $media) {
        $y = $s['style']['devices'][$device];
        $rules = '';
        if (($n = fxb_number($y['body'])) !== null) $rules .= ':root{' . implode(array_map(fn($name, $size) => "--text-$name:" . round($n / 17.5 * $size, 4) . 'rem;', ['base', 'md', 'body', 'lg', 'lead'], [1, 1.0625, 1.0938, 1.125, 1.1875])) . '}';
        if (($n = fxb_number($y['heading'])) && $n != 100) foreach (fxb_json('headings') as $class => $size) $rules .= fxb_class($class) . ":is(h1,h2,h3,h4){font-size:calc($size * " . $n / 100 . ')}';
        if (($n = fxb_number($y['space'])) !== null && $n != 100) {
            $rules .= ':root{--spacing-section:calc(clamp(3.75rem,6.5vw,6.25rem) * ' . $n / 100 . ');--spacing-section-home:calc(clamp(4rem,8vw,7.5rem) * ' . $n / 100 . ')}';
            foreach (FXB_SPACES as $class => [$what, $size]) $rules .= 'section' . fxb_class($class) . "{{$what}:calc($size * " . $n / 100 . ')}';
        }
        if (!$for_editor) $rules .= fxb_frame_css($s['header']['devices'][$device], $s['footer']['devices'][$device], $device, $px, $set, $off);
        if ($rules) $css .= "@media $media{{$rules}}";
    }
    return $css . fxb_get('code.css'); // own CSS comes last
}

/** The CSS selector of a class of the design: "text-[1.4rem]" -> ".text-\[1\.4rem\]". */
function fxb_class($name) {
    return '.' . preg_replace('/[^\w-]/', '\\\\$0', $name);
}

function fxb_frame_css($h, $f, $device, $px, $set, $off) {
    $places = ['left' => 'margin-right:auto', 'center' => 'margin-inline:auto', 'right' => 'margin-left:auto'];
    $wide = $device === 'd';
    $names = '#menu :is([data-menu-group],[data-menu-item])>:first-child';
    $columns = fxb_number($f['columns']) ? max(1, (int) $f['columns']) : 0;
    return $px('[data-part=logo] [data-symbol]', 'width:#;height:#', $h['icon']) . $px('[data-part=logo] [data-logo-text]', 'font-size:#', $h['text']) . $px('[data-part=logo] img:not([data-symbol])', 'height:#;width:auto', $h['height'])
        . $px('[data-bar]', 'padding-block:#', $h['pad']) . $px($names, 'font-size:#', $h['menu'])
        . $px($wide ? '[data-menu-row]' : $names, $wide ? 'gap:#' : 'min-height:calc(3.6rem + #)', $h['gap']) . $px('[data-part=button] div', 'font-size:#', $h['button'])
        . $set('[data-bar]', 'background:#', fxb_color($h['bg'])) . $set("[data-part=logo] [data-logo-text],$names", 'color:#', fxb_color($h['color']))
        . ($h['stick'] === 'static' ? '[data-part=header]{position:relative;top:0}' : '')
        . ($wide && isset($places[$h['place']]) ? '#menu{' . $places[$h['place']] . '}[data-part=logo]{margin-right:1.5rem}[data-part=button]{margin-left:1.5rem}' : '')
        . $off('[data-part=logo] img', $h['hide_icon']) . $off('[data-part=logo] [data-logo-text]', $h['hide_text']) . $off('[data-part=button],[data-part=menu-button]', $h['hide_button']) . $off('[data-part=bar-chat]', $h['hide_chat']) . $off('[data-part=bar-social],[data-part=menu-social]', $h['hide_social']) . $off($wide ? '#menu' : '[data-burger]', $h['hide_menu'])
        . $px('[data-part=foot-logo] [data-symbol]', 'width:#;height:#', $f['icon']) . $px('[data-part=foot-logo] [data-logo-text]', 'font-size:#', $f['text']) . $px('[data-part=foot-logo] img:not([data-symbol])', 'height:#;width:auto', $f['height'])
        . $px('[data-part=foot-box]', 'padding-top:#', $f['top']) . $px('[data-part=foot-box]', 'padding-bottom:#', $f['bottom'])
        . $px('[data-part=footer]', 'font-size:#', $f['size'])
        . ($columns ? '[data-footer-links]{grid-template-columns:' . ($wide ? "minmax(0,1.9fr) " : '') . "repeat($columns,minmax(0,1fr))}" : '')
        . $set('[data-part=footer]', 'background:#', fxb_color($f['bg'])) . $set('[data-part=footer],[data-part=footer] :is(a,b)', 'color:#', fxb_color($f['color']))
        . ($f['align'] === 'center' ? '[data-part=footer]{text-align:center}[data-foot-group]{align-items:center}[data-part=foot-blurb]{margin-inline:auto}[data-part=foot-social],[data-part=foot-line]{justify-content:center;align-items:center}.sl-foot,.sl-foot-row{justify-content:center}' : '')
        . $off('[data-part=foot-logo]', $f['hide_logo']) . $off('[data-part=foot-blurb]', $f['hide_blurb']) . $off('[data-foot-group]', $f['hide_groups']) . $off('[data-part=foot-social]', $f['hide_social']) . $off('[data-part=foot-chat]', $f['hide_chat']) . $off('[data-part=foot-line]', $f['hide_line']);
}
