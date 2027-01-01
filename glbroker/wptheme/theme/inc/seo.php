<?php
/** Titles, descriptions, sharing pictures and data for search engines. Steps aside when an SEO plugin does this. */
defined('ABSPATH') || exit;

const GLB_META = ['glb_seo_title' => 'string', 'glb_description' => 'string', 'glb_parent' => 'string', 'glb_group' => 'string', 'glb_band' => 'string', 'glb_noindex' => 'boolean', 'glb_share' => 'string'];

add_action('init', function () {
    foreach (['page', 'post'] as $type) foreach (GLB_META as $key => $kind) {
        register_post_meta($type, $key, [
            'type' => $kind, 'single' => true, 'default' => $kind === 'boolean' ? false : '', 'show_in_rest' => true, 'revisions_enabled' => false,
            'sanitize_callback' => $kind === 'boolean' ? 'rest_sanitize_boolean' : 'sanitize_text_field',
            'auth_callback' => fn($allowed, $meta, $id) => current_user_can('edit_post', $id),
        ]);
    }
});

function glb_seo_plugin() {
    return defined('WPSEO_VERSION') || defined('RANK_MATH_VERSION') || defined('AIOSEO_VERSION') || defined('SEOPRESS_VERSION') || defined('THE_SEO_FRAMEWORK_VERSION');
}

/** A value of the page on show. */
function glb_page_meta($key) {
    $id = is_singular() || is_front_page() || is_home() ? get_queried_object_id() : (is_404() ? glb_page_id('404') : 0);
    return $id ? get_post_meta($id, $key, true) : '';
}

function glb_description() {
    if ($text = glb_page_meta('glb_description')) return $text;
    if (is_singular('post')) return wp_trim_words(get_the_excerpt(get_queried_object_id()), 28, '');
    if (is_category() || is_tag()) return wp_strip_all_tags(term_description());
    return '';
}

add_filter('pre_get_document_title', function ($title) {
    if (glb_seo_plugin()) return $title;
    $page = max((int) get_query_var('paged'), 1);
    $own = glb_page_meta('glb_seo_title');
    return $own ? $own . ($page > 1 ? ' - ' . glb_word('Page') . " $page" : '') : $title;
}, 5);
add_filter('document_title_separator', fn() => '|');

add_filter('wp_robots', function ($robots) {
    if (glb_page_meta('glb_noindex')) return ['noindex' => true, 'follow' => true];
    return $robots;
});
add_filter('wp_sitemaps_posts_query_args', function ($args) {
    $args['meta_query'][] = ['relation' => 'OR', ['key' => 'glb_noindex', 'compare' => 'NOT EXISTS'], ['key' => 'glb_noindex', 'value' => '1', 'compare' => '!=']];
    return $args;
});
add_filter('wp_sitemaps_add_provider', fn($provider, $name) => $name === 'users' ? false : $provider, 10, 2);

function glb_json_ld($data) {
    echo '  <script type="application/ld+json">' . wp_json_encode(['@context' => 'https://schema.org'] + $data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG) . "</script>\n";
}

/** Questions and answers in the sections of a page. */
function glb_questions($html) {
    preg_match_all('#data-faq-q.*?<h3[^>]*>(.*?)</h3>.*?<div[^>]*faq-answer-inner[^>]*>(.*?)</div>#s', $html, $found, PREG_SET_ORDER);
    $plain = fn($text) => trim(preg_replace('/\s+/', ' ', html_entity_decode(wp_strip_all_tags($text), ENT_QUOTES)));
    return array_map(fn($m) => ['@type' => 'Question', 'name' => $plain($m[1]), 'acceptedAnswer' => ['@type' => 'Answer', 'text' => $plain($m[2])]], $found);
}

/** The full address, with the domain. */
function glb_full($url) {
    $url = glb_url($url);
    return strncmp($url, 'http', 4) === 0 ? $url : set_url_scheme('http://' . wp_parse_url(home_url(), PHP_URL_HOST) . (($port = wp_parse_url(home_url(), PHP_URL_PORT)) ? ":$port" : '') . $url, wp_parse_url(home_url(), PHP_URL_SCHEME));
}

