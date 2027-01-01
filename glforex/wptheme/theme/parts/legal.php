<?php
/** The line with the legal pages, under the footer. Site Panel > Footer. */
defined('ABSPATH') || exit;
$footer = glf_get('footer');
if (!$footer['links']) return;
$name = $footer['legal'] ?: glf_word('Legal');
?>
<div role="region" aria-label="<?php echo esc_attr(wp_strip_all_tags($name)); ?> links" data-legal data-part="legal" class="bg-midnight text-[.875rem] leading-[1.5rem] text-[#C9D2DC]">
  <div class="flex mx-auto max-w-300 flex-wrap items-center justify-between gap-y-[.6rem] gap-x-6 px-5 py-4 max-[768px]:justify-normal">
    <span><?php echo glf_text($footer['legal']); ?></span>
    <nav aria-label="<?php echo esc_attr(wp_strip_all_tags($name)); ?>" class="flex flex-wrap gap-y-[.4rem] gap-x-5">
      <?php foreach ($footer['links'] as $item) : ?>
      <a href="<?php echo esc_url(glf_url($item['url'])); ?>" class="inline-flex min-h-6 items-center text-white hover:underline max-[768px]:min-h-11<?php echo glf_hide($item['hide'] ?? []); ?>"><?php echo glf_text($item['label']); ?></a>
      <?php endforeach; ?>
    </nav>
  </div>
</div>
