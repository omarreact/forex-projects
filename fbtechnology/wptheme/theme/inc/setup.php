<?php
/** First run: pages, photos, home page and addresses. Pages that exist are never changed. */
defined('ABSPATH') || exit;

add_action('after_switch_theme', 'fbt_setup');
// Also when this theme replaced an older one in place, which WordPress does not call a switch
add_action('admin_init', function () {
    if (!get_option('fbt_ready') && !wp_doing_ajax() && current_user_can('switch_themes')) {
        fbt_setup();
        set_transient('fbt_welcome', 1, HOUR_IN_SECONDS);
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
    fbt_photos();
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

/** Puts one page of the theme in WordPress; with $id it replaces the content of that page (the old one stays in its revisions). */
function fbt_make_page($page, $id = 0) {
    if ($id) wp_save_post_revision($id);
    // The theme brings its own HTML, so WordPress must not strip drawings from it
    $filtered = has_filter('content_save_pre', 'wp_filter_post_kses');
    if ($filtered) kses_remove_filters();
    $id = wp_insert_post(wp_slash([
        'ID' => $id, 'post_type' => 'page', 'post_status' => 'publish', 'post_title' => $page['title'], 'post_name' => $page['slug'],
        'post_content' => fbt_use_photos($page['content']), 'comment_status' => 'closed', 'ping_status' => 'closed',
        'meta_input' => ['fbt_key' => $page['key'], 'fbt_seo_title' => $page['seo_title'], 'fbt_description' => $page['description'], 'fbt_parent' => $page['parent'], 'fbt_band' => $page['band'] ? '' : 'no', 'fbt_noindex' => $page['noindex']],
    ]));
    if ($filtered) kses_init_filters();
    if ($id) delete_post_meta($id, 'fbt_foreign');
    return $id;
}

/* ---------- Photos of the design go to the Media Library, sizes included ---------- */
function fbt_photos() {
    $map = (array) get_option('fbt_photos', []);
    $uploads = wp_upload_dir(null, false);
    $folder = $uploads['basedir'] . '/fbt';
    if (!wp_mkdir_p($folder)) return;
    $sets = [];
    foreach (glob(FBT_DIR . '/assets/photos/*.webp') as $file) {
        if (preg_match('/^(.+)-(\d+)\.webp$/', basename($file), $m)) $sets[$m[1]][(int) $m[2]] = $file;
    }
    foreach ($sets as $name => $files) {
        if (isset($map[$name])) continue;
        krsort($files);
        $sizes = [];
        foreach ($files as $width => $file) {
            $to = "$folder/" . basename($file);
            if (!file_exists($to) && !copy($file, $to)) continue 2;
            [$w, $h] = getimagesize($to);
            $sizes[] = ['file' => basename($to), 'width' => $w, 'height' => $h, 'mime-type' => 'image/webp', 'filesize' => filesize($to)];
        }
        $full = $sizes[0];
        $id = wp_insert_attachment(['post_title' => ucfirst(str_replace('-', ' ', $name)), 'post_mime_type' => 'image/webp', 'post_status' => 'inherit', 'guid' => $uploads['baseurl'] . '/fbt/' . $full['file']], 'fbt/' . $full['file']);
        if (!$id) continue;
        update_post_meta($id, '_wp_attachment_image_alt', ucfirst(str_replace('-', ' ', $name)));
        $small = array_slice($sizes, 1);
        wp_update_attachment_metadata($id, ['width' => $full['width'], 'height' => $full['height'], 'file' => 'fbt/' . $full['file'], 'filesize' => $full['filesize'],
            'sizes' => ($small ? ['medium' => end($small)] : []) + (count($small) > 1 ? ['large' => $small[0]] : []), 'image_meta' => []]);
        $map[$name] = $id;
    }
    update_option('fbt_photos', $map, false);
}

/** Points the photos in a page to the Media Library. */
function fbt_use_photos($content) {
    $uploads = wp_upload_dir(null, false);
    $address = fbt_local($uploads['baseurl']) . '/fbt/';
    return preg_replace_callback('#/assets/photos/([\w.-]+\.webp)#', fn($m) => file_exists($uploads['basedir'] . '/fbt/' . $m[1]) ? $address . $m[1] : $m[0], $content);
}
