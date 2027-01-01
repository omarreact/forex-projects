<?php
/** Under the text of an article: tags, author, previous and next. */
defined('ABSPATH') || exit;
$show = fxb_get('blog.post');
$about = get_the_author_meta('description');
$near = $show['nav'] ? array_filter([fxb_word('Previous article') => get_previous_post(), fxb_word('Next article') => get_next_post()]) : [];
if ($show['tags']) get_template_part('parts/tags', null, ['class' => 'mt-10']);
if ($show['author_box']) : ?>
<div class="mt-10 flex items-start gap-5 rounded-xl border border-card-line bg-card p-[clamp(1.25rem,2.5vw,2rem)]">
  <span aria-hidden="true" class="grid size-14 shrink-0 place-items-center rounded-full bg-cyan font-heading text-h3 font-medium text-ink"><?php echo esc_html(mb_strtoupper(mb_substr(get_the_author(), 0, 1))); ?></span>
  <div><p class="text-sm"><?php echo fxb_word('Written by', true); ?></p><p class="font-heading font-medium text-frost"><?php the_author(); ?></p><?php if ($about) : ?><p class="mt-1.5 text-base"><?php echo esc_html($about); ?></p><?php endif; ?></div>
</div>
<?php endif;
if ($near) : ?>
<nav aria-label="<?php echo fxb_word('More articles', true); ?>" class="mt-10 grid gap-5 sm:grid-cols-2">
  <?php foreach ($near as $label => $post) : ?>
  <a href="<?php echo esc_url(get_permalink($post)); ?>" class="rounded-xl border border-card-line p-5 hover:border-cyan<?php if ($label === fxb_word('Next article')) echo ' sm:col-start-2 sm:text-right'; ?>"><span class="text-sm"><?php echo $label; ?></span><b class="mt-1 block font-heading font-medium text-frost"><?php echo esc_html(get_the_title($post)); ?></b></a>
  <?php endforeach; ?>
</nav>
<?php endif;
