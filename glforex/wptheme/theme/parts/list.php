<?php
/** The articles of this list, with links to the other pages of it. */
defined('ABSPATH') || exit;
$columns = ['1' => '', '2' => ' sm:grid-cols-2'][(string) glf_get('blog.columns')] ?? ' sm:grid-cols-2 xl:grid-cols-3';
?>
    <ul class="grid gap-5<?php echo $columns; ?>">
      <?php while (have_posts()) { the_post(); get_template_part('parts/card'); } ?>
    </ul>
<?php
$links = paginate_links(['type' => 'array', 'prev_text' => 'Previous', 'next_text' => 'Next']);
if ($links) echo '<nav class="mt-12 flex flex-wrap justify-center gap-2 [&_.current]:border-cobalt [&_.current]:bg-cobalt [&_.current]:text-white" aria-label="Pages">' . implode('', array_map(fn($link) => str_replace('page-numbers', 'page-numbers inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm border border-line bg-white px-3.5 font-semibold text-midnight hover:border-cobalt', $link), $links)) . '</nav>';
