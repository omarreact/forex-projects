<?php
/** The Site Panel: one screen for everything that is not the content of a page. */
defined('ABSPATH') || exit;

const GLF_CAN = 'edit_theme_options';

add_action('admin_menu', function () {
    $new = (int) (new WP_Query(['post_type' => 'glf_enquiry', 'post_status' => 'private', 'meta_key' => '_glf_new', 'meta_value' => 1, 'fields' => 'ids', 'posts_per_page' => 99]))->post_count;
    $bubble = $new ? " <span class=\"awaiting-mod\">$new</span>" : '';
    add_menu_page('Site Panel', 'Site Panel' . $bubble, GLF_CAN, 'glf-panel', fn() => print '<div id="glf-panel"></div>', 'dashicons-screenoptions', 2);
});
add_action('admin_bar_menu', function ($bar) {
    if (current_user_can(GLF_CAN)) $bar->add_node(['id' => 'glf-panel', 'title' => 'Site Panel', 'href' => admin_url('admin.php?page=glf-panel')]);
}, 80);
add_action('after_switch_theme', fn() => set_transient('glf_welcome', 1, HOUR_IN_SECONDS), 20);
add_action('admin_notices', function () {
    if (!get_transient('glf_welcome') || !current_user_can(GLF_CAN)) return;
    delete_transient('glf_welcome');
    echo '<div class="notice notice-success"><p><strong>Your website is ready.</strong> The pages, photos and menu are in place. Change the logo, header, footer, colors and forms in the <a href="' . esc_url(admin_url('admin.php?page=glf-panel')) . '">Site Panel</a>.</p></div>';
});

add_action('admin_enqueue_scripts', function ($hook) {
    if ($hook !== 'toplevel_page_glf-panel') return;
    wp_enqueue_media();
    wp_enqueue_style('wp-components');
    wp_enqueue_style('glf-panel', GLF_URI . '/admin/panel.css', ['wp-components'], glf_stamp('admin/panel.css'));
    wp_enqueue_script('glf-panel', GLF_URI . '/admin/panel.js', ['wp-element', 'wp-components', 'wp-api-fetch', 'media-editor'], glf_stamp('admin/panel.js'), true);
    $layouts = array_map(fn($page) => ['slug' => $page['slug'], 'title' => $page['title'], 'about' => $page['about']], glf_json('library')['layouts']);
    wp_add_inline_script('glf-panel', 'window.GLF=' . wp_json_encode([
        'settings' => glf_settings(), 'defaults' => glf_defaults(), 'colors' => GLF_COLORS, 'words' => glf_json('words'), 'canCode' => current_user_can('unfiltered_html'), 'social' => glf_json('social'), 'icons' => glf_json('icons'), 'layouts' => $layouts, 'theme' => GLF_URI, 'media' => GLF_MEDIA, 'base' => glf_base(), 'home' => home_url('/'),
        'admin' => admin_url(), 'version' => GLF_VERSION, 'adminEmail' => get_option('admin_email'), 'hasPassword' => glf_secret() !== '', 'front' => (int) get_option('page_on_front'), 'posts' => (int) get_option('page_for_posts'),
        'preview' => add_query_arg('glf_preview', wp_create_nonce('glf_preview'), home_url('/')), 'blog' => get_option('page_for_posts') ? get_permalink(get_option('page_for_posts')) : '',
        // What the preview of the blog shows: the list, and the newest article
        'previewBlog' => array_map(fn($url) => add_query_arg('glf_preview', wp_create_nonce('glf_preview'), $url), array_filter(['list' => get_permalink((int) get_option('page_for_posts')) ?: home_url('/'), 'post' => ($newest = get_posts(['numberposts' => 1])) ? get_permalink($newest[0]) : ''])),
    ]) . ';', 'before');
});

/* ---------- Preview: the real site with the settings that are not saved yet ---------- */
add_action('init', function () {
    if (empty($_GET['glf_preview']) || !current_user_can(GLF_CAN) || !wp_verify_nonce(sanitize_key($_GET['glf_preview']), 'glf_preview')) return;
    $draft = get_transient('glf_draft_' . get_current_user_id());
    if ($draft) glf_settings($draft);
    add_filter('show_admin_bar', '__return_false');
    nocache_headers();
}, 5);