add_action('wp_head', function () {
    printf('  <link rel="preconnect" href="%s">' . "\n", esc_url(GLB_MEDIA));
    $brand = glb_get('brand');
    if (!has_site_icon() && !$brand['icon']) {
        foreach ([48, 192] as $size) printf('  <link rel="icon" type="image/webp" sizes="%1$dx%1$d" href="%2$s">' . "\n", $size, esc_url(GLB_URI . "/assets/brand/icon-$size.webp"));
        printf('  <link rel="apple-touch-icon" href="%s">' . "\n", esc_url(GLB_URI . '/assets/brand/icon-180.webp'));
    } elseif ($brand['icon']) {
        printf('  <link rel="icon" href="%1$s">' . "\n" . '  <link rel="apple-touch-icon" href="%1$s">' . "\n", esc_url(glb_url($brand['icon'])));
    }
    printf('  <meta name="theme-color" content="%s">' . "\n", esc_attr(glb_get('style.colors')['forest'] ?? '#0A2018'));
    if (glb_seo_plugin()) return;

    $about = glb_description();
    $title = wp_get_document_title();
    if ($about) printf('  <meta name="description" content="%s">' . "\n", esc_attr($about));
    $address = is_singular() ? get_permalink() : (is_front_page() ? home_url('/') : (is_home() ? get_permalink(get_option('page_for_posts')) : ''));
    if (is_home() && $address && !is_paged()) printf('  <link rel="canonical" href="%s">' . "\n", esc_url($address));

    $share = glb_page_meta('glb_share') ?: (is_singular('post') && has_post_thumbnail() ? get_the_post_thumbnail_url(null, 'large') : ($brand['share'] ?: '/assets/brand/og.webp'));
    $tags = ['og:type' => is_singular('post') ? 'article' : 'website', 'og:site_name' => get_bloginfo('name'), 'og:title' => $title, 'og:description' => $about, 'og:url' => $address, 'og:image' => glb_full($share)];
    if (!glb_page_meta('glb_share') && !$brand['share'] && !(is_singular('post') && has_post_thumbnail())) $tags += ['og:image:width' => '1200', 'og:image:height' => '630'];
    foreach (array_filter($tags) as $name => $value) printf('  <meta property="%s" content="%s">' . "\n", $name, esc_attr($value));
    echo '  <meta name="twitter:card" content="summary_large_image">' . "\n";

    if (is_front_page()) {
        glb_json_ld(['@type' => 'Organization', 'name' => get_bloginfo('name'), 'url' => home_url('/'), 'logo' => glb_full($brand['image'] && strpos($brand['image'], '/assets/') !== 0 ? $brand['image'] : '/assets/brand/icon-512.webp')]);
    } elseif ((is_singular() || is_home()) && !glb_page_meta('glb_noindex')) {
        $here = get_queried_object_id();
        $trail = [[glb_word('Home'), home_url('/')]];
        if (is_singular('post') && ($blog = (int) get_option('page_for_posts'))) $trail[] = [get_the_title($blog), get_permalink($blog)];
        if ($parent = glb_page_meta('glb_parent')) {
            [$name, $url] = array_pad(array_map('trim', explode(' > ', $parent, 2)), 2, '/');
            $trail[] = [$name, glb_full($url)];
        } else {
            foreach (array_reverse(get_post_ancestors($here)) as $above) $trail[] = [wp_strip_all_tags(get_the_title($above)), get_permalink($above)];
        }
        $trail[] = [wp_strip_all_tags(get_the_title($here)), get_permalink($here)];
        glb_json_ld(['@type' => 'BreadcrumbList', 'itemListElement' => array_map(fn($item, $i) => ['@type' => 'ListItem', 'position' => $i + 1, 'name' => $item[0], 'item' => $item[1]], $trail, array_keys($trail))]);
        // The page of questions tells search engines its questions and answers
        if (is_page() && ($list = glb_questions(get_queried_object()->post_content))) glb_json_ld(['@type' => 'FAQPage', 'mainEntity' => $list]);
        if (is_singular('post')) {
            $post = get_queried_object();
            glb_json_ld(['@type' => 'BlogPosting', 'headline' => wp_strip_all_tags(get_the_title()), 'datePublished' => get_the_date('c'), 'dateModified' => get_the_modified_date('c'), 'author' => ['@type' => 'Organization', 'name' => get_bloginfo('name')], 'image' => glb_full($share), 'mainEntityOfPage' => get_permalink($post)]);
        }
    }
}, 2);
