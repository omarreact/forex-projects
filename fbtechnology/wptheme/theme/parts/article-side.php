<?php
/** Beside an article: its contents and the share links. Takes: heads. */
defined('ABSPATH') || exit;
$show = fbt_get('blog.post');
$title = 'mb-3 text-base font-semibold text-navy';
?>
<aside class="grid gap-9 text-base md:sticky md:top-30 max-md:border-b max-md:border-line max-md:pb-7">
  <?php if ($args['heads']) : ?>
  <nav aria-label="<?php echo fbt_word('On this page', true); ?>" data-contents>
    <p class="<?php echo $title; ?>"><?php echo fbt_word('On this page', true); ?></p>
    <ol class="border-l border-line">
      <?php foreach ($args['heads'] as $id => $text) : ?><li><a href="#<?php echo esc_attr($id); ?>" class="-ml-px block border-l-2 border-transparent py-1.5 pl-4 leading-snug text-ink hover:text-emerald aria-[current]:border-emerald aria-[current]:font-semibold aria-[current]:text-emerald"><?php echo esc_html($text); ?></a></li><?php endforeach; ?>
    </ol>
  </nav>
  <?php endif; ?>
  <?php if ($show['share']) : ?>
  <div>
    <p class="<?php echo $title; ?>"><?php echo fbt_word('Share this article', true); ?></p>
    <ul class="flex flex-wrap gap-2">
      <?php foreach (fbt_share_links(get_post()) as $name => $url) : ?><li><a href="<?php echo esc_url($url); ?>" target="_blank" rel="noopener" class="inline-flex min-h-10 items-center rounded-md border border-line px-3 text-sm font-semibold text-navy hover:border-emerald hover:text-emerald"><?php echo $name; ?></a></li><?php endforeach; ?>
      <li><button type="button" data-copy="<?php the_permalink(); ?>" data-done="<?php echo fbt_word('Copied', true); ?>" class="inline-flex min-h-10 items-center gap-1.5 rounded-md bg-paper px-3 text-sm font-semibold text-emerald hover:bg-emerald hover:text-white"><span><?php echo fbt_word('Copy link', true); ?></span></button></li>
    </ul>
  </div>
  <?php endif; ?>
</aside>
