<?php
/** Beside an article: its contents and the share links. Takes: heads. */
defined('ABSPATH') || exit;
$show = fxb_get('blog.post');
$title = 'mb-3 font-heading text-[1.1rem] font-medium text-frost';
?>
<aside class="grid gap-9 text-base md:sticky md:top-32 max-md:border-b max-md:border-card-line max-md:pb-7">
  <?php if ($args['heads']) : ?>
  <nav aria-label="<?php echo fxb_word('On this page', true); ?>" data-contents>
    <p class="<?php echo $title; ?>"><?php echo fxb_word('On this page', true); ?></p>
    <ol class="grid border-l-2 border-card-line">
      <?php foreach ($args['heads'] as $id => $text) : ?><li><a href="#<?php echo esc_attr($id); ?>" class="contents-link block"><?php echo esc_html($text); ?></a></li><?php endforeach; ?>
    </ol>
  </nav>
  <?php endif; ?>
  <?php if ($show['share']) : ?>
  <div>
    <p class="<?php echo $title; ?>"><?php echo fxb_word('Share this article', true); ?></p>
    <ul class="flex flex-wrap gap-2">
      <?php foreach (fxb_share_links(get_post()) as $name => $url) : ?><li><a href="<?php echo esc_url($url); ?>" target="_blank" rel="noopener" class="inline-flex min-h-10 items-center rounded-sm border border-card-line px-3 text-sm font-semibold text-frost hover:border-cyan hover:text-cyan"><?php echo $name; ?></a></li><?php endforeach; ?>
      <li><button type="button" data-copy="<?php the_permalink(); ?>" data-done="<?php echo fxb_word('Copied', true); ?>" class="inline-flex min-h-10 items-center gap-1.5 rounded-sm bg-raised px-3 text-sm font-semibold text-cyan hover:bg-cyan hover:text-ink"><span><?php echo fxb_word('Copy link', true); ?></span></button></li>
    </ul>
  </div>
  <?php endif; ?>
</aside>
