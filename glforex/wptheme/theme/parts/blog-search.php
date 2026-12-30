<?php
/** Search in the articles. */
defined('ABSPATH') || exit;
?>
<form action="<?php echo esc_url(home_url('/')); ?>" role="search" class="relative w-full max-w-80 max-sm:max-w-none">
  <input type="hidden" name="post_type" value="post">
  <input type="search" name="s" value="<?php echo esc_attr(get_search_query()); ?>" placeholder="Search articles" aria-label="Search articles" class="min-h-12 w-full rounded-sm border border-line bg-white py-2.5 pr-12 pl-4 text-base text-midnight">
  <button type="submit" aria-label="Search" class="absolute inset-y-0 right-0 grid w-12 place-items-center text-cobalt"><?php echo glf_icon('search'); ?></button>
</form>
