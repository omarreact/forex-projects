<?php
/** Lists of articles: the blog, a category, a tag, a month, search results. */
$blog = fbt_get('blog');
if (is_search()) {
    $title = sprintf($blog['search_title'], get_search_query(false));
    $intro = '';
} elseif (is_archive()) {
    $title = wp_strip_all_tags(get_the_archive_title());
    $title = preg_replace('/^[^:]+:\s*/', '', $title);
    $intro = wp_strip_all_tags(get_the_archive_description());
} else {
    $title = $blog['title'];
    $intro = $blog['intro'];
}
$columns = ['1' => '', '2' => 'sm:grid-cols-2', '3' => 'sm:grid-cols-2 lg:grid-cols-3'][(string) $blog['columns']] ?? 'sm:grid-cols-2 lg:grid-cols-3';
get_header();
get_template_part('parts/blog-top', null, compact('title', 'intro'));
?>
<section class="py-section">
  <div class="wrap">
  <?php if (have_posts()) : ?>
    <ul class="grid gap-5 <?php echo $columns; ?>">
      <?php while (have_posts()) { the_post(); get_template_part('parts/card'); } ?>
    </ul>
    <?php
    $links = paginate_links(['type' => 'array', 'prev_text' => 'Previous', 'next_text' => 'Next']);
    if ($links) echo '<nav class="mt-12 flex flex-wrap justify-center gap-2 [&_.current]:border-emerald [&_.current]:bg-emerald [&_.current]:text-white" aria-label="Pages">' . implode('', array_map(fn($link) => str_replace('page-numbers', 'page-numbers chip max-sm:grow-0', $link), $links)) . '</nav>';
    ?>
  <?php else : ?>
    <p class="text-lead"><?php echo fbt_text(is_search() ? $blog['search_empty'] : $blog['empty']); ?></p>
    <?php if (is_search()) : ?>
    <form action="<?php echo esc_url(home_url('/')); ?>" class="mt-6 flex max-w-[34rem] gap-3 max-sm:flex-wrap" role="search">
      <input type="search" name="s" value="<?php echo esc_attr(get_search_query()); ?>" aria-label="Search" class="min-h-12 w-full rounded-md border border-slate bg-white px-3.5 py-2.5 text-base text-navy">
      <button type="submit" class="btn">Search</button>
    </form>
    <?php endif; ?>
  <?php endif; ?>
  </div>
</section>
<?php
get_footer();
