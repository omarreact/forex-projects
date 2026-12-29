<?php
/**
 * Lists of articles: the blog, a category, a tag, a month, search results.
 * The blog itself is the page "Blog", made of sections like any other page. The articles come after its first section.
 */
$blog = glf_get('blog');
$page_id = (int) get_option('page_for_posts');
$sections = is_home() && !is_paged() && $page_id ? get_post($page_id)->post_content : '';
get_header();

if (trim($sections)) {
    $parts = preg_split('/(?=<!-- wp:glf\/section)/', $sections, 3, PREG_SPLIT_NO_EMPTY);
    $rest = implode('', array_slice($parts, 1));
    glf_content($parts[0]);
    if (have_posts()) {
        echo '<section class="relative bg-white py-section" id="articles"><div class="wrap"><h2 class="mb-[clamp(2.25rem,4vw,3.5rem)] text-h2">' . glf_text($blog['list']) . '</h2>';
        get_template_part('parts/list');
        echo '</div></section>';
    }
    glf_content($rest);
    get_footer();
    return;
}

if (is_search()) {
    $title = sprintf($blog['search_title'], get_search_query(false));
    $intro = '';
} elseif (is_archive()) {
    $title = preg_replace('/^[^:]+:\s*/', '', wp_strip_all_tags(get_the_archive_title()));
    $intro = wp_strip_all_tags(get_the_archive_description());
} else {
    $title = $blog['list'];
    $intro = '';
}
get_template_part('parts/blog-top', null, compact('title', 'intro'));
?>
<section class="relative bg-white py-section">
  <div class="wrap">
  <?php if (have_posts()) : ?>
    <h2 class="sr-only"><?php echo glf_text($blog['list']); ?></h2>
    <?php get_template_part('parts/list'); ?>
  <?php else : ?>
    <p class="text-lead"><?php echo glf_text(is_search() ? $blog['search_empty'] : $blog['empty']); ?></p>
    <?php if (is_search()) : ?>
    <form action="<?php echo esc_url(home_url('/')); ?>" class="flex mt-6 max-w-136 gap-3 max-sm:flex-wrap" role="search">
      <input type="search" name="s" value="<?php echo esc_attr(get_search_query()); ?>" aria-label="Search" class="field">
      <button type="submit" class="btn bg-cobalt px-[1.4rem] hover:bg-cobalt-dark">Search</button>
    </form>
    <?php endif; ?>
  <?php endif; ?>
  </div>
</section>
<?php
get_footer();
