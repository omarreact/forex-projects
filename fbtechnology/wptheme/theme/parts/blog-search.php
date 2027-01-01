<?php
/** Search in the articles. */
defined('ABSPATH') || exit;
?>
<form action="<?php echo esc_url(home_url('/')); ?>" role="search" class="relative w-full max-w-80 max-sm:max-w-none">
  <input type="hidden" name="post_type" value="post">
  <input type="search" name="s" value="<?php echo esc_attr(get_search_query()); ?>" placeholder="<?php echo fbt_word('Search articles', true); ?>" aria-label="<?php echo fbt_word('Search articles', true); ?>" class="min-h-12 w-full rounded-md border border-line bg-white py-2.5 pr-12 pl-4 text-base text-navy">
  <button type="submit" aria-label="<?php echo fbt_word('Search', true); ?>" class="absolute inset-y-0 right-0 grid w-12 place-items-center text-emerald"><?php echo fbt_icon('search'); ?></button>
</form>
