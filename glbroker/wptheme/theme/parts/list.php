<?php
/** The articles of this list, with links to its other pages. */
defined('ABSPATH') || exit;
$blog = glb_get('blog');
$lead = $blog['lead'] && !is_paged() && $GLOBALS['wp_query']->post_count > 1;
?>
<ul class="ps-rel-grid bl-list is-<?php echo min(3, max(1, (int) $blog['columns'])); ?>">
  <?php while (have_posts()) { the_post(); get_template_part('parts/card', null, ['lead' => $lead && $GLOBALS['wp_query']->current_post === 0]); } ?>
</ul>
<?php
$links = paginate_links(['type' => 'array', 'prev_text' => glb_word('Previous'), 'next_text' => glb_word('Next')]);
if ($links) echo '<nav class="bl-pages" aria-label="' . glb_word('Pages', true) . '">' . implode('', $links) . '</nav>';
