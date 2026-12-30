<?php
/** The editor: one block, "Section", that holds a section of the design. Its text, photos and items are changed in place. */
defined('ABSPATH') || exit;

add_action('init', function () {
    register_block_type('fxb/section', [
        'api_version' => 3, 'title' => 'Section', 'category' => 'fxb-text', 'render_callback' => 'fxb_section',
        'attributes' => ['html' => ['type' => 'string', 'source' => 'raw']],
        'supports' => ['html' => true, 'className' => false, 'customClassName' => false, 'anchor' => false],
    ]);
    if (!is_admin() && !wp_is_serving_rest_request()) return;
    $library = fxb_json('library');
    foreach (['fxb-top' => 'Site: top of the page', 'fxb-text' => 'Site: text and photos', 'fxb-cards' => 'Site: cards and features', 'fxb-data' => 'Site: steps, tables, figures', 'fxb-action' => 'Site: next step and forms', 'fxb-pages' => 'Site: whole pages'] as $slug => $label) register_block_pattern_category($slug, ['label' => $label]);
    foreach ($library['layouts'] as $page) {
        register_block_pattern("fxb/page-{$page['slug']}", ['title' => $page['title'], 'description' => $page['about'], 'categories' => ['fxb-pages'], 'blockTypes' => ['core/post-content'], 'postTypes' => ['page'], 'viewportWidth' => 1280, 'content' => $page['content']]);
    }
});

/**
 * Pages and articles always open in this editor. A plugin that brings another one (Classic Editor, Elementor and such)
 * would show the sections as bare HTML or save over them, so it cannot take pages and articles over.
 */
foreach (['use_block_editor_for_post', 'use_block_editor_for_post_type'] as $filter) add_filter($filter, function ($use, $post) {
    return in_array($post instanceof WP_Post ? $post->post_type : $post, ['page', 'post'], true) ? true : $use;
}, PHP_INT_MAX, 2);
add_filter('replace_editor', fn($replace, $post) => in_array($post->post_type, ['page', 'post'], true) ? false : $replace, PHP_INT_MAX, 2);
add_action('init', function () {
    foreach (['page', 'post'] as $type) remove_post_type_support($type, 'elementor');
}, PHP_INT_MAX);

add_filter('block_categories_all', fn($all) => array_merge([
    ['slug' => 'fxb-top', 'title' => 'Site: top of the page'], ['slug' => 'fxb-text', 'title' => 'Site: text and photos'], ['slug' => 'fxb-cards', 'title' => 'Site: cards and features'],
    ['slug' => 'fxb-data', 'title' => 'Site: steps, tables, figures'], ['slug' => 'fxb-action', 'title' => 'Site: next step and forms'],
], $all));

add_action('enqueue_block_editor_assets', function () {
    if (get_current_screen()->base !== 'post') return;
    $need = ['wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components', 'wp-data', 'wp-editor', 'wp-plugins', 'wp-api-fetch', 'wp-core-data', 'wp-keycodes'];
    wp_enqueue_script('fxb-section', FXB_URI . '/editor/section.js', $need, fxb_stamp('editor/section.js'), true);
    wp_enqueue_style('fxb-ui', FXB_URI . '/editor/ui.css', [], fxb_stamp('editor/ui.css'));
    wp_enqueue_script('fxb-page', FXB_URI . '/editor/page.js', $need, fxb_stamp('editor/page.js'), true);
    $library = fxb_json('library')['sections'];
    $forms = [];
    foreach (fxb_get('forms.list') as $form) $forms[$form['id']] = ['name' => $form['name'], 'html' => fxb_form($form['id'])];
    wp_add_inline_script('fxb-section', 'window.FXB=' . wp_json_encode([
        'theme' => FXB_URI, 'media' => FXB_MEDIA, 'base' => fxb_base(), 'home' => home_url(), 'version' => FXB_VERSION, 'icons' => fxb_json('icons'), 'library' => $library, 'forms' => $forms, 'sitemap' => fxb_sitemap_html(), 'groups' => array_values(array_unique(array_merge(fxb_json('sitemap'), array_map('strval', array_keys(fxb_sitemap()))))),
        'panel' => admin_url('admin.php?page=fxb-panel'), 'isBlog' => (int) get_option('page_for_posts') === (int) get_the_ID(),
    ]) . ';', 'before');
});

function fxb_stamp($file) {
    return FXB_VERSION . '.' . filemtime(FXB_DIR . "/$file");
}

