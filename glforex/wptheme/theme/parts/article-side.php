<?php
/** Beside an article: its contents and the share links. Takes: heads. */
defined('ABSPATH') || exit;
$show = glf_get('blog.post');
$title = 'mb-3 text-base font-semibold text-midnight';
?>
<aside class="grid gap-9 text-base md:sticky md:top-30 max-md:border-b max-md:border-line max-md:pb-7">
  <?php if ($args['heads']) : ?>
  <nav aria-label="<?php echo glf_word('On this page', true); ?>" data-contents>
    <p class="<?php echo $title; ?>"><?php echo glf_word('On this page', true); ?></p>
    <ol class="border-l border-line">
      <?php foreach ($args['heads'] as $id => $text) : ?><li><a href="#<?php echo esc_attr($id); ?>" class="-ml-px block border-l-2 border-transparent py-1.5 pl-4 leading-snug text-ink hover:text-cobalt aria-[current]:border-cobalt aria-[current]:font-semibold aria-[current]:text-cobalt"><?php echo esc_html($text); ?></a></li><?php endforeach; ?>
    </ol>
  </nav>
  <?php endif; ?>
  <?php if ($show['share']) : ?>
  <div>
    <p class="<?php echo $title; ?>"><?php echo glf_word('Share this article', true); ?></p>
    <ul class="flex flex-wrap gap-2">
      <?php foreach (glf_share_links(get_post()) as $name => $url) : ?><li><a href="<?php echo esc_url($url); ?>" target="_blank" rel="noopener" class="inline-flex min-h-10 items-center rounded-sm border border-line px-3 text-sm font-semibold text-midnight hover:border-cobalt hover:text-cobalt"><?php echo $name; ?></a></li><?php endforeach; ?>
      <li><button type="button" data-copy="<?php the_permalink(); ?>" data-done="<?php echo glf_word('Copied', true); ?>" class="inline-flex min-h-10 items-center gap-1.5 rounded-sm bg-mist px-3 text-sm font-semibold text-cobalt hover:bg-cobalt hover:text-white"><span><?php echo glf_word('Copy link', true); ?></span></button></li>
    </ul>
  </div>
  <?php endif; ?>
</aside>
