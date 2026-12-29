<?php
/** Top of lists of articles, search and "not found": the banner of the inner pages in its short form. */
defined('ABSPATH') || exit;
$blog = glf_get('blog');
$home = (int) get_option('page_for_posts');
?>
<section data-dark<?php if (glf_get('speed.candles')) echo ' data-candle-banner'; ?> class="banner">
  <?php if ($blog['photo']) : ?>
  <div aria-hidden="true" class="absolute inset-0 -z-2"><img src="<?php echo esc_url(glf_url($blog['photo_small'] ?: $blog['photo'])); ?>"<?php if ($blog['photo_small']) echo ' srcset="' . esc_url(glf_url($blog['photo_small'])) . ' 960w, ' . esc_url(glf_url($blog['photo'])) . ' 1920w" sizes="(max-width: 900px) 70vw, 100vw"'; ?> width="1920" height="1080" alt="" fetchpriority="high" class="inline-block size-full object-cover"></div>
  <?php endif; ?>
  <div class="wrap relative grid grid-cols-[minmax(0,52rem)] items-center gap-y-10 gap-x-gutter pb-[clamp(2.5rem,4vw,3.5rem)] z-1">
    <div>
      <nav aria-label="You are here" class="flex mb-6 flex-wrap gap-y-1 gap-x-[.65rem] text-base-sm leading-[1.5]">
        <a href="<?php echo esc_url(home_url('/')); ?>" class="py-[.15rem] text-pale hover:text-white hover:underline">Home</a>
        <?php if ($home && !is_404()) : ?><a href="<?php echo esc_url(get_permalink($home)); ?>" class="py-[.15rem] text-pale hover:text-white hover:underline before:mr-[.65rem] before:text-crumb before:content-['/']"><?php echo glf_text($blog['name']); ?></a><?php endif; ?>
      </nav>
      <h1 class="text-[clamp(2.1rem,3.6vw,3.1rem)] leading-[1.07] tracking-[-.032em] text-left text-white"><?php echo esc_html($args['title']); ?></h1>
      <?php if (!empty($args['intro'])) : ?><p class="mt-[1.4rem] max-w-160 text-lead leading-[1.6] text-left"><?php echo glf_text($args['intro']); ?></p><?php endif; ?>
      <?php if (!empty($args['button'])) : ?><div class="flex mt-8 flex-wrap gap-3"><a href="<?php echo esc_url(home_url('/')); ?>" class="btn bg-cobalt px-[1.4rem] hover:bg-cobalt-dark">Home</a></div><?php endif; ?>
    </div>
  </div>
</section>
