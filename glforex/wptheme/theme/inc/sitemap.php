<?php
/** The page "Sitemap": every published page under its category. Made on each visit, so a new, renamed or deleted page is right at once. */
defined('ABSPATH') || exit;

/** Category => pages. A page has its own category (sidebar of the page), or that of the page above it. */
function glf_sitemap() {
    $pages = $groups = [];
    foreach (get_pages(['post_status' => 'publish', 'sort_column' => 'menu_order,post_title']) as $page) $pages[$page->ID] = $page;
    $front = (int) get_option('page_on_front');
    $group = function ($page) use (&$group, $pages) {
        return trim((string) get_post_meta($page->ID, 'glf_group', true)) ?: (isset($pages[$page->post_parent]) ? $group($pages[$page->post_parent]) : __(glf_word('More Pages'), 'glf'));
    };
    $listed = array_filter($pages, fn($page) => $page->post_title !== '' && $page->post_password === '' && !get_post_meta($page->ID, 'glf_noindex', true) && strpos($page->post_content, 'data-glf-sitemap') === false);
    // The home page, then as set under "Order", main pages before the pages below them, then by name
    $place = fn($page) => [$page->ID !== $front, $page->menu_order, count(get_post_ancestors($page))];
    usort($listed, fn($a, $b) => $place($a) <=> $place($b) ?: strnatcasecmp($a->post_title, $b->post_title));
    foreach (glf_json('sitemap') as $name) $groups[$name] = []; // the order of the design, new categories after it
    foreach ($listed as $page) $groups[$group($page)][] = $page;
    return array_filter($groups);
}

function glf_sitemap_html() {
    $html = '';
    foreach (glf_sitemap() as $name => $pages) {
        $links = array_map(fn($page) => '<li><a href="' . esc_url(get_permalink($page)) . '" class="inline-block py-[.3rem] leading-[1.45] hover:text-cobalt hover:underline max-md:py-[.55rem]">' . esc_html(wp_strip_all_tags($page->post_title)) . '</a></li>', $pages);
        $html .= '<div><h2 class="text-xl font-semibold leading-[1.3]">' . esc_html($name) . '</h2><ul class="mt-2">' . implode('', $links) . '</ul></div>';
    }
    return $html;
}

/** Cache plugins keep finished pages: tell them that the sitemap is an old one when a page changes. */
foreach (['save_post_page', 'trashed_post', 'untrashed_post', 'deleted_post'] as $change) add_action($change, function ($id, $post = null) {
    $page = glf_page_id('sitemap');
    if ($page && $page !== (int) $id && get_post_type($post instanceof WP_Post ? $post : $id) === 'page') clean_post_cache($page);
}, 10, 2);
