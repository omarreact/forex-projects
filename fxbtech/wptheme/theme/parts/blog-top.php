<?php
/**
 * Top of the blog, its lists, an article, search and "not found": photo, color over it, title. Site Panel > Blog > Banner.
 * Takes: title, intro, post (an article: shows its data), button (a link to the home page).
 */
defined('ABSPATH') || exit;
$blog = fxb_get('blog');
$hero = $blog['hero'];
$post = $args['post'] ?? null;
$home = (int) get_option('page_for_posts');
$small = $blog['photo_small'] ?: $blog['photo'];
$center = $hero['align'] === 'center';
$height = ['small' => 'pt-[clamp(7.5rem,10vw,9rem)] pb-[clamp(2rem,3.5vw,3rem)]', 'large' => 'pt-[clamp(9.5rem,17vw,16rem)] pb-[clamp(4rem,9vw,8rem)]'][$hero['height']] ?? 'pt-[clamp(8.5rem,12vw,11rem)] pb-[clamp(3rem,5.5vw,5rem)]';
$link = 'text-pale hover:text-cyan';
$crumbs = [[fxb_word('Home'), home_url('/')]];
if ($home && !is_home() && !is_404()) $crumbs[] = [$blog['name'], get_permalink($home)];
?>
<section data-part="blog-hero" class="mt-[-98px] isolate overflow-hidden bg-night text-body text-pale max-md:-mt-21 <?php echo $height; ?>">
  <?php if ($blog['photo']) : ?>
  <img src="<?php echo esc_url(fxb_url($small)); ?>" srcset="<?php echo esc_url(fxb_url($small)); ?> <?php echo preg_match('/-(\d+)\.webp$/', $small, $w) ? $w[1] : 960; ?>w, <?php echo esc_url(fxb_url($blog['photo'])); ?> 1920w" sizes="100vw" width="1920" height="1080" alt="" fetchpriority="high" class="absolute inset-0 -z-2 size-full object-cover">
  <?php endif; ?>
  <div aria-hidden="true" class="absolute inset-0 -z-1" style="<?php echo esc_attr(fxb_shade()); ?>"></div>
  <div class="wrap relative z-1">
    <div class="max-w-[52rem]<?php if ($center) echo ' mx-auto text-center'; ?>">
      <?php if ($hero['crumbs'] && !is_404()) : ?>
      <nav aria-label="<?php echo fxb_word('You are here', true); ?>" class="mb-5 flex flex-wrap gap-x-2.5 gap-y-1 text-base<?php if ($center) echo ' justify-center'; ?>">
        <?php foreach ($crumbs as $i => [$name, $url]) : ?><?php if ($i) echo '<span aria-hidden="true">/</span>'; ?><a href="<?php echo esc_url($url); ?>" class="<?php echo $link; ?>"><?php echo fxb_text($name); ?></a><?php endforeach; ?>
        <?php if (!$post) : ?><span aria-hidden="true">/</span><span aria-current="page" class="text-steel"><?php echo esc_html(is_home() ? $blog['name'] : $args['title']); ?></span><?php endif; ?>
      </nav>
      <?php endif; ?>
      <?php if ($post) get_template_part('parts/meta', null, ['show' => $blog['post'], 'dark' => true, 'center' => $center]); ?>
      <h1 class="<?php echo $post ? 'text-h1-post' : 'text-h1'; ?> wrap-break-word"><?php echo esc_html($args['title']); ?></h1>
      <?php if (!empty($args['intro'])) : ?><p class="mt-5 max-w-160 text-lead<?php if ($center) echo ' mx-auto'; ?>"><?php echo fxb_text($args['intro']); ?></p><?php endif; ?>
      <?php if (!empty($args['button'])) : ?><p class="mt-8"><a href="<?php echo esc_url(home_url('/')); ?>" class="btn bg-cyan text-night hover:bg-cyan-light"><?php echo fxb_word('Home', true); ?></a></p><?php endif; ?>
    </div>
  </div>
</section>
