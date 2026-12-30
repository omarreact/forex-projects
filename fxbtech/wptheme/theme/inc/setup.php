<?php
/** First run: pages, articles, home page and addresses. Pages that exist are never changed. */
defined('ABSPATH') || exit;

add_action('after_switch_theme', 'fxb_setup');
// Also when this theme replaced an older one in place, which WordPress does not call a switch
add_action('admin_init', function () {
    $new = !get_option('fxb_ready');
    if (($new || !get_option('fxb_demo') || !get_option('fxb_sitemap')) && !wp_doing_ajax() && current_user_can('switch_themes')) {
        fxb_setup();
        if ($new) set_transient('fxb_welcome', 1, HOUR_IN_SECONDS);
    }
});

/** Only one visit at a time may do the setup, or pages would be made twice. */
function fxb_lock() {
    global $wpdb;
    $free = fn() => (bool) $wpdb->query($wpdb->prepare("INSERT IGNORE INTO $wpdb->options (option_name, option_value, autoload) VALUES ('fxb_lock', %s, 'off')", time()));
    if ($free()) return true;
    $since = (int) $wpdb->get_var("SELECT option_value FROM $wpdb->options WHERE option_name = 'fxb_lock'");
    if ($since > time() - 300) return false;
    $wpdb->query("DELETE FROM $wpdb->options WHERE option_name = 'fxb_lock'"); // left by a visit that broke off
    return $free();
}

function fxb_setup() {
    if (!fxb_lock()) return;
    if (function_exists('set_time_limit')) @set_time_limit(300);
    wp_cache_delete('fxb_pages', 'options');
    wp_cache_delete('notoptions', 'options');
    wp_cache_delete('alloptions', 'options');
    $made = (array) get_option('fxb_pages', []);
    foreach (fxb_json('pages') as $page) {
        if (isset($made[$page['key']])) continue; // made before: also when the client deleted it since
        $found = get_page_by_path($page['slug']);
        // The empty privacy page of a new WordPress makes way for the one of the design
        if ($found && $found->post_status === 'draft' && $found->ID === (int) get_option('wp_page_for_privacy_policy') && $found->post_modified === $found->post_date) {
            $made[$page['key']] = fxb_make_page($page, $found->ID);
            continue;
        }
        // Pages of version 1 hold blocks that only that version could show: they get their new sections, the old text stays in their revisions
        if ($found && strpos($found->post_content, '<!-- wp:greylabel/') !== false) {
            $made[$page['key']] = fxb_make_page($page, $found->ID);
            continue;
        }
        if ($found) {
            // There is a page at this address already. It stays as it is; Site Panel > Tools can replace it.
            $made[$page['key']] = $found->ID;
            if (!get_post_meta($found->ID, 'fxb_key', true)) update_post_meta($found->ID, 'fxb_foreign', 1);
            continue;
        }
        if ($id = fxb_make_page($page)) $made[$page['key']] = $id;
    }
    update_option('fxb_pages', $made, false);

    if (!get_option('fxb_ready')) {
        update_option('show_on_front', 'page');
        update_option('page_on_front', $made['home']);
        update_option('page_for_posts', $made['blog']);
        update_option('posts_per_page', 10);
        global $wp_rewrite;
        $wp_rewrite->set_permalink_structure('/blog/%postname%/');
        update_option('fxb_ready', FXB_VERSION);
    }
    if (!get_option('fxb_demo')) { // also once after an update from a version without them
        // The example article of a new WordPress would stand between them. It stays under Posts, as a draft.
        $example = get_page_by_path('hello-world', OBJECT, 'post');
        if ($example && $example->ID === 1 && $example->post_status === 'publish' && $example->post_modified === $example->post_date) wp_update_post(['ID' => 1, 'post_status' => 'draft']);
        // The articles of the website, only when it has none yet
        // Version 1 had them as pages below the blog. They are articles now; the old pages become drafts
        $old = array_filter(get_posts(['post_type' => 'page', 'post_status' => 'publish', 'post_parent' => (int) $made['blog'], 'posts_per_page' => -1]), fn($page) => strpos($page->post_content, '<!-- wp:greylabel/') !== false);
        foreach ($old as $page) wp_update_post(['ID' => $page->ID, 'post_status' => 'draft', 'post_parent' => 0]); // no longer below the blog: the address is the article's now
        if ($old || !(new WP_Query(['post_type' => 'post', 'post_status' => ['publish', 'future', 'private'], 'fields' => 'ids', 'posts_per_page' => 1]))->have_posts()) fxb_demo();
        update_option('fxb_demo', 1);
    }
    if (!get_option('fxb_sitemap')) { // once, also after an update: categories for the page "Sitemap", and that page as a list that makes itself
        foreach (fxb_json('pages') as $page) {
            $id = (int) ($made[$page['key']] ?? 0);
            if (!$id || get_post_status($id) !== 'publish') continue;
            if ($page['group'] && !get_post_meta($id, 'fxb_group', true)) update_post_meta($id, 'fxb_group', $page['group']);
            if ($page['key'] !== 'sitemap' || get_post_meta($id, 'fxb_foreign', true) || strpos(get_post_field('post_content', $id), 'data-fxb-sitemap')) continue;
            fxb_write($id, $page['content']);
        }
        // The example page of a new WordPress would be in that list. It stays under Pages, as a draft
        $example = get_page_by_path('sample-page');
        if ($example && $example->ID === 2 && $example->post_status === 'publish' && $example->post_modified === $example->post_date) wp_update_post(['ID' => 2, 'post_status' => 'draft']);
        update_option('fxb_sitemap', 1);
    }
    // Save the rules now and once more on the next visit, when everything is loaded
    flush_rewrite_rules();
    update_option('fxb_flush', 1);
    global $wpdb;
    $wpdb->query("DELETE FROM $wpdb->options WHERE option_name = 'fxb_lock'");
}
add_action('init', function () {
    if (get_option('fxb_flush')) {
        delete_option('fxb_flush');
        flush_rewrite_rules();
    }
}, 99);

