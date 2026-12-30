<?php
/** One article in a list. Takes: lead (the large first one). What it shows: Site Panel > Blog > List of articles. */
defined('ABSPATH') || exit;
$blog = glf_get('blog');
$lead = !empty($args['lead']);
$photo = $blog['image'] && has_post_thumbnail();
?>
<li class="group relative flex flex-col overflow-hidden rounded-xl border border-line bg-white transition-shadow duration-300 hover:shadow-[0_18px_44px_#0A10331F]<?php if ($lead) echo ' col-span-full' . ($photo ? ' md:grid md:grid-cols-[1.25fr_1fr]' : ''); ?>">
  <?php if ($photo) : ?>
  <div class="aspect-16/10 overflow-hidden bg-mist<?php if ($lead) echo ' md:aspect-auto md:min-h-96'; ?>"><?php the_post_thumbnail('full', ['class' => 'size-full object-cover transition-transform duration-700 group-hover:scale-105', 'alt' => '', 'sizes' => $lead ? '(max-width: 900px) 92vw, 710px' : '(max-width: 640px) 92vw, (max-width: 1100px) 46vw, 620px'] + ($lead ? ['loading' => 'eager'] : [])); ?></div>
  <?php endif; ?>
  <div class="flex grow flex-col <?php echo $lead ? 'justify-center p-[clamp(1.35rem,3.5vw,3rem)]' : 'p-[clamp(1.25rem,2vw,1.75rem)]'; ?>">
    <?php get_template_part('parts/meta', null, ['show' => $blog]); ?>
    <h3 class="<?php echo $lead ? 'text-[clamp(1.6rem,2.3vw,2.1rem)] leading-[1.15]' : 'text-h3'; ?>"><a href="<?php the_permalink(); ?>" class="after:absolute after:inset-0 hover:text-cobalt"><?php the_title(); ?></a></h3>
    <?php if ($blog['excerpt']) : ?><p class="mt-3 text-base"><?php echo esc_html(wp_trim_words(get_the_excerpt(), max(5, (int) $blog['words']) * ($lead ? 2 : 1))); ?></p><?php endif; ?>
    <?php if ($blog['tags']) get_template_part('parts/tags', null, ['class' => 'mt-4']); ?>
    <?php if ($blog['read']) : ?><span class="inline-flex items-center gap-2 pt-5 font-semibold text-cobalt<?php if (!$lead) echo ' mt-auto'; ?>" aria-hidden="true"><?php echo glf_text($blog['read']) . glf_icon('arrow', 'transition-transform group-hover:translate-x-1'); ?></span><?php endif; ?>
  </div>
</li>
