<?php
/** Search in the articles. */
defined('ABSPATH') || exit;
?>
<form action="<?php echo esc_url(home_url('/')); ?>" role="search" class="relative w-full max-w-80 max-sm:max-w-none">
  <input type="hidden" name="post_type" value="post">
  <input type="search" name="s" value="<?php echo esc_attr(get_search_query()); ?>" placeholder="<?php echo fxb_word('Search articles', true); ?>" aria-label="<?php echo fxb_word('Search articles', true); ?>" class="min-h-12 w-full rounded-sm border border-card-line bg-night py-2.5 pr-12 pl-4 text-base text-frost">
  <button type="submit" aria-label="<?php echo fxb_word('Search', true); ?>" class="absolute inset-y-0 right-0 grid w-12 place-items-center text-cyan"><?php echo fxb_icon('search'); ?></button>
</form>
