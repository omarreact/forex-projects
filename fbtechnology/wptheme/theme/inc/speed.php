<?php
/** Speed: a page carries only the CSS rules and the scripts it uses, and nothing WordPress adds that it does not need. */
defined('ABSPATH') || exit;

/** Pages made only of our sections need none of the CSS of the ordinary blocks. */
function fbt_only_sections() {
    static $answer = null;
    if ($answer !== null) return $answer;
    if (!is_page() || is_home()) return $answer = is_404();
    foreach (parse_blocks(get_queried_object()->post_content) as $block) {
        if ($block['blockName'] !== 'fbt/section' && trim($block['innerHTML']) !== '') return $answer = false;
    }
    return $answer = true;
}

add_action('wp_enqueue_scripts', function () {
    wp_dequeue_style('classic-theme-styles');
    if (fbt_only_sections()) foreach (['wp-block-library', 'wp-block-library-theme', 'core-block-supports'] as $style) wp_dequeue_style($style);
}, 100);

// Before WordPress adds them: styles for ordinary blocks, on pages that have none
add_action('template_redirect', function () {
    if (!fbt_only_sections()) return;
    remove_action('wp_enqueue_scripts', 'wp_enqueue_global_styles');
    remove_action('wp_footer', 'wp_enqueue_global_styles', 1);
    add_filter('wp_should_output_buffer_template_for_enhancement', '__return_false');
}, 1);

add_action('init', function () {
    remove_action('wp_head', 'print_emoji_detection_script', 7);
    remove_action('wp_print_styles', 'print_emoji_styles');
    remove_action('wp_enqueue_scripts', 'wp_enqueue_emoji_styles');
    remove_action('wp_head', 'wp_generator');
    remove_action('wp_head', 'rsd_link');
    remove_action('wp_head', 'wlwmanifest_link');
    remove_action('wp_head', 'wp_shortlink_wp_head');
    remove_action('wp_head', 'wp_oembed_add_discovery_links');
    remove_action('wp_head', 'wp_print_auto_sizes_css_fix', 1);
    remove_action('wp_enqueue_scripts', 'wp_enqueue_img_auto_sizes_contain_css_fix', 0);
}, 20);

function fbt_font_css() {
    return '@font-face{font-family:"IBM Plex Sans";font-weight:400 600;font-display:swap;src:url(' . esc_url(FBT_URI . '/assets/fonts/ibm-plex-sans.woff2') . ') format("woff2")}';
}

add_action('wp_head', function () {
    $own = fbt_get('style');
    $file = $own['font_file'] && $own['font_name'] && strpos((string) $own['font'], $own['font_name']) !== false ? fbt_url($own['font_file']) : FBT_URI . '/assets/fonts/ibm-plex-sans.woff2';
    if (!$own['font'] || strpos($own['font'], 'IBM Plex Sans') !== false || $own['font_file']) printf('  <link rel="preload" href="%s" as="font" type="font/woff2" crossorigin>' . "\n", esc_url($file));
    echo "  <!--fbt-css-->\n";
}, 7);

/** The scripts this page needs: assets/js/core.js decides in the browser, here the first ones are announced so that they come at once. */
function fbt_parts($html) {
    static $parts;
    $parts ??= require FBT_DIR . '/assets/parts.php';
    return array_filter($parts, fn($part) => preg_match('/\s(' . implode('|', $part['attrs']) . ')(?=[\s=>])/', $html));
}
function fbt_script_tags($html) {
    $url = fn($name) => esc_url(FBT_URI . "/assets/js/$name.js?v=" . FBT_VERSION);
    $tags = '';
    foreach (array_filter(fbt_parts($html), fn($part) => $part['now']) as $name => $part) $tags .= '<link rel="modulepreload" href="' . $url($name) . '">';
    return '<script type="module" src="' . $url('core') . '"></script>' . $tags;
}

/** The CSS rules for the classes in this HTML, in their original order. */
function fbt_css_for($html) {
    $css = require FBT_DIR . '/assets/css-pieces.php';
    preg_match_all('/\sclass="([^"]*)"/', $html, $found);
    $used = array_flip(array_merge($css['always'], ...array_values(array_column(fbt_parts($html), 'classes')))) + array_flip(preg_split('/\s+/', html_entity_decode(implode(' ', $found[1]))));
    $keep = [];
    $named = [];
    $text = '';
    foreach ($css['pieces'] as $i => [$wrapper, $needs, $rule]) {
        if ($needs && (strpos($needs[0], '--') === 0 || strpos($rule, '@keyframes') === 0)) { $named[$i] = $needs[0]; continue; }
        if ($needs && !array_intersect_key(array_flip($needs), $used)) continue;
        $keep[$i] = [$wrapper, $rule];
        $text .= $rule;
    }
    foreach ($named as $i => $name) if (strpos($text, $name) !== false) $keep[$i] = [$css['pieces'][$i][0], $css['pieces'][$i][2]];
    ksort($keep);
    $out = $open = '';
    foreach ($keep as [$wrapper, $rule]) {
        if ($wrapper !== $open) {
            $out .= str_repeat('}', substr_count($open, '{')) . $wrapper;
            $open = $wrapper;
        }
        $out .= $rule;
    }
    return $out . str_repeat('}', substr_count($open, '{'));
}

add_action('template_redirect', function () {
    if (is_feed() || is_embed()) return;
    ob_start(function ($html) {
        if (strpos($html, '<!--fbt-css-->') === false) return $html;
        $scripts = fbt_script_tags($html);
        $css = fbt_get('speed.inline')
            ? '<style id="fbt-css">' . fbt_font_css() . fbt_css_for($html) . '</style>'
            : '<style>' . fbt_font_css() . '</style><link rel="stylesheet" href="' . esc_url(FBT_URI . '/assets/site.css?v=' . FBT_VERSION) . '">';
        $own = fbt_panel_css();
        return str_replace('<!--fbt-css-->', $scripts . $css . ($own || !empty($_GET['fbt_preview']) ? '<style id="fbt-own">' . $own . '</style>' : ''), $html);
    });
}, 99);
