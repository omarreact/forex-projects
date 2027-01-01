<?php
/**
 * Grey Label Broker theme.
 *
 *   inc/settings.php  what the Site Panel saves, and its starting values
 *   inc/render.php    addresses, icons, sections, colors and sizes per device
 *   inc/editor.php    the Section block, the library of sections and ready pages
 *   inc/blog.php      what the blog templates share, linked photos, example articles
 *   inc/setup.php     makes the pages when the theme is switched on
 *   inc/forms.php     forms, enquiries and email
 *   inc/seo.php       titles, descriptions and data for search engines
 *   inc/sitemap.php   the page "Sitemap", made from the pages that exist
 *   inc/speed.php     each page gets only the CSS it uses
 *   inc/panel.php     the Site Panel screen and what it talks to
 */
defined('ABSPATH') || exit;

// Changes with every build, so browsers take the new files although the version of the theme stays 1
define('GLB_VERSION', trim(file_get_contents(get_template_directory() . '/content/build.txt')));
define('GLB_DIR', get_template_directory());
define('GLB_URI', get_template_directory_uri());
// Photos, films and drawings are loaded from this address, the theme does not carry them. Another one: Site Panel > Tools
const GLB_ARROWS = ['/images/6aee99597752092d5b0c52e1_icon-arrow-white.svg', '/images/6aee99590c68266761cc4782_icon-arrow-dark.svg']; // on the large buttons
defined('GLB_MEDIA') || define('GLB_MEDIA', (((array) get_option('glb_settings', []))['media'] ?? '') ?: 'https://glbroker.vercel.app');
const GLB_HOME = 'https://glbroker.vercel.app'; // the address in the CSS

foreach (['settings', 'render', 'editor', 'blog', 'setup', 'forms', 'seo', 'sitemap', 'speed', 'panel'] as $file) {
    require GLB_DIR . "/inc/$file.php";
}

add_action('after_setup_theme', function () {
    add_theme_support('title-tag');
    add_theme_support('post-thumbnails');
    add_theme_support('responsive-embeds');
    add_theme_support('align-wide');
    add_theme_support('html5', ['search-form', 'gallery', 'caption', 'style', 'script']);
    add_theme_support('automatic-feed-links');
    remove_theme_support('core-block-patterns');
    load_theme_textdomain('glb', GLB_DIR . '/languages');
});

// New JPG and PNG uploads are stored in smaller WebP sizes
add_filter('image_editor_output_format', fn($formats) => ['image/jpeg' => 'image/webp', 'image/png' => 'image/webp'] + (array) $formats);

// Own fonts can be uploaded in the Site Panel
add_filter('upload_mimes', function ($types) {
    if (current_user_can('edit_theme_options')) $types['woff2'] = 'font/woff2';
    return $types;
});
add_filter('wp_check_filetype_and_ext', function ($data, $file, $name) {
    if (current_user_can('edit_theme_options') && preg_match('/\.woff2$/i', $name) && file_get_contents($file, false, null, 0, 4) === 'wOF2') {
        return ['ext' => 'woff2', 'type' => 'font/woff2', 'proper_filename' => false];
    }
    return $data;
}, 10, 3);
