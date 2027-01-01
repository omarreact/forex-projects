<?php
/** The articles of this list, with links to its other pages. */
defined('ABSPATH') || exit;
$blog = glf_get('blog');
$lead = $blog['lead'] && !is_paged() && $GLOBALS['wp_query']->post_count > 1;
$columns = ['1' => '', '2' => ' sm:grid-cols-2'][(string) $blog['columns']] ?? ' sm:grid-cols-2 xl:grid-cols-3';
?>
<ul class="grid gap-5<?php echo $columns; ?>">
  <?php while (have_posts()) { the_post(); get_template_part('parts/card', null, ['lead' => $lead && $GLOBALS['wp_query']->current_post === 0]); } ?>
</ul>
<?php
$links = paginate_links(['type' => 'array', 'prev_text' => glf_word('Previous'), 'next_text' => glf_word('Next')]);
if ($links) echo '<nav class="mt-12 flex flex-wrap justify-center gap-2 [&_.current]:border-cobalt [&_.current]:bg-cobalt [&_.current]:text-white" aria-label="' . glf_word('Pages', true) . '">' . implode('', array_map(fn($link) => str_replace('page-numbers', 'page-numbers inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm border border-line bg-white px-3.5 font-semibold text-midnight hover:border-cobalt', $link), $links)) . '</nav>';
