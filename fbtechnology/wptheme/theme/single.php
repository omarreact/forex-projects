<?php
/**
 * One article. Everything lines up with the pages: banner, photo and text are as wide as "wrap".
 * What is shown: Site Panel > Blog > Article page.
 */
$blog = fbt_get('blog');
$show = $blog['post'];
get_header();
while (have_posts()) :
    the_post();
    $heads = $show['contents'] ? fbt_heads(get_the_content()) : [];
    $heads = count($heads) > 1 ? $heads : [];
    $photo = $show['image'] && has_post_thumbnail();
    get_template_part('parts/blog-top', null, ['title' => get_the_title(), 'intro' => $show['excerpt'] && has_excerpt() ? get_the_excerpt() : '', 'post' => get_post()]);
?>
<article class="wrap pt-[clamp(2rem,4vw,3.5rem)] pb-section">
  <?php if ($photo) the_post_thumbnail('full', ['class' => 'mb-[clamp(2rem,4vw,3.5rem)] aspect-21/9 w-full rounded-xl object-cover max-sm:aspect-16/10', 'loading' => 'eager', 'sizes' => '(max-width: 1320px) 94vw, 1280px']); ?>
  <div class="grid items-start gap-y-8<?php if ($heads || $show['share']) echo ' gap-x-[clamp(2.5rem,6vw,6rem)] md:grid-cols-[16rem_minmax(0,1fr)]'; ?>">
    <?php if ($heads || $show['share']) get_template_part('parts/article-side', null, compact('heads')); ?>
    <div class="min-w-0">
      <div class="prose"><?php the_content(); wp_link_pages(); ?></div>
      <?php get_template_part('parts/article-end'); ?>
      <?php if ($blog['back'] && ($home = (int) get_option('page_for_posts'))) : ?><p class="mt-10"><a href="<?php echo esc_url(get_permalink($home)); ?>" class="inline-flex items-center gap-2 font-semibold text-emerald hover:underline"><?php echo fbt_icon('arrow', 'rotate-180') . fbt_text($blog['back']); ?></a></p><?php endif; ?>
    </div>
  </div>
</article>
<?php
endwhile;
if ($blog['related']) {
    $terms = wp_get_post_categories(get_the_ID());
    $find = fn($more) => new WP_Query(['posts_per_page' => 3, 'post__not_in' => [get_the_ID()], 'ignore_sticky_posts' => true, 'no_found_rows' => true] + $more);
    $others = $find(['category__in' => $terms]);
    if (!$others->have_posts()) $others = $find([]);
    if ($others->have_posts()) {
        echo '<section class="relative bg-paper py-section"><div class="wrap"><h2 class="mb-8 text-h2">' . fbt_text($blog['more']) . '</h2><ul class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">';
        while ($others->have_posts()) { $others->the_post(); get_template_part('parts/card'); }
        echo '</ul></div></section>';
        wp_reset_postdata();
    }
}
get_footer();
