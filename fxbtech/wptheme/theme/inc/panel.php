<?php
/** The Site Panel: one screen for everything that is not the content of a page. */
defined('ABSPATH') || exit;

const FXB_CAN = 'edit_theme_options';

add_action('admin_menu', function () {
    $new = (int) (new WP_Query(['post_type' => 'fxb_enquiry', 'post_status' => 'private', 'meta_key' => '_fxb_new', 'meta_value' => 1, 'fields' => 'ids', 'posts_per_page' => 99]))->post_count;
    $bubble = $new ? " <span class=\"awaiting-mod\">$new</span>" : '';
    add_menu_page('Site Panel', 'Site Panel' . $bubble, FXB_CAN, 'fxb-panel', fn() => print '<div id="fxb-panel"></div>', 'dashicons-screenoptions', 2);
});
add_action('admin_bar_menu', function ($bar) {
    if (current_user_can(FXB_CAN)) $bar->add_node(['id' => 'fxb-panel', 'title' => 'Site Panel', 'href' => admin_url('admin.php?page=fxb-panel')]);
}, 80);
add_action('after_switch_theme', fn() => set_transient('fxb_welcome', 1, HOUR_IN_SECONDS), 20);
add_action('admin_notices', function () {
    if (!get_transient('fxb_welcome') || !current_user_can(FXB_CAN)) return;
    delete_transient('fxb_welcome');
    echo '<div class="notice notice-success"><p><strong>Your website is ready.</strong> The pages, photos and menu are in place. Change the logo, header, footer, colors and forms in the <a href="' . esc_url(admin_url('admin.php?page=fxb-panel')) . '">Site Panel</a>.</p></div>';
});

add_action('admin_enqueue_scripts', function ($hook) {
    if ($hook !== 'toplevel_page_fxb-panel') return;
    wp_enqueue_media();
    wp_enqueue_style('wp-components');
    wp_enqueue_style('fxb-panel', FXB_URI . '/admin/panel.css', ['wp-components'], fxb_stamp('admin/panel.css'));
    wp_enqueue_script('fxb-panel', FXB_URI . '/admin/panel.js', ['wp-element', 'wp-components', 'wp-api-fetch', 'media-editor'], fxb_stamp('admin/panel.js'), true);
    $layouts = array_map(fn($page) => ['slug' => $page['slug'], 'title' => $page['title'], 'about' => $page['about']], fxb_json('library')['layouts']);
    wp_add_inline_script('fxb-panel', 'window.FXB=' . wp_json_encode([
        'settings' => fxb_settings(), 'defaults' => fxb_defaults(), 'colors' => FXB_COLORS, 'words' => fxb_json('words'), 'canCode' => current_user_can('unfiltered_html'), 'social' => fxb_json('social'), 'icons' => fxb_json('icons'), 'layouts' => $layouts, 'theme' => FXB_URI, 'media' => FXB_MEDIA, 'base' => fxb_base(), 'home' => home_url('/'),
        'admin' => admin_url(), 'version' => FXB_VERSION, 'adminEmail' => get_option('admin_email'), 'hasPassword' => fxb_secret() !== '', 'front' => (int) get_option('page_on_front'), 'posts' => (int) get_option('page_for_posts'),
        'preview' => add_query_arg('fxb_preview', wp_create_nonce('fxb_preview'), home_url('/')), 'blog' => get_option('page_for_posts') ? get_permalink(get_option('page_for_posts')) : '',
        // What the preview of the blog shows: the list, and the newest article
        'previewBlog' => array_map(fn($url) => add_query_arg('fxb_preview', wp_create_nonce('fxb_preview'), $url), array_filter(['list' => get_permalink((int) get_option('page_for_posts')) ?: home_url('/'), 'post' => ($newest = get_posts(['numberposts' => 1])) ? get_permalink($newest[0]) : ''])),
    ]) . ';', 'before');
});

/* ---------- Preview: the real site with the settings that are not saved yet ---------- */
add_action('init', function () {
    if (empty($_GET['fxb_preview']) || !current_user_can(FXB_CAN) || !wp_verify_nonce(sanitize_key($_GET['fxb_preview']), 'fxb_preview')) return;
    $draft = get_transient('fxb_draft_' . get_current_user_id());
    if ($draft) fxb_settings($draft);
    add_filter('show_admin_bar', '__return_false');
    nocache_headers();
}, 5);

