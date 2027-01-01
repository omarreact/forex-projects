<?php
/** Under the text of an article: tags, author, previous and next. */
defined('ABSPATH') || exit;
$show = glf_get('blog.post');
$about = get_the_author_meta('description');
$near = $show['nav'] ? array_filter([glf_word('Previous article') => get_previous_post(), glf_word('Next article') => get_next_post()]) : [];
if ($show['tags']) get_template_part('parts/tags', null, ['class' => 'mt-10']);
if ($show['author_box']) : ?>
<div class="mt-10 flex items-start gap-5 rounded-xl bg-mist p-[clamp(1.25rem,2.5vw,2rem)]">
  <span aria-hidden="true" class="grid size-14 shrink-0 place-items-center rounded-full bg-cobalt text-h3 font-semibold text-white"><?php echo esc_html(mb_strtoupper(mb_substr(get_the_author(), 0, 1))); ?></span>
  <div><p class="text-sm"><?php echo glf_word('Written by', true); ?></p><p class="font-semibold text-midnight"><?php the_author(); ?></p><?php if ($about) : ?><p class="mt-1.5 text-base"><?php echo esc_html($about); ?></p><?php endif; ?></div>
</div>
<?php endif;
if ($near) : ?>
<nav aria-label="<?php echo glf_word('More articles', true); ?>" class="mt-10 grid gap-5 sm:grid-cols-2">
  <?php foreach ($near as $label => $post) : ?>
  <a href="<?php echo esc_url(get_permalink($post)); ?>" class="rounded-xl border border-line p-5 hover:border-cobalt<?php if ($label === glf_word('Next article')) echo ' sm:col-start-2 sm:text-right'; ?>"><span class="text-sm"><?php echo $label; ?></span><b class="mt-1 block font-semibold text-midnight"><?php echo esc_html(get_the_title($post)); ?></b></a>
  <?php endforeach; ?>
</nav>
<?php endif;
