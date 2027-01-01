<?php
/** The Site Panel: one screen for everything that is not the content of a page. */
defined('ABSPATH') || exit;

const GLB_CAN = 'edit_theme_options';

add_action('admin_menu', function () {
    $new = (int) (new WP_Query(['post_type' => 'glb_enquiry', 'post_status' => 'private', 'meta_key' => '_glb_new', 'meta_value' => 1, 'fields' => 'ids', 'posts_per_page' => 99]))->post_count;
    $bubble = $new ? " <span class=\"awaiting-mod\">$new</span>" : '';
    add_menu_page('Site Panel', 'Site Panel' . $bubble, GLB_CAN, 'glb-panel', fn() => print '<div id="glb-panel"></div>', 'dashicons-screenoptions', 2);
});
add_action('admin_bar_menu', function ($bar) {
    if (current_user_can(GLB_CAN)) $bar->add_node(['id' => 'glb-panel', 'title' => 'Site Panel', 'href' => admin_url('admin.php?page=glb-panel')]);
}, 80);
add_action('after_switch_theme', fn() => set_transient('glb_welcome', 1, HOUR_IN_SECONDS), 20);
add_action('admin_notices', function () {
    if (!get_transient('glb_welcome') || !current_user_can(GLB_CAN)) return;
    delete_transient('glb_welcome');
    echo '<div class="notice notice-success"><p><strong>Your website is ready.</strong> The pages, photos and menu are in place. Change the logo, header, footer, colors and forms in the <a href="' . esc_url(admin_url('admin.php?page=glb-panel')) . '">Site Panel</a>.</p></div>';
});

add_action('admin_enqueue_scripts', function ($hook) {
    if ($hook !== 'toplevel_page_glb-panel') return;
    wp_enqueue_media();
    wp_enqueue_style('wp-components');
    wp_enqueue_style('glb-panel', GLB_URI . '/admin/panel.css', ['wp-components'], glb_stamp('admin/panel.css'));
    wp_enqueue_script('glb-panel', GLB_URI . '/admin/panel.js', ['wp-element', 'wp-components', 'wp-api-fetch', 'media-editor'], glb_stamp('admin/panel.js'), true);
    $layouts = array_map(fn($page) => ['slug' => $page['slug'], 'title' => $page['title'], 'about' => $page['about']], glb_json('library')['layouts']);
    wp_add_inline_script('glb-panel', 'window.GLB=' . wp_json_encode([
        'settings' => glb_settings(), 'defaults' => glb_defaults(), 'colors' => GLB_COLORS, 'words' => glb_json('words'), 'canCode' => current_user_can('unfiltered_html'), 'social' => glb_json('social'), 'icons' => array_keys(glb_json('icons')), 'layouts' => $layouts, 'theme' => GLB_URI, 'media' => GLB_MEDIA, 'base' => glb_base(), 'home' => home_url('/'),
        'admin' => admin_url(), 'version' => GLB_VERSION, 'adminEmail' => get_option('admin_email'), 'hasPassword' => glb_secret() !== '', 'front' => (int) get_option('page_on_front'), 'posts' => (int) get_option('page_for_posts'),
        'preview' => add_query_arg('glb_preview', wp_create_nonce('glb_preview'), home_url('/')), 'blog' => get_option('page_for_posts') ? get_permalink(get_option('page_for_posts')) : '',
        // What the preview of the blog shows: the list, and the newest article
        'previewBlog' => array_map(fn($url) => add_query_arg('glb_preview', wp_create_nonce('glb_preview'), $url), array_filter(['list' => get_permalink((int) get_option('page_for_posts')) ?: home_url('/'), 'post' => ($newest = get_posts(['numberposts' => 1])) ? get_permalink($newest[0]) : ''])),
    ]) . ';', 'before');
});

/* ---------- Preview: the real site with the settings that are not saved yet ---------- */
add_action('init', function () {
    if (empty($_GET['glb_preview']) || !current_user_can(GLB_CAN) || !wp_verify_nonce(sanitize_key($_GET['glb_preview']), 'glb_preview')) return;
    $draft = get_transient('glb_draft_' . get_current_user_id());
    if ($draft) glb_settings($draft);
    add_filter('show_admin_bar', '__return_false');
    nocache_headers();
}, 5);

