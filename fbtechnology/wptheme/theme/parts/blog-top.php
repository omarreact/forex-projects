<?php
/** Top of the blog, search and "not found": the banner of the site in its short form. */
defined('ABSPATH') || exit;
$blog = fbt_get('blog');
?>
<section class="relative isolate overflow-hidden bg-night pt-[clamp(7rem,9.5vw,9rem)] pb-[clamp(2.75rem,5vw,4.25rem)] text-haze [--heading:#fff]"<?php if (fbt_get('speed.waves')) echo ' data-waves'; ?>>
  <?php if ($blog['photo']) : ?>
  <div class="absolute inset-0 -z-1" aria-hidden="true">
    <picture>
      <?php if ($blog['photo_small']) : ?><source media="(max-width: 900px)" srcset="<?php echo esc_url(fbt_url($blog['photo_small'])); ?>"><?php endif; ?>
      <img src="<?php echo esc_url(fbt_url($blog['photo'])); ?>" width="1920" height="1080" alt="" fetchpriority="high" class="size-full object-cover">
    </picture>
    <div class="shade-banner absolute inset-0"></div>
  </div>
  <?php endif; ?>
  <div class="wrap">
    <h1 class="text-h1"><?php echo esc_html($args['title']); ?></h1>
    <?php if (!empty($args['intro'])) : ?><p class="mt-[1.4rem] max-w-[34rem] text-[1.2rem] leading-[1.55]"><?php echo fbt_text($args['intro']); ?></p><?php endif; ?>
    <?php if (!empty($args['button'])) : ?><div class="mt-8 flex flex-wrap gap-3"><a href="<?php echo esc_url(home_url('/')); ?>" class="btn">Home</a></div><?php endif; ?>
  </div>
</section>