/** The design inside the editor. Added to the editor's own frame only, so the dashboard around it is not touched. */
add_filter('block_editor_settings_all', function ($settings) {
    $settings['defaultEditorStyles'] = [];
    $styles = '<style>' . fxb_font_css() . '</style>';
    foreach (['assets/site.css', 'editor/canvas.css'] as $file) $styles .= '<link rel="stylesheet" href="' . esc_url(FXB_URI . "/$file?v=" . fxb_stamp($file)) . '">';
    $settings['__unstableResolvedAssets']['styles'] = ($settings['__unstableResolvedAssets']['styles'] ?? '') . $styles . '<style>' . fxb_panel_css(true) . '</style>';
    return $settings;
}, 99);

/** Drawings, icons and buttons of the design stay when someone saves who may not save free HTML. */
add_filter('wp_kses_allowed_html', function ($tags, $context) {
    if ($context !== 'post') return $tags;
    $any = ['class' => true, 'style' => true, 'id' => true, 'data-*' => true, 'role' => true, 'tabindex' => true, 'hidden' => true]
        // WordPress knows "data-*" but no "aria-*"
        + array_fill_keys(array_map(fn($name) => "aria-$name", ['hidden', 'label', 'labelledby', 'describedby', 'expanded', 'controls', 'selected', 'pressed', 'current', 'live', 'atomic', 'invalid', 'roledescription', 'orientation', 'valuetext', 'disabled']), true);
    $draw = $any + array_fill_keys(['viewbox', 'preserveaspectratio', 'd', 'x', 'y', 'cx', 'cy', 'r', 'rx', 'ry', 'x1', 'y1', 'x2', 'y2', 'width', 'height', 'points', 'transform', 'vector-effect', 'pathlength', 'fill', 'stroke', 'stroke-width', 'stroke-linejoin', 'stroke-linecap', 'fill-rule', 'clip-rule', 'href', 'xmlns'], true);
    foreach (['svg', 'g', 'path', 'rect', 'circle', 'line', 'polyline', 'polygon', 'ellipse', 'text', 'use'] as $tag) $tags[$tag] = $draw;
    $tags['picture'] = $any;
    $tags['source'] = $any + ['media' => true, 'srcset' => true, 'sizes' => true, 'type' => true, 'width' => true, 'height' => true];
    $tags['button'] = $any + ['type' => true, 'disabled' => true];
    $tags['input'] = $any + ['type' => true, 'min' => true, 'max' => true, 'step' => true, 'value' => true, 'name' => true, 'placeholder' => true, 'autocomplete' => true, 'required' => true, 'checked' => true];
    $tags['video'] = $any + ['autoplay' => true, 'muted' => true, 'loop' => true, 'playsinline' => true, 'preload' => true, 'disablepictureinpicture' => true, 'disableremoteplayback' => true, 'poster' => true, 'src' => true, 'width' => true, 'height' => true, 'controls' => true];
    $tags['canvas'] = $any + ['width' => true, 'height' => true];
    $tags['fieldset'] = $tags['legend'] = $tags['u'] = $tags['em'] = $tags['i'] = $tags['small'] = $any;
    $tags['label'] = $any + ['for' => true];
    $tags['form'] = $any + ['action' => true, 'method' => true];
    $tags['output'] = $any + ['for' => true];
    foreach (['img', 'details', 'summary', 'section', 'ol', 'ul', 'li', 'a', 'div', 'span', 'p', 'b', 'nav', 'figure', 'table', 'h1', 'h2', 'h3', 'h4'] as $tag) $tags[$tag] = ($tags[$tag] ?? []) + $any;
    $tags['img'] += ['fetchpriority' => true, 'srcset' => true, 'sizes' => true, 'decoding' => true, 'loading' => true];
    return $tags;
}, 10, 2);

/** Pages show their text exactly as typed. Articles keep the usual WordPress touches. */
add_action('template_redirect', function () {
    if (!is_page() && !is_404() && !is_home()) return;
    foreach (['wptexturize', 'convert_smilies', 'wp_filter_content_tags'] as $filter) foreach ([10, 12, 20] as $when) remove_filter('the_content', $filter, $when);
});

/** The content of a page. Ordinary blocks between the sections get the width and text style of the site. */
function fxb_content($content = null) {
    $html = apply_filters('the_content', $content ?? get_the_content());
    if (fxb_only_sections()) {
        echo $html;
        return;
    }
    foreach (preg_split('/(?=<!--fxb-section-->)|(?<=<!--\/fxb-section-->)/', $html) as $part) {
        if (strpos($part, '<!--fxb-section-->') === 0) echo str_replace(['<!--fxb-section-->', '<!--/fxb-section-->'], '', $part);
        elseif (trim($part) !== '') echo '<div class="prose page-prose">' . $part . '</div>';
    }
}
