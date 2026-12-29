<?php
/** One article. */
$blog = fbt_get('blog');
get_header();
while (have_posts()) :
    the_post();
    $home = (int) get_option('page_for_posts');
?>
<article>
  <header class="bg-paper pt-[clamp(7rem,9.5vw,9rem)] pb-[clamp(2rem,4vw,3.25rem)]">
    <div class="mx-auto w-[min(46rem,100%-2.5rem)]">
      <?php if ($home && $blog['back']) : ?><a href="<?php echo esc_url(get_permalink($home)); ?>" class="mb-6 inline-flex items-center gap-2 font-semibold text-emerald hover:underline"><?php echo fbt_icon('arrow', 'rotate-180') . fbt_text($blog['back']); ?></a><?php endif; ?>
      <?php get_template_part('parts/meta'); ?>
      <h1 class="text-h2-large"><?php the_title(); ?></h1>
    </div>
  </header>
  <?php if (has_post_thumbnail()) : ?>
  <div class="bg-linear-to-b from-paper from-50% to-white to-50%"><div class="mx-auto w-[min(64rem,100%-2.5rem)]"><?php the_post_thumbnail('large', ['class' => 'aspect-16/9 w-full rounded-xl object-cover', 'loading' => 'eager', 'fetchpriority' => 'high', 'sizes' => '(max-width: 1100px) 92vw, 1024px']); ?></div></div>
  <?php endif; ?>
  <div class="prose mx-auto w-[min(46rem,100%-2.5rem)] pt-[clamp(2rem,4vw,3.25rem)] pb-section">
    <?php the_content(); wp_link_pages(); ?>
  </div>
</article>
<?php
endwhile;
if ($blog['related']) {
    $terms = wp_get_post_categories(get_the_ID());
    $others = new WP_Query(['posts_per_page' => 3, 'post__not_in' => [get_the_ID()], 'ignore_sticky_posts' => true, 'no_found_rows' => true] + ($terms ? ['category__in' => $terms] : []));
    if ($others->have_posts()) {
        echo '<section class="bg-paper py-section"><div class="wrap"><h2 class="mb-8 text-h2">' . fbt_text($blog['more']) . '</h2><ul class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">';
        while ($others->have_posts()) { $others->the_post(); get_template_part('parts/card'); }
        echo '</ul></div></section>';
        wp_reset_postdata();
    }
}
get_footer();
