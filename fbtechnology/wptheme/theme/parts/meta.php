<?php
/**
 * Data of an article: category, date, last change, reading time, author.
 * Takes: show (the switches: Site Panel > Blog), dark (on the banner), center.
 */
defined('ABSPATH') || exit;
$show = $args['show'] ?? fbt_get('blog');
$dark = !empty($args['dark']);
$items = [];
$category = get_the_category();
if (!empty($show['category']) && $category && $category[0]->slug !== 'uncategorized') $items[] = '<a href="' . esc_url(get_category_link($category[0])) . '" class="relative z-1 rounded-md px-2.5 py-1 font-semibold ' . ($dark ? 'bg-mint text-navy hover:bg-white' : 'bg-mint-pale text-emerald hover:bg-emerald hover:text-white') . '">' . esc_html($category[0]->name) . '</a>';
if (!empty($show['date'])) $items[] = '<time datetime="' . esc_attr(get_the_date('c')) . '">' . esc_html(get_the_date()) . '</time>';
if (!empty($show['updated']) && get_the_modified_date('Ymd') > get_the_date('Ymd')) $items[] = fbt_word('Updated', true) . ' <time datetime="' . esc_attr(get_the_modified_date('c')) . '">' . esc_html(get_the_modified_date()) . '</time>';
if (!empty($show['time'])) $items[] = '' . fbt_icon('clock') . fbt_minutes() . ' ' . fbt_word('min read');
if (!empty($show['author'])) $items[] = '' . fbt_icon('user') . esc_html(get_the_author());
if ($items) echo '<p class="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm' . (empty($args['center']) ? '' : ' justify-center') . '">' . implode('', array_map(fn($item) => "<span class=\"inline-flex items-center gap-1.5\">$item</span>", $items)) . '</p>';
