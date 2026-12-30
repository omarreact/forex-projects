<?php
/** The category of an article as a label. Takes: show (the switches), small. */
defined('ABSPATH') || exit;
$category = get_the_category();
if (empty($args['show']['category']) || !$category || $category[0]->slug === 'uncategorized') return;
echo '<a class="ps-cat' . (empty($args['small']) ? '' : ' is-sm') . '" href="' . esc_url(get_category_link($category[0])) . '">' . esc_html($category[0]->name) . '</a>';
