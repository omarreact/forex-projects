<?php
/** Speed: a page carries only the CSS rules and the scripts it uses, and nothing WordPress adds that it does not need. */
defined('ABSPATH') || exit;

/** Pages made only of our sections need none of the CSS of the ordinary blocks. */
function glf_only_sections() {
    static $answer = null;
    if ($answer !== null) return $answer;
    // Lists of articles hold no ordinary blocks; the blog page is made of sections as well
    if (!is_page() && !is_home()) return $answer = !is_singular();
    foreach (parse_blocks((string) (get_queried_object()->post_content ?? '')) as $block) {
        if ($block['blockName'] !== 'glf/section' && trim($block['innerHTML']) !== '') return $answer = false;
    }
    return $answer = true;
}

add_action('wp_enqueue_scripts', function () {
    wp_dequeue_style('classic-theme-styles');
    if (glf_only_sections()) foreach (['wp-block-library', 'wp-block-library-theme', 'core-block-supports'] as $style) wp_dequeue_style($style);
}, 100);

// Before WordPress adds them: styles for ordinary blocks, on pages that have none
add_action('template_redirect', function () {
    if (!glf_only_sections()) return;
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

/** Fonts of the design: file => [name, weight, style]. */
const GLF_FONTS = ['inter-400' => ['Inter', 400, 'normal'], 'inter-600' => ['Inter', 600, 'normal'], 'inter-tight' => ['Inter Tight', 400, 'normal'], 'newsreader-italic' => ['Newsreader', 600, 'italic']];

function glf_font_css() {
    $css = 'html{background:#fff}';
    foreach (GLF_FONTS as $file => [$name, $weight, $style]) $css .= "@font-face{font-family:\"$name\";font-weight:$weight;font-style:$style;font-display:swap;src:url(" . esc_url(GLF_URI . "/assets/fonts/$file.woff2") . ') format("woff2")}';
    return $css;
}

add_action('wp_head', function () {
    $own = glf_get('style');
    $first = fn($name) => strpos((string) $own['font'], $name) !== false;
    $files = [];
    foreach (GLF_FONTS as $file => [$name]) if ($name !== 'Inter' || !$own['font'] || $first('Inter')) $files[] = GLF_URI . "/assets/fonts/$file.woff2";
    if ($own['font_file'] && $own['font_name'] && $first($own['font_name'])) array_unshift($files, glf_url($own['font_file']));
    foreach ($files as $file) printf('  <link rel="preload" href="%s" as="font" type="font/woff2" crossorigin>' . "\n", esc_url($file));
    echo "  <!--glf-css-->\n";
}, 7);

/** The scripts this page needs: assets/js/core.js decides in the browser, here the first ones are announced so that they come at once. */
function glf_parts($html) {
    static $parts;
    $parts ??= require GLF_DIR . '/assets/parts.php';
    return array_filter($parts, fn($part) => preg_match('/\s(' . implode('|', $part['attrs']) . ')(?=[\s=>])/', $html));
}
function glf_script_tags($html) {
    $url = fn($name) => esc_url(GLF_URI . "/assets/js/$name.js?v=" . GLF_VERSION);
    $tags = '';
    foreach (array_filter(glf_parts($html), fn($part) => $part['now']) as $name => $part) $tags .= '<link rel="modulepreload" href="' . $url($name) . '">';
    return '<script type="module" src="' . $url('core') . '"></script>' . $tags;
}

/** The CSS rules for the classes in this HTML, in their original order. */
function glf_css_for($html) {
    $css = require GLF_DIR . '/assets/css-pieces.php';
    preg_match_all('/\sclass="([^"]*)"/', $html, $found);
    $used = array_flip(array_merge($css['always'], ...array_values(array_column(glf_parts($html), 'classes')))) + array_flip(preg_split('/\s+/', html_entity_decode(implode(' ', $found[1]), ENT_QUOTES | ENT_HTML5)));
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
        if (strpos($html, '<!--glf-css-->') === false) return $html;
        // The dots beside long pages: only where there are enough headings
        if (strpos($html, 'data-lively') === false && substr_count($html, '<h2') >= 4) $html = str_replace('<main>', '<main data-rail>', $html);
        $scripts = glf_script_tags($html);
        $css = glf_get('speed.inline')
            ? '<style id="glf-css">' . glf_font_css() . glf_css_for($html) . '</style>'
            : '<style>' . glf_font_css() . '</style><link rel="stylesheet" href="' . esc_url(GLF_URI . '/assets/site.css?v=' . GLF_VERSION) . '">';
        $own = glf_panel_css();
        return str_replace('<!--glf-css-->', $scripts . $css . ($own || !empty($_GET['glf_preview']) ? '<style id="glf-own">' . $own . '</style>' : ''), $html);
    });
}, 99);
