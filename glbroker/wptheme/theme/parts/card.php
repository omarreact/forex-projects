<?php
/** One article in a list. Takes: lead (the large first one). What it shows: Site Panel > Blog > List of articles. */
defined('ABSPATH') || exit;
$blog = glb_get('blog');
$lead = !empty($args['lead']);
$photo = $blog['image'] && has_post_thumbnail();
?>
<li class="ps-card bl-card<?php if ($lead) echo ' bl-lead' . ($photo ? ' has-photo' : ''); ?>">
  <?php if ($photo) : ?><span class="ps-card-ph"><?php the_post_thumbnail('full', ['class' => 'ps-card-img', 'alt' => '', 'sizes' => $lead ? '(max-width: 991px) 92vw, 700px' : '(max-width: 640px) 92vw, (max-width: 991px) 46vw, 420px'] + ($lead ? ['loading' => 'eager'] : [])); ?></span><?php endif; ?>
  <div class="ps-card-b">
    <?php get_template_part('parts/category', null, ['show' => $blog, 'small' => true]); ?>
    <h3 class="bl-card-t"><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h3>
    <?php if ($blog['excerpt']) : ?><p class="bl-card-x"><?php echo esc_html(wp_trim_words(get_the_excerpt(), max(5, (int) $blog['words']) * ($lead ? 2 : 1))); ?></p><?php endif; ?>
    <?php get_template_part('parts/meta', null, ['show' => $blog]); ?>
    <?php if ($blog['tags']) get_template_part('parts/tags'); ?>
    <?php if ($blog['read']) : ?><span class="ps-more" aria-hidden="true"><?php echo glb_text($blog['read']) . ' ' . glb_icon('arrow'); ?></span><?php endif; ?>
  </div>
</li>
