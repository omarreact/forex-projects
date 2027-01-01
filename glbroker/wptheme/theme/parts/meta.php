<?php
/** Data of an article: author, date, last change, reading time. Takes: show (the switches: Site Panel > Blog), large (on the banner). */
defined('ABSPATH') || exit;
$show = $args['show'] ?? glb_get('blog');
$items = [];
if (!empty($show['date'])) $items[] = '<time datetime="' . esc_attr(get_the_date('c')) . '">' . esc_html(get_the_date()) . '</time>';
if (!empty($show['updated']) && get_the_modified_date('Ymd') > get_the_date('Ymd')) $items[] = glb_word('Updated', true) . ' <time datetime="' . esc_attr(get_the_modified_date('c')) . '">' . esc_html(get_the_modified_date()) . '</time>';
if (!empty($show['time'])) $items[] = glb_minutes() . ' ' . glb_word('min read');
$author = empty($show['author']) ? '' : get_the_author();
if (!$items && !$author) return;
if (empty($args['large'])) {
    echo '<small class="bl-meta">' . implode(' · ', array_merge($items, $author ? [esc_html($author)] : [])) . '</small>';
    return;
}
echo '<div class="ps-meta">' . ($author ? '<span class="ps-avatar" aria-hidden="true">' . esc_html(glb_initials($author)) . '</span>' : '') . '<span class="ps-by">' . ($author ? '<b>' . esc_html($author) . '</b>' : '') . ($items ? '<small>' . implode(' · ', $items) . '</small>' : '') . '</span></div>';