function fxb_page_id($key) {
    return (int) (((array) get_option('fxb_pages', []))[$key] ?? 0);
}

function fxb_page_source($key) {
    foreach (fxb_json('pages') as $page) if ($page['key'] === $key) return $page;
    return null;
}

/** /forex-crm/kyc/ belongs under the page /forex-crm/. */
function fxb_page_above($slug) {
    if (strpos($slug, '/') === false) return 0;
    $above = get_page_by_path(dirname($slug));
    if ($above) return $above->ID;
    // Its address was changed: find it by its name in the theme
    foreach (fxb_json('pages') as $page) if ($page['slug'] === dirname($slug) && get_post_status(fxb_page_id($page['key'])) === 'publish') return fxb_page_id($page['key']);
    return 0;
}

/** Changes only the content of a page. The old one stays in its revisions. */
function fxb_write($id, $content) {
    wp_save_post_revision($id);
    $filtered = has_filter('content_save_pre', 'wp_filter_post_kses');
    if ($filtered) kses_remove_filters();
    wp_update_post(wp_slash(['ID' => $id, 'post_content' => $content]));
    if ($filtered) kses_init_filters();
}

/** Puts one page of the theme in WordPress; with $id it replaces the content of that page (the old one stays in its revisions). */
function fxb_make_page($page, $id = 0) {
    if ($id) wp_save_post_revision($id);
    // The theme brings its own HTML, so WordPress must not strip drawings from it
    $filtered = has_filter('content_save_pre', 'wp_filter_post_kses');
    if ($filtered) kses_remove_filters();
    $id = wp_insert_post(wp_slash([
        'ID' => $id, 'post_type' => 'page', 'post_status' => 'publish', 'post_title' => $page['title'], 'post_name' => basename($page['slug']), 'post_parent' => fxb_page_above($page['slug']),
        'post_content' => $page['content'], 'comment_status' => 'closed', 'ping_status' => 'closed',
        'meta_input' => ['fxb_key' => $page['key'], 'fxb_seo_title' => $page['seo_title'], 'fxb_description' => $page['description'], 'fxb_parent' => $page['parent'], 'fxb_group' => $page['group'], 'fxb_noindex' => $page['noindex']],
    ]));
    if ($filtered) kses_init_filters();
    if ($id) delete_post_meta($id, 'fxb_foreign');
    return $id;
}
