<?php
/**
 * Blog archive: the blog, a category, a tag, an author, a month, search results.
 * Banner, categories with search, the articles. All of it is set in Site Panel > Blog.
 */
$blog = glf_get('blog');
$page_id = (int) get_option('page_for_posts');
// The page "Blog" may have sections of its own. The first one is its banner: used when the banner of the Site Panel is off
$sections = is_home() && !is_paged() && $page_id ? get_post($page_id)->post_content : '';
$parts = preg_split('/(?=<!-- wp:glf\/section)/', $sections, 3, PREG_SPLIT_NO_EMPTY);

if (is_search()) $title = sprintf($blog['search_title'], get_search_query(false));
elseif (is_archive()) $title = preg_replace('/^[^:]+:\s*/', '', wp_strip_all_tags(get_the_archive_title()));
else $title = $blog['title'];
$intro = is_archive() ? wp_strip_all_tags(get_the_archive_description()) : (is_home() ? $blog['intro'] : '');

get_header();
if ($blog['hero']['show'] || !$parts) get_template_part('parts/blog-top', null, compact('title', 'intro'));
else glf_content($parts[0]);
?>
<section class="relative bg-white py-section" id="articles">
  <div class="wrap">
  <?php
  get_template_part('parts/blog-filter');
  if (have_posts()) get_template_part('parts/list');
  else echo '<p class="text-lead">' . glf_text(is_search() ? $blog['search_empty'] : $blog['empty']) . '</p>';
  ?>
  </div>
</section>
<?php
if ($blog['sections'] && count($parts) > 1) glf_content(implode('', array_slice($parts, 1)));
get_footer();
