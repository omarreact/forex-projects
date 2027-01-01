<?php
/** Above the list of articles: its title, the categories and a search field. */
defined('ABSPATH') || exit;
$blog = glf_get('blog');
$filter = $blog['filter'] ? glf_blog_filter() : [];
if (!$filter && !$blog['search'] && !$blog['list']) return;
?>
<div class="mb-[clamp(1.75rem,3vw,2.75rem)] flex flex-wrap items-center justify-between gap-x-10 gap-y-5">
  <?php if ($blog['list']) : ?><h2 class="w-full text-h2"><?php echo glf_text($blog['list']); ?></h2><?php endif; ?>
  <?php if ($filter) : ?>
  <nav aria-label="<?php echo glf_word('Categories', true); ?>" class="flex flex-wrap gap-2">
    <?php foreach ($filter as [$name, $url, $here]) : ?>
    <a href="<?php echo esc_url($url); ?>"<?php if ($here) echo ' aria-current="page"'; ?> class="inline-flex min-h-11 items-center rounded-sm border border-line bg-white px-4 text-base font-semibold text-midnight transition-colors hover:border-cobalt aria-[current]:border-cobalt aria-[current]:bg-cobalt aria-[current]:text-white"><?php echo esc_html($name); ?></a>
    <?php endforeach; ?>
  </nav>
  <?php endif; ?>
  <?php if ($blog['search']) get_template_part('parts/blog-search'); ?>
</div>
