<?php
/** Tags of an article. Takes: class. */
defined('ABSPATH') || exit;
$tags = get_the_tags();
if (!$tags) return;
?>
<ul aria-label="<?php echo fxb_word('Tags', true); ?>" class="flex flex-wrap gap-2 <?php echo esc_attr($args['class'] ?? ''); ?>">
  <?php foreach ($tags as $tag) : ?><li><a href="<?php echo esc_url(get_tag_link($tag)); ?>" class="relative z-1 inline-block rounded-sm border border-card-line px-2.5 py-1 text-sm text-mist hover:border-cyan hover:text-cyan"><?php echo esc_html($tag->name); ?></a></li><?php endforeach; ?>
</ul>
