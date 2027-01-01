<?php
/** Search in the articles. */
defined('ABSPATH') || exit;
?>
<form action="<?php echo esc_url(home_url('/')); ?>" role="search" class="bl-search">
  <input type="hidden" name="post_type" value="post">
  <input type="search" name="s" value="<?php echo esc_attr(get_search_query()); ?>" placeholder="<?php echo glb_word('Search articles', true); ?>" aria-label="<?php echo glb_word('Search articles', true); ?>">
  <button type="submit" aria-label="<?php echo glb_word('Search', true); ?>"><?php echo glb_icon('search'); ?></button>
</form>
