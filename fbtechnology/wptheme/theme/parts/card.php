<?php
/** One article in a list. */
defined('ABSPATH') || exit;
$blog = fbt_get('blog');
?>
<li class="group relative flex flex-col overflow-hidden rounded-xl border border-line bg-white">
  <?php if (has_post_thumbnail()) : ?>
  <div class="aspect-16/10 overflow-hidden bg-paper"><?php the_post_thumbnail('medium_large', ['class' => 'size-full object-cover transition-transform duration-600 group-hover:scale-105', 'alt' => '', 'sizes' => '(max-width: 640px) 92vw, (max-width: 1100px) 46vw, 400px']); ?></div>
  <?php endif; ?>
  <div class="flex grow flex-col p-[clamp(1.25rem,2vw,1.75rem)]">
    <?php get_template_part('parts/meta'); ?>
    <h2 class="text-h3"><a href="<?php the_permalink(); ?>" class="after:absolute after:inset-0 hover:text-emerald"><?php the_title(); ?></a></h2>
    <?php if ($blog['excerpt']) : ?><p class="mt-2.5 text-base"><?php echo esc_html(wp_trim_words(get_the_excerpt(), 22)); ?></p><?php endif; ?>
    <?php if ($blog['read']) : ?><span class="mt-auto inline-flex items-center gap-2 pt-5 font-semibold text-emerald" aria-hidden="true"><?php echo fbt_text($blog['read']) . fbt_icon('arrow', 'transition-transform group-hover:translate-x-1'); ?></span><?php endif; ?>
  </div>
</li>
