<?php
/** Titles, descriptions, sharing pictures and data for search engines. Steps aside when an SEO plugin does this. */
defined('ABSPATH') || exit;

const FBT_META = ['fbt_seo_title' => 'string', 'fbt_description' => 'string', 'fbt_parent' => 'string', 'fbt_group' => 'string', 'fbt_band' => 'string', 'fbt_noindex' => 'boolean', 'fbt_share' => 'string'];

add_action('init', function () {
    foreach (['page', 'post'] as $type) foreach (FBT_META as $key => $kind) {
        register_post_meta($type, $key, [
            'type' => $kind, 'single' => true, 'default' => $kind === 'boolean' ? false : '', 'show_in_rest' => true, 'revisions_enabled' => false,
            'sanitize_callback' => $kind === 'boolean' ? 'rest_sanitize_boolean' : 'sanitize_text_field',
            'auth_callback' => fn($allowed, $meta, $id) => current_user_can('edit_post', $id),
        ]);
    }
});

function fbt_seo_plugin() {
    return defined('WPSEO_VERSION') || defined('RANK_MATH_VERSION') || defined('AIOSEO_VERSION') || defined('SEOPRESS_VERSION') || defined('THE_SEO_FRAMEWORK_VERSION');
}

/** A value of the page on show. */
function fbt_page_meta($key) {
    $id = is_singular() || is_front_page() || is_home() ? get_queried_object_id() : (is_404() ? fbt_page_id('404') : 0);
    return $id ? get_post_meta($id, $key, true) : '';
}

function fbt_description() {
    if ($text = fbt_page_meta('fbt_description')) return $text;
    if (is_singular('post')) return wp_trim_words(get_the_excerpt(get_queried_object_id()), 28, '');
    if (is_home()) return wp_strip_all_tags(fbt_get('blog.intro'));
    if (is_category() || is_tag()) return wp_strip_all_tags(term_description());
    return '';
}

add_filter('pre_get_document_title', function ($title) {
    if (fbt_seo_plugin()) return $title;
    $page = max((int) get_query_var('paged'), 1);
    $own = fbt_page_meta('fbt_seo_title');
    return $own ? $own . ($page > 1 ? ' - ' . fbt_word('Page') . " $page" : '') : $title;
}, 5);
add_filter('document_title_separator', fn() => '|');

add_filter('wp_robots', function ($robots) {
    if (fbt_page_meta('fbt_noindex')) return ['noindex' => true, 'follow' => true];
    return $robots;
});
add_filter('wp_sitemaps_posts_query_args', function ($args) {
    $args['meta_query'][] = ['relation' => 'OR', ['key' => 'fbt_noindex', 'compare' => 'NOT EXISTS'], ['key' => 'fbt_noindex', 'value' => '1', 'compare' => '!=']];
    return $args;
});
add_filter('wp_sitemaps_add_provider', fn($provider, $name) => $name === 'users' ? false : $provider, 10, 2);

function fbt_json_ld($data) {
    echo '  <script type="application/ld+json">' . wp_json_encode(['@context' => 'https://schema.org'] + $data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG) . "</script>\n";
}

/** The full address, with the domain. */
function fbt_full($url) {
    $url = fbt_url($url);
    return strncmp($url, 'http', 4) === 0 ? $url : set_url_scheme('http://' . wp_parse_url(home_url(), PHP_URL_HOST) . (($port = wp_parse_url(home_url(), PHP_URL_PORT)) ? ":$port" : '') . $url, wp_parse_url(home_url(), PHP_URL_SCHEME));
}

add_action('wp_head', function () {
    printf('  <link rel="preconnect" href="%s">' . "\n", esc_url(FBT_MEDIA));
    $brand = fbt_get('brand');
    if (!has_site_icon() && !$brand['icon']) {
        foreach ([48, 192] as $size) printf('  <link rel="icon" type="image/webp" sizes="%1$dx%1$d" href="%2$s">' . "\n", $size, esc_url(FBT_URI . "/assets/brand/icon-$size.webp"));
        printf('  <link rel="apple-touch-icon" href="%s">' . "\n", esc_url(FBT_URI . '/assets/brand/icon-180.webp'));
    } elseif ($brand['icon']) {
        printf('  <link rel="icon" href="%1$s">' . "\n" . '  <link rel="apple-touch-icon" href="%1$s">' . "\n", esc_url(fbt_url($brand['icon'])));
    }
    printf('  <meta name="theme-color" content="%s">' . "\n", esc_attr(fbt_get('style.colors')['navy'] ?? '#0E1A3A'));
    if (fbt_seo_plugin()) return;

    $about = fbt_description();
    $title = wp_get_document_title();
    if ($about) printf('  <meta name="description" content="%s">' . "\n", esc_attr($about));
    $address = is_singular() ? get_permalink() : (is_front_page() ? home_url('/') : (is_home() ? get_permalink(get_option('page_for_posts')) : ''));
    if (is_home() && $address && !is_paged()) printf('  <link rel="canonical" href="%s">' . "\n", esc_url($address));

    $share = fbt_page_meta('fbt_share') ?: (is_singular('post') && has_post_thumbnail() ? get_the_post_thumbnail_url(null, 'large') : ($brand['share'] ?: '/assets/brand/og.webp'));
    $tags = ['og:type' => is_singular('post') ? 'article' : 'website', 'og:site_name' => get_bloginfo('name'), 'og:title' => $title, 'og:description' => $about, 'og:url' => $address, 'og:image' => fbt_full($share)];
    foreach (array_filter($tags) as $name => $value) printf('  <meta property="%s" content="%s">' . "\n", $name, esc_attr($value));
    echo '  <meta name="twitter:card" content="summary_large_image">' . "\n";

    if (is_front_page()) {
        fbt_json_ld(['@type' => 'Organization', 'name' => get_bloginfo('name'), 'url' => home_url('/'), 'logo' => fbt_full($brand['image'] && strpos($brand['image'], '/assets/') !== 0 ? $brand['image'] : '/assets/brand/icon-512.webp')]);
    } elseif (is_singular() && !fbt_page_meta('fbt_noindex')) {
        $trail = [[fbt_word('Home'), home_url('/')]];
        if (is_singular('post') && ($blog = (int) get_option('page_for_posts'))) $trail[] = [get_the_title($blog), get_permalink($blog)];
        if ($parent = fbt_page_meta('fbt_parent')) {
            [$name, $url] = array_pad(array_map('trim', explode('|', $parent, 2)), 2, '/');
            $trail[] = [$name, fbt_full($url)];
        }
        $trail[] = [wp_strip_all_tags(get_the_title()), get_permalink()];
        fbt_json_ld(['@type' => 'BreadcrumbList', 'itemListElement' => array_map(fn($item, $i) => ['@type' => 'ListItem', 'position' => $i + 1, 'name' => $item[0], 'item' => $item[1]], $trail, array_keys($trail))]);
        if (is_singular('post')) {
            $post = get_queried_object();
            fbt_json_ld(['@type' => 'BlogPosting', 'headline' => wp_strip_all_tags(get_the_title()), 'datePublished' => get_the_date('c'), 'dateModified' => get_the_modified_date('c'), 'author' => ['@type' => 'Organization', 'name' => get_bloginfo('name')], 'image' => fbt_full($share), 'mainEntityOfPage' => get_permalink($post)]);
        }
    }
}, 2);
