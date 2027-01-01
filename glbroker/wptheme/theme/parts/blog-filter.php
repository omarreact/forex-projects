<?php
/** Above the list of articles: its title, the categories and a search field. */
defined('ABSPATH') || exit;
$blog = glb_get('blog');
$filter = $blog['filter'] ? glb_blog_filter() : [];
if (!$filter && !$blog['search'] && !$blog['list']) return;
?>
<div class="bl-top">
  <?php if ($blog['list']) : ?><h2 class="heading-h2"><?php echo glb_text($blog['list']); ?></h2><?php endif; ?>
  <?php if ($filter) : ?><nav aria-label="<?php echo glb_word('Categories', true); ?>" class="bl-filter"><?php foreach ($filter as [$name, $url, $on]) echo '<a href="' . esc_url($url) . '" class="ps-tag"' . ($on ? ' aria-current="page"' : '') . '>' . esc_html($name) . '</a>'; ?></nav><?php endif; ?>
  <?php if ($blog['search']) get_template_part('parts/blog-search'); ?>
</div>
