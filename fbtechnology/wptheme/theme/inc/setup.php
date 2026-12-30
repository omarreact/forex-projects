<?php
/** First run: pages, example articles, home page and addresses. Pages that exist are never changed. */
defined('ABSPATH') || exit;

add_action('after_switch_theme', 'fbt_setup');
// Also when this theme replaced an older one in place, which WordPress does not call a switch
add_action('admin_init', function () {
    $new = !get_option('fbt_ready');
    if (($new || !get_option('fbt_demo') || !get_option('fbt_sitemap')) && !wp_doing_ajax() && current_user_can('switch_themes')) {
        fbt_setup();
        if ($new) set_transient('fbt_welcome', 1, HOUR_IN_SECONDS);
    }
});

/** Only one visit at a time may do the setup, or pages would be made twice. */
function fbt_lock() {
    global $wpdb;
    $free = fn() => (bool) $wpdb->query($wpdb->prepare("INSERT IGNORE INTO $wpdb->options (option_name, option_value, autoload) VALUES ('fbt_lock', %s, 'off')", time()));
    if ($free()) return true;
    $since = (int) $wpdb->get_var("SELECT option_value FROM $wpdb->options WHERE option_name = 'fbt_lock'");
    if ($since > time() - 300) return false;
    $wpdb->query("DELETE FROM $wpdb->options WHERE option_name = 'fbt_lock'"); // left by a visit that broke off
    return $free();
}

function fbt_setup() {
    if (!fbt_lock()) return;
    if (function_exists('set_time_limit')) @set_time_limit(300);
    wp_cache_delete('fbt_pages', 'options');
    wp_cache_delete('notoptions', 'options');
    wp_cache_delete('alloptions', 'options');
    $made = (array) get_option('fbt_pages', []);
    foreach (fbt_json('pages') as $page) {
        if (isset($made[$page['key']])) continue; // made before: also when the client deleted it since
        if ($found = get_page_by_path($page['slug'])) {
            // There is a page at this address already. It stays as it is; Site Panel > Tools can replace it.
            $made[$page['key']] = $found->ID;
            if (!get_post_meta($found->ID, 'fbt_key', true)) update_post_meta($found->ID, 'fbt_foreign', 1);
            continue;
        }
        if ($id = fbt_make_page($page)) $made[$page['key']] = $id;
    }
    if (empty($made['blog'])) {
        $blog = get_page_by_path('blog');
        $made['blog'] = $blog ? $blog->ID : wp_insert_post(['post_type' => 'page', 'post_status' => 'publish', 'post_title' => 'Blog', 'post_name' => 'blog']);
    }
    update_option('fbt_pages', $made, false);

    if (!get_option('fbt_ready')) {
        update_option('show_on_front', 'page');
        update_option('page_on_front', $made['home']);
        update_option('page_for_posts', $made['blog']);
        update_option('posts_per_page', 9);
        global $wp_rewrite;
        $wp_rewrite->set_permalink_structure('/%postname%/');
        update_option('fbt_ready', FBT_VERSION);
    }
    if (!get_option('fbt_demo')) { // also once after an update from a version without them
        // The example article of a new WordPress would stand between them. It stays under Posts, as a draft.
        $example = get_page_by_path('hello-world', OBJECT, 'post');
        if ($example && $example->ID === 1 && $example->post_status === 'publish' && $example->post_modified === $example->post_date) wp_update_post(['ID' => 1, 'post_status' => 'draft']);
        // Example articles, only on a website that has none of its own
        if (!(new WP_Query(['post_type' => 'post', 'post_status' => ['publish', 'future', 'private'], 'fields' => 'ids', 'posts_per_page' => 1]))->have_posts()) fbt_demo();
        update_option('fbt_demo', 1);
    }
    if (!get_option('fbt_sitemap')) { // once, also after an update: categories for the page "Sitemap", and that page as a list that makes itself
        foreach (fbt_json('pages') as $page) {
            $id = (int) ($made[$page['key']] ?? 0);
            if (!$id || get_post_status($id) !== 'publish') continue;
            if ($page['group'] && !get_post_meta($id, 'fbt_group', true)) update_post_meta($id, 'fbt_group', $page['group']);
            if ($page['key'] !== 'sitemap' || get_post_meta($id, 'fbt_foreign', true) || strpos(get_post_field('post_content', $id), 'data-fbt-sitemap')) continue;
            fbt_write($id, $page['content']);
            if (!$page['band']) update_post_meta($id, 'fbt_band', 'no');
        }
        // The blog page is not one of the website: it is made above
        if (!empty($made['blog']) && !get_post_meta($made['blog'], 'fbt_group', true)) update_post_meta($made['blog'], 'fbt_group', 'Company');
        // The example page of a new WordPress would be in that list. It stays under Pages, as a draft
        $example = get_page_by_path('sample-page');
        if ($example && $example->ID === 2 && $example->post_status === 'publish' && $example->post_modified === $example->post_date) wp_update_post(['ID' => 2, 'post_status' => 'draft']);
        update_option('fbt_sitemap', 1);
    }
    // Save the rules now and once more on the next visit, when everything is loaded
    flush_rewrite_rules();
    update_option('fbt_flush', 1);
    global $wpdb;
    $wpdb->query("DELETE FROM $wpdb->options WHERE option_name = 'fbt_lock'");
}
add_action('init', function () {
    if (get_option('fbt_flush')) {
        delete_option('fbt_flush');
        flush_rewrite_rules();
    }
}, 99);

function fbt_page_id($key) {
    return (int) (((array) get_option('fbt_pages', []))[$key] ?? 0);
}

function fbt_page_source($key) {
    foreach (fbt_json('pages') as $page) if ($page['key'] === $key) return $page;
    return null;
}

/** Changes only the content of a page. The old one stays in its revisions. */
function fbt_write($id, $content) {
    wp_save_post_revision($id);
    $filtered = has_filter('content_save_pre', 'wp_filter_post_kses');
    if ($filtered) kses_remove_filters();
    wp_update_post(wp_slash(['ID' => $id, 'post_content' => $content]));
    if ($filtered) kses_init_filters();
}

/** Puts one page of the theme in WordPress; with $id it replaces the content of that page (the old one stays in its revisions). */
function fbt_make_page($page, $id = 0) {
    if ($id) wp_save_post_revision($id);
    // The theme brings its own HTML, so WordPress must not strip drawings from it
    $filtered = has_filter('content_save_pre', 'wp_filter_post_kses');
    if ($filtered) kses_remove_filters();
    $id = wp_insert_post(wp_slash([
        'ID' => $id, 'post_type' => 'page', 'post_status' => 'publish', 'post_title' => $page['title'], 'post_name' => $page['slug'],
        'post_content' => $page['content'], 'comment_status' => 'closed', 'ping_status' => 'closed',
        'meta_input' => ['fbt_key' => $page['key'], 'fbt_seo_title' => $page['seo_title'], 'fbt_description' => $page['description'], 'fbt_parent' => $page['parent'], 'fbt_group' => $page['group'], 'fbt_band' => $page['band'] ? '' : 'no', 'fbt_noindex' => $page['noindex']],
    ]));
    if ($filtered) kses_init_filters();
    if ($id) delete_post_meta($id, 'fbt_foreign');
    return $id;
}
