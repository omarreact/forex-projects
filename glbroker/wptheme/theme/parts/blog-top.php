<?php
/**
 * Top of the blog, its lists, an article, search and "not found": photo, color over it, title. Site Panel > Blog > Banner.
 * Takes: title, intro, post (an article: shows its data), button (a link to the home page).
 */
defined('ABSPATH') || exit;
$blog = glb_get('blog');
$hero = $blog['hero'];
$post = $args['post'] ?? null;
$home = (int) get_option('page_for_posts');
$small = $blog['photo_small'] ?: $blog['photo'];
$width = fn($file, $else) => preg_match('/-(\d+)x\d+\.\w+$/', $file, $m) ? $m[1] : $else;
$crumbs = [[glb_get('brand.alt'), home_url('/')]];
if ($home && !is_home() && !is_404()) $crumbs[] = [$blog['name'], get_permalink($home)];
$long = mb_strlen($args['title']);
?>
<section data-part="blog-hero" class="page-header tpl-page-header ps-header bl-hero is-<?php echo esc_attr($hero['height']); if ($hero['align'] === 'center') echo ' is-center'; ?>">
  <?php if ($blog['photo']) : ?><img src="<?php echo esc_url(glb_url($small)); ?>" srcset="<?php echo esc_url(glb_url($small)) . ' ' . $width($small, 960) . 'w, ' . esc_url(glb_url($blog['photo'])) . ' ' . $width($blog['photo'], 1920) . 'w'; ?>" sizes="100vw" width="1920" height="1080" alt="" fetchpriority="high" class="bl-hero-photo"><?php endif; ?>
  <div aria-hidden="true" class="bl-hero-shade" style="<?php echo esc_attr(glb_shade()); ?>"></div>
  <div class="container"><div class="page-header-content">
    <?php if ($hero['crumbs'] && !is_404()) : ?>
    <nav class="breadcrumb" aria-label="<?php echo glb_word('You are here', true); ?>"><div class="eyebrow-dot"></div><div class="mono-label is-tracked"><?php foreach ($crumbs as $i => [$name, $url]) echo ($i ? ' / ' : '') . '<a class="breadcrumb-link" href="' . esc_url($url) . '">' . glb_text($name) . '</a>'; if (!$post) echo ' / ' . esc_html(is_home() ? $blog['name'] : $args['title']); ?></div></nav>
    <?php endif; ?>
    <?php if ($post) get_template_part('parts/category', null, ['show' => $blog['post']]); ?>
    <h1 class="heading-h1 is-page<?php echo $long > 80 ? ' is-xlong' : ($long > 56 ? ' is-long' : ''); ?>"><?php echo esc_html($args['title']); ?></h1>
    <?php if (!empty($args['intro'])) : ?><p class="tpl-h1-note"><?php echo glb_text($args['intro']); ?></p><?php endif; ?>
    <?php if ($post) get_template_part('parts/meta', null, ['show' => $blog['post'], 'large' => true]); ?>
    <?php if (!empty($args['button'])) : ?><p class="bl-back"><a href="<?php echo esc_url(home_url('/')); ?>" class="ps-cta-btn"><?php echo glb_word('Home', true); ?></a></p><?php endif; ?>
  </div></div>
</section>
