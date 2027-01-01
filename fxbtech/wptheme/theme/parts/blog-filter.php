<?php
/** Above the list of articles: its title, the categories and a search field. */
defined('ABSPATH') || exit;
$blog = fxb_get('blog');
$filter = $blog['filter'] ? fxb_blog_filter() : [];
if (!$filter && !$blog['search'] && !$blog['list']) return;
?>
<div class="mb-[clamp(1.75rem,3vw,2.75rem)] flex flex-wrap items-center justify-between gap-x-10 gap-y-5">
  <?php if ($blog['list']) : ?><h2 class="w-full text-h2"><?php echo fxb_text($blog['list']); ?></h2><?php endif; ?>
  <?php if ($filter) : ?>
  <nav aria-label="<?php echo fxb_word('Categories', true); ?>" class="flex flex-wrap gap-2">
    <?php foreach ($filter as [$name, $url, $here]) : ?>
    <a href="<?php echo esc_url($url); ?>"<?php if ($here) echo ' aria-current="page"'; ?> class="inline-flex min-h-11 items-center rounded-sm border border-card-line bg-card px-4 text-base font-semibold text-frost transition-colors hover:border-cyan aria-[current]:border-cyan aria-[current]:bg-cyan aria-[current]:text-ink"><?php echo esc_html($name); ?></a>
    <?php endforeach; ?>
  </nav>
  <?php endif; ?>
  <?php if ($blog['search']) get_template_part('parts/blog-search'); ?>
</div>
