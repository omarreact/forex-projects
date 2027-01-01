<?php
/** Page not found: shows the page "Page not found", which can be changed like any other. */
get_header();
$page = get_post(glf_page_id('404'));
if ($page && $page->post_status === 'publish' && trim($page->post_content)) {
    glf_content($page->post_content);
} else {
    get_template_part('parts/blog-top', null, ['title' => glf_word('Page not found'), 'intro' => glf_word('The page you are looking for does not exist or has moved.'), 'button' => true]);
}
get_footer();