/* ---------- What the panel talks to ---------- */
add_action('rest_api_init', function () {
    $route = fn($path, $method, $run, $can = FXB_CAN) => register_rest_route('fxb/v1', $path, ['methods' => $method, 'callback' => $run, 'permission_callback' => fn() => current_user_can($can)]);

    $route('/settings', 'POST', function ($request) {
        $data = $request->get_json_params();
        if (!isset($data['settings']) || !is_array($data['settings'])) return new WP_Error('fxb', 'Nothing to save.', ['status' => 400]);
        fxb_save($data['settings']);
        if (isset($data['password'])) fxb_secret((string) $data['password']);
        return ['settings' => fxb_settings(), 'hasPassword' => fxb_secret() !== ''];
    });
    $route('/draft', 'POST', function ($request) {
        $draft = fxb_clean((array) ($request->get_json_params()['settings'] ?? []));
        set_transient('fxb_draft_' . get_current_user_id(), $draft, HOUR_IN_SECONDS);
        fxb_settings($draft);
        $part = function ($name) { ob_start(); get_template_part("parts/$name"); return trim(ob_get_clean()); };
        return ['header' => $part('header'), 'band' => fxb_get('band.show') ? $part('band') : '', 'footer' => $part('footer'), 'css' => fxb_panel_css()];
    });
    $route('/history', 'GET', fn() => array_map(fn($item) => ['time' => wp_date('j M Y, H:i', $item['time']), 'by' => $item['by'], 'settings' => fxb_merge(fxb_defaults(), $item['settings'])], (array) get_option('fxb_history', [])));

    /* Enquiries */
    $route('/enquiries', 'GET', function ($request) {
        $query = new WP_Query(['post_type' => 'fxb_enquiry', 'post_status' => 'private', 'posts_per_page' => $request['all'] ? 5000 : 20, 'paged' => max(1, (int) $request['page']), 's' => (string) $request['search']]);
        return ['total' => $query->found_posts, 'pages' => $query->max_num_pages, 'items' => array_map(fn($post) => ['id' => $post->ID, 'name' => $post->post_title, 'date' => get_the_date('j M Y, H:i', $post), 'new' => (bool) $post->_fxb_new, 'mailed' => (bool) $post->_fxb_mailed] + (array) get_post_meta($post->ID, '_fxb_enquiry', true), $query->posts)];
    });
    $route('/enquiries/(?P<id>\d+)', 'POST', function ($request) {
        if (get_post_type((int) $request['id']) !== 'fxb_enquiry') return new WP_Error('fxb', 'Not found.', ['status' => 404]);
        delete_post_meta((int) $request['id'], '_fxb_new');
        return ['ok' => true];
    });
    $route('/enquiries/(?P<id>\d+)', 'DELETE', function ($request) {
        if (get_post_type((int) $request['id']) !== 'fxb_enquiry') return new WP_Error('fxb', 'Not found.', ['status' => 404]);
        return ['ok' => (bool) wp_delete_post((int) $request['id'], true)];
    });
    $route('/test-mail', 'POST', function () {
        $error = '';
        add_action('wp_mail_failed', function ($fail) use (&$error) { $error = $fail->get_error_message(); });
        $sent = wp_mail(fxb_mail_to(), 'Test from ' . get_bloginfo('name'), 'This is a test. Email from your website works.');
        return ['sent' => $sent, 'to' => implode(', ', fxb_mail_to()), 'error' => $error];
    });

    /* Example articles */
    $route('/demo', 'POST', fn() => ['made' => fxb_demo()], 'publish_posts');

    /* Pages */
    $route('/pages', 'GET', function () {
        $made = array_flip(array_map('intval', (array) get_option('fxb_pages', [])));
        $pages = array_map(fn($page) => [
            'id' => $page->ID, 'title' => $page->post_title, 'status' => $page->post_status, 'url' => get_permalink($page), 'edit' => get_edit_post_link($page->ID, 'raw'), 'key' => $made[$page->ID] ?? '',
            'foreign' => (bool) $page->fxb_foreign, 'seo_title' => $page->fxb_seo_title, 'description' => $page->fxb_description, 'noindex' => (bool) $page->fxb_noindex, 'changed' => get_the_modified_date('j M Y', $page),
        ], get_posts(['post_type' => 'page', 'post_status' => ['publish', 'draft', 'pending', 'future', 'private'], 'posts_per_page' => -1, 'orderby' => 'title', 'order' => 'ASC']));
        $missing = array_values(array_filter(fxb_json('pages'), fn($page) => !fxb_page_id($page['key']) || in_array(get_post_status(fxb_page_id($page['key'])), [false, 'trash'], true)));
        return ['pages' => $pages, 'missing' => array_map(fn($page) => ['key' => $page['key'], 'title' => $page['title']], $missing)];
    }, 'edit_pages');
    $route('/pages', 'POST', function ($request) {
        $title = sanitize_text_field((string) $request['title']) ?: 'New page';
        $content = '';
        foreach (fxb_json('library')['layouts'] as $layout) if ($layout['slug'] === $request['layout']) $content = $layout['content'];
        // Copying a page: same sections, new address
        if ($request['copy'] && ($from = get_post((int) $request['copy'])) && current_user_can('edit_post', $from->ID)) $content = $from->post_content;
        $filtered = has_filter('content_save_pre', 'wp_filter_post_kses');
        if ($filtered) kses_remove_filters();
        $id = wp_insert_post(wp_slash(['post_type' => 'page', 'post_status' => 'draft', 'post_title' => $title, 'post_name' => sanitize_title($title), 'post_content' => $content]), true);
        if ($filtered) kses_init_filters();
        return is_wp_error($id) ? $id : ['id' => $id, 'edit' => get_edit_post_link($id, 'raw')];
    }, 'publish_pages');
    $route('/pages/restore', 'POST', function ($request) {
        // Puts the original page back: a missing page is made again, an existing one gets its first content (the present one stays in its revisions)
        $source = fxb_page_source((string) $request['key']);
        if (!$source) return new WP_Error('fxb', 'This page is not part of the theme.', ['status' => 404]);
        $id = fxb_page_id($source['key']);
        $exists = $id && !in_array(get_post_status($id), [false, 'trash'], true);
        $id = fxb_make_page($source, $exists ? $id : 0);
        update_option('fxb_pages', [$source['key'] => $id] + (array) get_option('fxb_pages', []), false);
        if ($source['key'] === 'home') { update_option('show_on_front', 'page'); update_option('page_on_front', $id); }
        return ['id' => $id];
    });
});