/* ---------- What the panel talks to ---------- */
add_action('rest_api_init', function () {
    $route = fn($path, $method, $run, $can = GLF_CAN) => register_rest_route('glf/v1', $path, ['methods' => $method, 'callback' => $run, 'permission_callback' => fn() => current_user_can($can)]);

    $route('/settings', 'POST', function ($request) {
        $data = $request->get_json_params();
        if (!isset($data['settings']) || !is_array($data['settings'])) return new WP_Error('glf', 'Nothing to save.', ['status' => 400]);
        glf_save($data['settings']);
        if (isset($data['password'])) glf_secret((string) $data['password']);
        return ['settings' => glf_settings(), 'hasPassword' => glf_secret() !== ''];
    });
    $route('/draft', 'POST', function ($request) {
        $draft = glf_clean((array) ($request->get_json_params()['settings'] ?? []));
        set_transient('glf_draft_' . get_current_user_id(), $draft, HOUR_IN_SECONDS);
        glf_settings($draft);
        $part = function ($name) { ob_start(); get_template_part("parts/$name"); return trim(ob_get_clean()); };
        return ['header' => $part('header'), 'band' => glf_get('band.show') ? $part('band') : '', 'footer' => $part('footer'), 'legal' => $part('legal'), 'css' => glf_panel_css()];
    });
    $route('/history', 'GET', fn() => array_map(fn($item) => ['time' => wp_date('j M Y, H:i', $item['time']), 'by' => $item['by'], 'settings' => glf_merge(glf_defaults(), $item['settings'])], (array) get_option('glf_history', [])));

    /* Enquiries */
    $route('/enquiries', 'GET', function ($request) {
        $query = new WP_Query(['post_type' => 'glf_enquiry', 'post_status' => 'private', 'posts_per_page' => $request['all'] ? 5000 : 20, 'paged' => max(1, (int) $request['page']), 's' => (string) $request['search']]);
        return ['total' => $query->found_posts, 'pages' => $query->max_num_pages, 'items' => array_map(fn($post) => ['id' => $post->ID, 'name' => $post->post_title, 'date' => get_the_date('j M Y, H:i', $post), 'new' => (bool) $post->_glf_new, 'mailed' => (bool) $post->_glf_mailed] + (array) get_post_meta($post->ID, '_glf_enquiry', true), $query->posts)];
    });
    $route('/enquiries/(?P<id>\d+)', 'POST', function ($request) {
        if (get_post_type((int) $request['id']) !== 'glf_enquiry') return new WP_Error('glf', 'Not found.', ['status' => 404]);
        delete_post_meta((int) $request['id'], '_glf_new');
        return ['ok' => true];
    });
    $route('/enquiries/(?P<id>\d+)', 'DELETE', function ($request) {
        if (get_post_type((int) $request['id']) !== 'glf_enquiry') return new WP_Error('glf', 'Not found.', ['status' => 404]);
        return ['ok' => (bool) wp_delete_post((int) $request['id'], true)];
    });
    $route('/test-mail', 'POST', function () {
        $error = '';
        add_action('wp_mail_failed', function ($fail) use (&$error) { $error = $fail->get_error_message(); });
        $sent = wp_mail(glf_mail_to(), 'Test from ' . get_bloginfo('name'), 'This is a test. Email from your website works.');
        return ['sent' => $sent, 'to' => implode(', ', glf_mail_to()), 'error' => $error];
    });

    /* Example articles */
    $route('/demo', 'POST', fn() => ['made' => glf_demo()], 'publish_posts');

    /* Pages */
    $route('/pages', 'GET', function () {
        $made = array_flip(array_map('intval', (array) get_option('glf_pages', [])));
        $pages = array_map(fn($page) => [
            'id' => $page->ID, 'title' => $page->post_title, 'status' => $page->post_status, 'url' => get_permalink($page), 'edit' => get_edit_post_link($page->ID, 'raw'), 'key' => $made[$page->ID] ?? '',
            'foreign' => (bool) $page->glf_foreign, 'seo_title' => $page->glf_seo_title, 'description' => $page->glf_description, 'noindex' => (bool) $page->glf_noindex, 'changed' => get_the_modified_date('j M Y', $page),
        ], get_posts(['post_type' => 'page', 'post_status' => ['publish', 'draft', 'pending', 'future', 'private'], 'posts_per_page' => -1, 'orderby' => 'title', 'order' => 'ASC']));
        $missing = array_values(array_filter(glf_json('pages'), fn($page) => !glf_page_id($page['key']) || in_array(get_post_status(glf_page_id($page['key'])), [false, 'trash'], true)));
        return ['pages' => $pages, 'missing' => array_map(fn($page) => ['key' => $page['key'], 'title' => $page['title']], $missing)];
    }, 'edit_pages');
    $route('/pages', 'POST', function ($request) {
        $title = sanitize_text_field((string) $request['title']) ?: 'New page';
        $content = '';
        foreach (glf_json('library')['layouts'] as $layout) if ($layout['slug'] === $request['layout']) $content = $layout['content'];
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
        $source = glf_page_source((string) $request['key']);
        if (!$source) return new WP_Error('glf', 'This page is not part of the theme.', ['status' => 404]);
        $id = glf_page_id($source['key']);
        $exists = $id && !in_array(get_post_status($id), [false, 'trash'], true);
        $id = glf_make_page($source, $exists ? $id : 0);
        update_option('glf_pages', [$source['key'] => $id] + (array) get_option('glf_pages', []), false);
        if ($source['key'] === 'home') { update_option('show_on_front', 'page'); update_option('page_on_front', $id); }
        return ['id' => $id];
    });
});
