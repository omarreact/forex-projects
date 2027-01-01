<?php
/** Tags of an article. Takes: label (a word in front). */
defined('ABSPATH') || exit;
$tags = get_the_tags();
if (!$tags) return;
echo '<div class="ps-tags" aria-label="' . glb_word('Tags', true) . '">' . (empty($args['label']) ? '' : '<span class="ps-tags-l">' . esc_html($args['label']) . '</span>') . implode('', array_map(fn($tag) => '<a class="ps-tag" href="' . esc_url(get_tag_link($tag)) . '">' . esc_html($tag->name) . '</a>', $tags)) . '</div>';
