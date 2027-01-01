<?php
/**
 * One article. Everything lines up with the pages: banner, photo and text are as wide as "container".
 * What is shown: Site Panel > Blog > Article page.
 */
$blog = glb_get('blog');
$show = $blog['post'];
get_header();
while (have_posts()) :
    the_post();
    $heads = $show['contents'] ? glb_heads(get_the_content()) : [];
    $heads = count($heads) > 1 ? $heads : [];
    $side = $heads || $show['share'] || $show['help'];
    get_template_part('parts/blog-top', null, ['title' => get_the_title(), 'intro' => $show['excerpt'] && has_excerpt() ? get_the_excerpt() : '', 'post' => get_post()]);
?>
<div class="ps-progress" aria-hidden="true"><i></i></div>
<section class="section is-white ps-body"><div class="container">
  <?php if ($show['image'] && has_post_thumbnail()) : ?><figure class="ps-featured bl-featured"><?php the_post_thumbnail('full', ['class' => 'ps-featured-img', 'loading' => 'eager', 'sizes' => '(max-width: 1320px) 92vw, 1200px']); ?></figure><?php endif; ?>
  <div class="<?php echo $side ? 'ps-grid' : 'bl-full'; ?>">
    <article class="ps-article" data-article>
      <?php if ($heads) : ?><details class="ps-toc-mobile"><summary><?php echo glb_word('On this page', true); ?></summary><ol><?php foreach ($heads as $id => $text) echo '<li><a href="#' . esc_attr($id) . '">' . esc_html($text) . '</a></li>'; ?></ol></details><?php endif; ?>
      <div class="prose entry-content"><?php the_content(); wp_link_pages(); ?></div>
      <?php get_template_part('parts/article-end'); ?>
    </article>
    <?php if ($side) get_template_part('parts/article-side', null, compact('heads')); ?>
  </div>
</div></section>
<?php
endwhile;
if ($blog['related']) {
    $terms = wp_get_post_categories(get_the_ID());
    $find = fn($more) => new WP_Query(['posts_per_page' => 3, 'post__not_in' => [get_the_ID()], 'ignore_sticky_posts' => true, 'no_found_rows' => true] + $more);
    $others = $find(['category__in' => $terms]);
    if ($others->post_count < 2) $others = $find([]);
    if ($others->have_posts()) {
        echo '<section class="section is-paper ps-related"><div class="container"><div class="ps-rel-head"><h2 class="heading-h2">' . glb_text($blog['more']) . '</h2></div><ul class="ps-rel-grid bl-list is-' . min(3, $others->post_count) . '">';
        while ($others->have_posts()) { $others->the_post(); get_template_part('parts/card'); }
        echo '</ul></div></section>';
        wp_reset_postdata();
    }
}
get_footer();
