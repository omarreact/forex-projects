<?php
/** Under the text of an article: tags, author, previous and next. */
defined('ABSPATH') || exit;
$show = glb_get('blog.post');
$back = glb_get('blog.back');
$home = (int) get_option('page_for_posts');
$about = get_the_author_meta('description');
$before = $show['nav'] ? get_previous_post() : null;
$after = $show['nav'] ? get_next_post() : null;
?>
<footer class="ps-foot">
  <?php if ($show['tags']) get_template_part('parts/tags', null, ['label' => glb_word('Tags')]); ?>
  <?php if ($show['author_box']) : ?><div class="ps-author"><span class="ps-avatar is-lg" aria-hidden="true"><?php echo esc_html(glb_initials(get_the_author())); ?></span><div><small><?php echo glb_word('Written by', true); ?></small><b><?php the_author(); ?></b><?php if ($about) echo '<p>' . esc_html($about) . '</p>'; ?></div></div><?php endif; ?>
  <?php if ($before || $after) : ?><nav class="ps-nav" aria-label="<?php echo glb_word('More articles', true); ?>"><?php
    if ($before) echo '<a class="ps-nav-a" href="' . esc_url(get_permalink($before)) . '"><small>' . glb_icon('back') . glb_word('Previous article', true) . '</small><b>' . esc_html(get_the_title($before)) . '</b></a>';
    if ($after) echo '<a class="ps-nav-a is-next" href="' . esc_url(get_permalink($after)) . '"><small>' . glb_word('Next article', true) . glb_icon('arrow') . '</small><b>' . esc_html(get_the_title($after)) . '</b></a>';
  ?></nav><?php endif; ?>
  <?php if ($back && $home) : ?><p class="bl-back"><a class="ps-more" href="<?php echo esc_url(get_permalink($home)); ?>"><?php echo glb_icon('back') . glb_text($back); ?></a></p><?php endif; ?>
</footer>
