<?php
/** Beside an article: its contents, the share links and the help box. Takes: heads. */
defined('ABSPATH') || exit;
$show = glb_get('blog.post');
$help = glb_get('header.help');
$icons = ['LinkedIn' => 'M5 9v10M5 5.5v.01M9 19v-6a3 3 0 0 1 6 0v6M9 13v6', 'X' => 'M5 5l14 14M19 5L5 19', 'Facebook' => 'M14 8h2V5h-2a4 4 0 0 0-4 4v2H8v3h2v6h3v-6h2.5l.5-3h-3V9a1 1 0 0 1 1-1z', 'WhatsApp' => 'M5 19l1.2-3.6A7.5 7.5 0 1 1 9 18.3L5 19z'];
$draw = fn($path) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' . $path . '"/></svg>';
$mark = function ($name) use ($icons, $draw) {
    if (isset($icons[$name])) return $draw($icons[$name]);
    $brand = glb_json('social')[strtolower($name)];
    return sprintf('<svg viewBox="%s" aria-hidden="true" style="fill:currentColor;stroke:none"><path d="%s"/></svg>', $brand['box'], $brand['path']);
};
?>
<aside class="ps-side" aria-label="<?php echo glb_word('About this article', true); ?>">
  <?php if ($args['heads']) : ?><nav class="ps-box ps-toc" aria-label="<?php echo glb_word('On this page', true); ?>" data-contents><b class="ps-box-t"><?php echo glb_word('On this page', true); ?></b><ol><?php foreach ($args['heads'] as $id => $text) echo '<li><a href="#' . esc_attr($id) . '">' . esc_html($text) . '</a></li>'; ?></ol></nav><?php endif; ?>
  <?php if ($show['share']) : ?><div class="ps-box ps-share-box"><b class="ps-box-t"><?php echo glb_word('Share', true); ?></b><div class="ps-shares"><?php foreach (glb_share_links(get_post()) as $name => $url) echo '<a class="ps-share" target="_blank" rel="noopener noreferrer" href="' . esc_url($url) . '" aria-label="' . glb_word('Share on', true) . ' ' . $name . '">' . $mark($name) . '</a>'; ?><button type="button" class="ps-share" data-copy="<?php the_permalink(); ?>" data-done="<?php echo glb_word('Link copied', true); ?>" aria-label="<?php echo glb_word('Copy link', true); ?>"><?php echo $draw('M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'); ?></button></div></div><?php endif; ?>
  <?php if ($show['help']) : ?><div class="ps-box ps-cta"><i class="ps-cta-ic"><?php echo glb_icon('launch'); ?></i><b><?php echo glb_text($help['title']); ?></b><p><?php echo glb_text($help['text']); ?></p><?php if ($help['label']) : ?><a href="<?php echo esc_url(glb_url($help['url'])); ?>" class="ps-cta-btn"><?php echo glb_text($help['label']) . ' ' . glb_icon('arrow'); ?></a><?php endif; ?></div><?php endif; ?>
</aside>