/* ---------- What the panel talks to ---------- */
add_action('rest_api_init', function () {
    $route = fn($path, $method, $run, $can = GLB_CAN) => register_rest_route('glb/v1', $path, ['methods' => $method, 'callback' => $run, 'permission_callback' => fn() => current_user_can($can)]);

    $route('/settings', 'POST', function ($request) {
        $data = $request->get_json_params();
        if (!isset($data['settings']) || !is_array($data['settings'])) return new WP_Error('glb', 'Nothing to save.', ['status' => 400]);
        glb_save($data['settings']);
        if (isset($data['password'])) glb_secret((string) $data['password']);
        return ['settings' => glb_settings(), 'hasPassword' => glb_secret() !== ''];
    });
    $route('/draft', 'POST', function ($request) {
        $draft = glb_clean((array) ($request->get_json_params()['settings'] ?? []));
        set_transient('glb_draft_' . get_current_user_id(), $draft, HOUR_IN_SECONDS);
        glb_settings($draft);
        $part = function ($name) { ob_start(); get_template_part("parts/$name"); return trim(ob_get_clean()); };
        return ['header' => $part('header'), 'band' => glb_get('band.show') ? $part('band') : '', 'footer' => $part('footer'), 'css' => glb_panel_css()];
    });
    $route('/history', 'GET', fn() => array_map(fn($item) => ['time' => wp_date('j M Y, H:i', $item['time']), 'by' => $item['by'], 'settings' => glb_merge(glb_defaults(), $item['settings'])], (array) get_option('glb_history', [])));

    /* Enquiries */
    $route('/enquiries', 'GET', function ($request) {
        $query = new WP_Query(['post_type' => 'glb_enquiry', 'post_status' => 'private', 'posts_per_page' => $request['all'] ? 5000 : 20, 'paged' => max(1, (int) $request['page']), 's' => (string) $request['search']]);
        return ['total' => $query->found_posts, 'pages' => $query->max_num_pages, 'items' => array_map(fn($post) => ['id' => $post->ID, 'name' => $post->post_title, 'date' => get_the_date('j M Y, H:i', $post), 'new' => (bool) $post->_glb_new, 'mailed' => (bool) $post->_glb_mailed] + (array) get_post_meta($post->ID, '_glb_enquiry', true), $query->posts)];
    });
    $route('/enquiries/(?P<id>\d+)', 'POST', function ($request) {
        if (get_post_type((int) $request['id']) !== 'glb_enquiry') return new WP_Error('glb', 'Not found.', ['status' => 404]);
        delete_post_meta((int) $request['id'], '_glb_new');
        return ['ok' => true];
    });
    $route('/enquiries/(?P<id>\d+)', 'DELETE', function ($request) {
        if (get_post_type((int) $request['id']) !== 'glb_enquiry') return new WP_Error('glb', 'Not found.', ['status' => 404]);
        return ['ok' => (bool) wp_delete_post((int) $request['id'], true)];
    });
    $route('/test-mail', 'POST', function () {
        $error = '';
        add_action('wp_mail_failed', function ($fail) use (&$error) { $error = $fail->get_error_message(); });
        $sent = wp_mail(glb_mail_to(), 'Test from ' . get_bloginfo('name'), 'This is a test. Email from your website works.');
        return ['sent' => $sent, 'to' => implode(', ', glb_mail_to()), 'error' => $error];
    });

    /* Example articles */
    $route('/demo', 'POST', fn() => ['made' => glb_demo()], 'publish_posts');

    /* Pages */
    $route('/pages', 'GET', function () {
        $made = array_flip(array_map('intval', (array) get_option('glb_pages', [])));
        $pages = array_map(fn($page) => [
            'id' => $page->ID, 'title' => $page->post_title, 'status' => $page->post_status, 'url' => get_permalink($page), 'edit' => get_edit_post_link($page->ID, 'raw'), 'key' => $made[$page->ID] ?? '',
            'foreign' => (bool) $page->glb_foreign, 'seo_title' => $page->glb_seo_title, 'description' => $page->glb_description, 'noindex' => (bool) $page->glb_noindex, 'changed' => get_the_modified_date('j M Y', $page),
        ], get_posts(['post_type' => 'page', 'post_status' => ['publish', 'draft', 'pending', 'future', 'private'], 'posts_per_page' => -1, 'orderby' => 'title', 'order' => 'ASC']));
        $missing = array_values(array_filter(glb_json('pages'), fn($page) => !glb_page_id($page['key']) || in_array(get_post_status(glb_page_id($page['key'])), [false, 'trash'], true)));
        return ['pages' => $pages, 'missing' => array_map(fn($page) => ['key' => $page['key'], 'title' => $page['title']], $missing)];
    }, 'edit_pages');
    $route('/pages', 'POST', function ($request) {
        $title = sanitize_text_field((string) $request['title']) ?: 'New page';
        $content = '';
        foreach (glb_json('library')['layouts'] as $layout) if ($layout['slug'] === $request['layout']) $content = $layout['content'];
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
        $source = glb_page_source((string) $request['key']);
        if (!$source) return new WP_Error('glb', 'This page is not part of the theme.', ['status' => 404]);
        $id = glb_page_id($source['key']);
        $exists = $id && !in_array(get_post_status($id), [false, 'trash'], true);
        $id = glb_make_page($source, $exists ? $id : 0);
        update_option('glb_pages', [$source['key'] => $id] + (array) get_option('glb_pages', []), false);
        if ($source['key'] === 'home') { update_option('show_on_front', 'page'); update_option('page_on_front', $id); }
        return ['id' => $id];
    });
});
