<?php
/** Category, date, reading time and author of an article, as chosen in Site Panel > Blog. */
defined('ABSPATH') || exit;
$blog = fbt_get('blog');
$items = [];
$category = get_the_category();
if ($blog['category'] && $category && $category[0]->slug !== 'uncategorized') $items[] = '<a href="' . esc_url(get_category_link($category[0])) . '" class="relative z-1 font-semibold text-emerald hover:underline">' . esc_html($category[0]->name) . '</a>';
if ($blog['date']) $items[] = '<time datetime="' . esc_attr(get_the_date('c')) . '">' . esc_html(get_the_date()) . '</time>';
if ($blog['time']) $items[] = max(1, (int) round(count(preg_split('/\s+/u', trim(wp_strip_all_tags(get_the_content())))) / 220)) . ' min read';
if ($blog['author']) $items[] = esc_html(get_the_author());
if ($items) echo '<p class="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">' . implode('', array_map(fn($item) => "<span>$item</span>", $items)) . '</p>';
